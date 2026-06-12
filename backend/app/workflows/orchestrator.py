from sqlalchemy.orm import Session
from backend.app.models.models import AgentRun, Assessment, Event, Intervention, InterventionOutcome, Memory, Weakness
from backend.app.repositories.twin_repository import TwinRepository
from backend.app.repositories.memory_repository import MemoryRepository
from backend.app.agents.agent_manager import AgentManager
import datetime
import json

class WorkflowOrchestrator:
    
    @staticmethod
    def log_agent_run(
        db: Session,
        agent_name: str,
        user_id: str,
        status: str,
        input_payload: dict,
        output_payload: dict,
        cost: float,
        latency: int
    ) -> AgentRun:
        run = AgentRun(
            agent_name=agent_name,
            user_id=user_id,
            status=status,
            input_payload=input_payload,
            output_payload=output_payload,
            cost=cost,
            latency=latency
        )
        db.add(run)
        db.commit()
        db.refresh(run)
        return run

    @classmethod
    async def run_diagnosis_pipeline(cls, db: Session, user_id: str, assessment_id: str) -> dict:
        """
        Phase 1: START -> Supervisor -> Diagnostic -> Prediction -> Simulation -> Intervention -> Evaluation -> Needs Approval
        """
        assessment = db.query(Assessment).filter(Assessment.id == assessment_id).first()
        if not assessment:
            return {"error": "Assessment not found"}

        # 1. Supervisor Agent
        supervisor_input = {
            "event_type": "ASSESSMENT_UPLOADED",
            "assessment_id": assessment_id,
            "title": assessment.title,
            "score": assessment.score,
            "max_score": assessment.max_score
        }
        res_supervisor = await AgentManager.execute_agent("Supervisor", user_id, supervisor_input)
        cls.log_agent_run(
            db, "Supervisor", user_id, res_supervisor["status"],
            supervisor_input, res_supervisor["output"],
            res_supervisor["cost"], res_supervisor["latency_ms"]
        )

        # 2. Diagnostic Agent
        diagnostic_input = {
            "title": assessment.title,
            "score": assessment.score,
            "max_score": assessment.max_score
        }
        res_diagnostic = await AgentManager.execute_agent("Diagnostic", user_id, diagnostic_input)
        cls.log_agent_run(
            db, "Diagnostic", user_id, res_diagnostic["status"],
            diagnostic_input, res_diagnostic["output"],
            res_diagnostic["cost"], res_diagnostic["latency_ms"]
        )

        # Write weaknesses to DB and update Digital Twin knowledge state
        weakness_list = res_diagnostic["output"].get("weak_topics", [])
        TwinRepository.clear_weaknesses(db, user_id)
        knowledge_state = {}
        for w in weakness_list:
            TwinRepository.add_weakness(
                db, user_id, w["topic"], w["severity"], w["confidence"]
            )
            knowledge_state[w["topic"]] = {
                "severity": w["severity"],
                "confidence": w["confidence"],
                "last_assessed": str(datetime.datetime.utcnow())
            }
        
        # Update Digital Twin with raw percentage score and knowledge state
        percentage_score = res_diagnostic["output"].get("assessment_percentage", 50.0)
        TwinRepository.update_twin(
            db, user_id,
            current_score=percentage_score,
            knowledge_state=knowledge_state
        )

        # 3. Prediction Agent
        twin = TwinRepository.get_by_user_id(db, user_id)
        prediction_input = {
            "twin_state": {
                "current_score": twin.current_score,
                "knowledge_state": twin.knowledge_state
            },
            "weaknesses": weakness_list
        }
        res_prediction = await AgentManager.execute_agent("Prediction", user_id, prediction_input)
        cls.log_agent_run(
            db, "Prediction", user_id, res_prediction["status"],
            prediction_input, res_prediction["output"],
            res_prediction["cost"], res_prediction["latency_ms"]
        )
        
        # Update Twin with prediction results (risk score)
        predicted_risk = res_prediction["output"].get("risk_score", 0.5)
        TwinRepository.update_twin(
            db, user_id,
            risk_score=predicted_risk,
            goal_state={
                "predicted_exam_score": res_prediction["output"].get("predicted_exam_score"),
                "expected_percentile": res_prediction["output"].get("expected_percentile"),
                "forecast_trend": res_prediction["output"].get("forecast_trend")
            }
        )

        # 4. Simulation Agent (evaluate scenario 'focused_mock_exams')
        simulation_input = {"scenario": "focused_mock_exams"}
        res_simulation = await AgentManager.execute_agent("Simulation", user_id, simulation_input)
        cls.log_agent_run(
            db, "Simulation", user_id, res_simulation["status"],
            simulation_input, res_simulation["output"],
            res_simulation["cost"], res_simulation["latency_ms"]
        )

        # 5. Intervention Agent
        intervention_input = {
            "weaknesses": weakness_list,
            "simulation_result": res_simulation["output"]
        }
        res_intervention = await AgentManager.execute_agent("Intervention", user_id, intervention_input)
        cls.log_agent_run(
            db, "Intervention", user_id, res_intervention["status"],
            intervention_input, res_intervention["output"],
            res_intervention["cost"], res_intervention["latency_ms"]
        )

        # Create pending interventions in the DB
        created_interventions = []
        suggested_list = res_intervention["output"].get("interventions", [])
        for item in suggested_list:
            intervention = Intervention(
                user_id=user_id,
                type=item["type"],
                description=item["description"],
                status="pending",
                created_at=datetime.datetime.utcnow()
            )
            db.add(intervention)
            db.commit()
            db.refresh(intervention)
            created_interventions.append(intervention)

        # 6. Evaluation Agent
        evaluation_input = {
            "suggested_interventions": suggested_list,
            "estimated_improvement": res_intervention["output"].get("estimated_outcome_improvement")
        }
        res_evaluation = await AgentManager.execute_agent("Evaluation", user_id, evaluation_input)
        cls.log_agent_run(
            db, "Evaluation", user_id, res_evaluation["status"],
            evaluation_input, res_evaluation["output"],
            res_evaluation["cost"], res_evaluation["latency_ms"]
        )

        return {
            "status": "success",
            "message": "Diagnosis completed and interventions generated.",
            "weaknesses_detected": len(weakness_list),
            "interventions_generated": len(created_interventions),
            "predicted_risk": predicted_risk
        }

    @classmethod
    async def run_execution_pipeline(cls, db: Session, user_id: str, intervention_id: str) -> dict:
        """
        Phase 2: Human Approval -> Executor -> Reflection -> Memory Update -> Update Twin -> END
        """
        intervention = db.query(Intervention).filter(Intervention.id == intervention_id).first()
        if not intervention:
            return {"error": "Intervention not found"}
            
        if intervention.status != "pending":
            return {"error": f"Intervention status is already '{intervention.status}'"}

        # 1. Executor (Marks completed)
        intervention.status = "completed"
        intervention.completed_at = datetime.datetime.utcnow()
        db.commit()
        db.refresh(intervention)

        # 2. Evaluation Agent (computes outcome metrics)
        eval_input = {
            "type": intervention.type,
            "description": intervention.description
        }
        res_evaluation = await AgentManager.execute_agent("Evaluation", user_id, eval_input)
        cls.log_agent_run(
            db, "Evaluation", user_id, res_evaluation["status"],
            eval_input, res_evaluation["output"],
            res_evaluation["cost"], res_evaluation["latency_ms"]
        )

        # Write outcome metrics
        outcome_data = res_evaluation["output"]
        outcome = InterventionOutcome(
            intervention_id=intervention.id,
            metric_name=outcome_data.get("metric_name", "Performance Score"),
            before_value=outcome_data.get("before_value", 50.0),
            after_value=outcome_data.get("after_value", 65.0),
            improvement=outcome_data.get("improvement", 15.0)
        )
        db.add(outcome)
        db.commit()

        # 3. Reflection Agent (evaluates strategy based on outcome)
        outcomes_history = [{
            "type": intervention.type,
            "improvement": outcome.improvement
        }]
        reflection_input = {
            "outcomes": outcomes_history,
            "intervention": {
                "type": intervention.type,
                "description": intervention.description
            }
        }
        res_reflection = await AgentManager.execute_agent("Reflection", user_id, reflection_input)
        cls.log_agent_run(
            db, "Reflection", user_id, res_reflection["status"],
            reflection_input, res_reflection["output"],
            res_reflection["cost"], res_reflection["latency_ms"]
        )

        # 4. Memory Update (Store strategic/episodic memory)
        strategy = res_reflection["output"].get("strategy_update", "Timed mock practice is highly effective.")
        learning = res_reflection["output"].get("learning_notes", "Completed study task.")
        
        # Add episodic memory
        MemoryRepository.create(
            db=db,
            user_id=user_id,
            memory_type="episodic",
            content=f"Completed {intervention.type}: {intervention.description}. Measured performance improvement: +{outcome.improvement}%.",
            embedding=[random.uniform(-1.0, 1.0) for _ in range(8)], # small mock embedding vector (8-dim)
            importance=0.8
        )
        # Add strategic memory
        MemoryRepository.create(
            db=db,
            user_id=user_id,
            memory_type="strategic",
            content=f"Strategy Update: {strategy} Insights: {learning}",
            embedding=[random.uniform(-1.0, 1.0) for _ in range(8)],
            importance=0.9
        )

        # 5. Digital Twin Update: decrease risk score, increase current score
        twin = TwinRepository.get_by_user_id(db, user_id)
        new_score = min(100.0, twin.current_score + (outcome.improvement * 0.4))
        new_risk = max(0.05, twin.risk_score - (outcome.improvement * 0.015))
        
        # If the intervention was for a specific topic, lower that topic's severity
        knowledge_state = dict(twin.knowledge_state)
        # Find which topic matches the intervention description
        matched_topic = None
        for topic in knowledge_state.keys():
            # simple keyword match
            topic_word = topic.split(" (")[0].lower() # e.g. "linear algebra"
            if topic_word in intervention.description.lower():
                matched_topic = topic
                break
                
        if matched_topic:
            old_sev = knowledge_state[matched_topic].get("severity", 0.5)
            new_sev = max(0.1, old_sev - 0.25)
            knowledge_state[matched_topic]["severity"] = new_sev
            knowledge_state[matched_topic]["confidence"] = min(0.98, knowledge_state[matched_topic].get("confidence", 0.5) + 0.1)
            # update weakness table as well
            weakness = db.query(Weakness).filter(Weakness.user_id == user_id, Weakness.topic == matched_topic).first()
            if weakness:
                weakness.severity = new_sev
                db.commit()
        
        TwinRepository.update_twin(
            db, user_id,
            current_score=round(new_score, 2),
            risk_score=round(new_risk, 2),
            knowledge_state=knowledge_state
        )

        return {
            "status": "success",
            "message": "Intervention executed, outcomes measured, strategic memory updated.",
            "improvement": outcome.improvement,
            "new_score": round(new_score, 2),
            "new_risk": round(new_risk, 2)
        }

import time
import random
import httpx
from typing import Dict, Any, List, Optional
from backend.app.core.config import settings

class AgentManager:
    @staticmethod
    def _run_mock_agent(agent_name: str, user_id: str, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Simulates highly realistic, domain-specific outputs for our 7 educational agents.
        Includes simulated latency and cost.
        """
        # Simulate thinking latency
        latency_ms = random.randint(800, 1800)
        time.sleep(latency_ms / 1000.0)
        
        # Calculate simulated cost (based on typical token usage)
        cost_map = {
            "Supervisor": 0.002,
            "Diagnostic": 0.005,
            "Prediction": 0.003,
            "Simulation": 0.004,
            "Intervention": 0.006,
            "Evaluation": 0.003,
            "Reflection": 0.005
        }
        cost = cost_map.get(agent_name, 0.001) + random.uniform(0.0001, 0.0009)
        
        output = {}
        
        if agent_name == "Supervisor":
            # Formulates workflow execution plan based on the event and state
            event_type = input_data.get("event_type", "ASSESSMENT_UPLOADED")
            output = {
                "decision": "PROCEED_WITH_DIAGNOSIS_AND_INTERVENTION",
                "reasoning": f"Received event {event_type}. Student digital twin requires updated diagnosis and proactive study interventions.",
                "workflow_steps": [
                    "DiagnosticAgent",
                    "PredictionAgent",
                    "SimulationAgent",
                    "InterventionAgent",
                    "EvaluationAgent"
                ],
                "execution_priority": "HIGH"
            }
            
        elif agent_name == "Diagnostic":
            # Identifies weaknesses and confidence based on assessment and history
            assessment_title = input_data.get("title", "Practice Test")
            score = input_data.get("score", 70.0)
            max_score = input_data.get("max_score", 100.0)
            percentage = (score / max_score) * 100.0
            
            # Determine weaknesses dynamically based on the title
            title_lower = assessment_title.lower()
            if "math" in title_lower or "gate" in title_lower:
                weak_topics = [
                    {"topic": "Linear Algebra (Eigenvalues & Eigenvectors)", "severity": 0.85, "confidence": 0.90},
                    {"topic": "Calculus (Limits & Continuity)", "severity": 0.70, "confidence": 0.82},
                    {"topic": "Probability (Bayes Theorem)", "severity": 0.60, "confidence": 0.75}
                ]
            elif "biology" in title_lower or "neet" in title_lower:
                weak_topics = [
                    {"topic": "Plant Physiology (Photosynthesis)", "severity": 0.78, "confidence": 0.88},
                    {"topic": "Genetics & Evolution", "severity": 0.82, "confidence": 0.85},
                    {"topic": "Human Anatomy (Circulatory System)", "severity": 0.65, "confidence": 0.78}
                ]
            elif "physics" in title_lower or "jee" in title_lower:
                weak_topics = [
                    {"topic": "Rotational Mechanics (Moment of Inertia)", "severity": 0.90, "confidence": 0.92},
                    {"topic": "Electromagnetism (Faraday's Law)", "severity": 0.75, "confidence": 0.85},
                    {"topic": "Thermodynamics (Entropy)", "severity": 0.55, "confidence": 0.80}
                ]
            else:
                # Default CAT/General
                weak_topics = [
                    {"topic": "Quantitative Aptitude (Permutation & Combination)", "severity": 0.80, "confidence": 0.88},
                    {"topic": "Data Interpretation (Graphs & Charts)", "severity": 0.72, "confidence": 0.84},
                    {"topic": "Verbal Ability (Reading Comprehension)", "severity": 0.60, "confidence": 0.75}
                ]
                
            # Filter weaknesses severity if score is high
            if percentage > 85:
                for w in weak_topics:
                    w["severity"] = round(w["severity"] * 0.4, 2)
            elif percentage > 70:
                for w in weak_topics:
                    w["severity"] = round(w["severity"] * 0.7, 2)
                    
            output = {
                "weak_topics": weak_topics,
                "overall_weakness_index": round(sum(w["severity"] for w in weak_topics) / len(weak_topics), 2),
                "assessment_percentage": percentage,
                "notes": f"Identified {len(weak_topics)} major weak areas. Attention is needed to prevent score leakage."
            }
            
        elif agent_name == "Prediction":
            # Future performance forecasting based on current weaknesses and twin state
            twin_state = input_data.get("twin_state", {})
            weaknesses = input_data.get("weaknesses", [])
            
            # Risk calculation
            num_weaknesses = len(weaknesses)
            avg_severity = sum(w.get("severity", 0.5) for w in weaknesses) / max(1, num_weaknesses)
            
            risk_score = round(min(0.95, 0.15 + (num_weaknesses * 0.12) + (avg_severity * 0.3)), 2)
            expected_score = round(max(30.0, 95.0 - (risk_score * 50.0)), 1)
            
            output = {
                "risk_score": risk_score,
                "predicted_exam_score": expected_score,
                "expected_percentile": round(max(1.0, 99.0 - (risk_score * 40.0)), 2),
                "time_to_exam_weeks": 8,
                "forecast_trend": "DECLINING" if risk_score > 0.6 else "STABLE" if risk_score > 0.3 else "IMPROVING",
                "notes": f"Current risk level is {risk_score * 100}%. Prediction indicates a final exam score of {expected_score}% without immediate intervention."
            }
            
        elif agent_name == "Simulation":
            # Counterfactual scenarios evaluation
            scenario = input_data.get("scenario", "increase_math_study")
            
            scenarios_map = {
                "increase_math_study": {
                    "predicted_improvement": 12.5,
                    "risk_reduction": 0.18,
                    "confidence_score": 0.85,
                    "impact": "HIGH",
                    "resource_cost_hours": 15
                },
                "focused_mock_exams": {
                    "predicted_improvement": 18.0,
                    "risk_reduction": 0.25,
                    "confidence_score": 0.80,
                    "impact": "VERY_HIGH",
                    "resource_cost_hours": 20
                },
                "concept_review_only": {
                    "predicted_improvement": 7.2,
                    "risk_reduction": 0.08,
                    "confidence_score": 0.90,
                    "impact": "MEDIUM",
                    "resource_cost_hours": 10
                }
            }
            
            output = scenarios_map.get(scenario, {
                "predicted_improvement": 10.0,
                "risk_reduction": 0.10,
                "confidence_score": 0.75,
                "impact": "MEDIUM",
                "resource_cost_hours": 12
            })
            
        elif agent_name == "Intervention":
            # Generates study tasks, revision plans, mock tests
            weaknesses = input_data.get("weaknesses", [])
            simulation_result = input_data.get("simulation_result", {})
            
            interventions = []
            for i, w in enumerate(weaknesses):
                topic = w.get("topic", "General Core")
                severity = w.get("severity", 0.5)
                
                if severity > 0.7:
                    # High severity: concept drill and practice
                    interventions.append({
                        "type": "study_task",
                        "description": f"Intensive Concept Drill: Review complete textbook chapters and video lectures on '{topic}'. Focus on core axioms and formula derivations."
                    })
                    interventions.append({
                        "type": "mock_test",
                        "description": f"Targeted Practice Quiz: Solve 35 high-difficulty questions on '{topic}' under exam-timed conditions."
                    })
                else:
                    # Low/medium severity: revision
                    interventions.append({
                        "type": "revision_plan",
                        "description": f"Revision Flashcards & Summary: Review high-yield notes for '{topic}' and solve 15 conceptual MCQs."
                    })
            
            if not interventions:
                interventions.append({
                    "type": "study_task",
                    "description": "General syllabus review and weak-area assessment check."
                })
                
            output = {
                "interventions": interventions,
                "suggested_schedule": "Spread over next 7 days",
                "expected_time_commitment_hours": len(interventions) * 3,
                "estimated_outcome_improvement": simulation_result.get("predicted_improvement", 15.0)
            }
            
        elif agent_name == "Evaluation":
            # Validates outcome of completed interventions
            intervention_type = input_data.get("type", "study_task")
            desc = input_data.get("description", "Study")
            
            # Determine outcome metrics
            before = 50.0
            improvement = round(random.uniform(8.0, 18.0), 2)
            after = before + improvement
            
            output = {
                "success": True,
                "validation_score": 0.88,
                "metric_name": f"Performance score in {intervention_type}",
                "before_value": before,
                "after_value": after,
                "improvement": improvement,
                "notes": f"Intervention successfully completed. Validation indicates a gain of +{improvement}% in mastery."
            }
            
        elif agent_name == "Reflection":
            # Learns from historical outcomes to refine strategies
            outcomes = input_data.get("outcomes", [])
            
            best_performing = "concept_review_only"
            avg_improvement = 10.0
            if outcomes:
                avg_improvement = sum(o.get("improvement", 0.0) for o in outcomes) / len(outcomes)
                
            output = {
                "strategy_update": f"Prioritize active timed-practice mock tests. Data shows it has a 1.4x higher conversion rate to final score compared to simple reading review.",
                "aggregate_effectiveness": round(avg_improvement, 2),
                "learning_notes": "Identified that revision plans are highly effective for Medium severity weaknesses, while timed mock tests work best for High severity ones.",
                "updated_twin_params": {
                    "active_learning_multiplier": 1.15
                }
            }
            
        return {
            "agent_name": agent_name,
            "status": "success",
            "output": output,
            "cost": round(cost, 6),
            "latency_ms": latency_ms
        }

    @classmethod
    async def execute_agent(
        cls,
        agent_name: str,
        user_id: str,
        input_data: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Executes the agent. If real API keys are configured, routes to external LLM providers.
        Otherwise, routes to the high-fidelity mock implementation.
        """
        # Determine if we have real API keys
        has_keys = False
        if agent_name in ["Supervisor", "Intervention", "Reflection"] and settings.ANTHROPIC_API_KEY:
            has_keys = True
        elif agent_name in ["Diagnostic", "Simulation", "Evaluation"] and settings.OPENAI_API_KEY:
            has_keys = True
        elif agent_name in ["Prediction"] and settings.GEMINI_API_KEY:
            has_keys = True
            
        if not has_keys:
            # Fall back to high-fidelity mock
            return cls._run_mock_agent(agent_name, user_id, input_data)
            
        # Real LLM calling logic (plumbed for future/user usage)
        start_time = time.time()
        try:
            # supervisor / intervention / reflection -> Claude / Anthropic
            if agent_name in ["Supervisor", "Intervention", "Reflection"]:
                async with httpx.AsyncClient() as client:
                    response = await client.post(
                        "https://api.anthropic.com/v1/messages",
                        headers={
                            "x-api-key": settings.ANTHROPIC_API_KEY,
                            "anthropic-version": "2023-06-01",
                            "content-type": "application/json"
                        },
                        json={
                            "model": "claude-3-5-sonnet-20241022",
                            "max_tokens": 1024,
                            "messages": [{"role": "user", "content": f"You are the {agent_name} Agent. Input: {input_data}. Return structured JSON outcome."}]
                        },
                        timeout=30.0
                    )
                    data = response.json()
                    output_text = data["content"][0]["text"]
                    # parse output text (assume JSON) or wrap in dict
                    output_data = {"raw_llm_response": output_text}
                    
            # diagnostic / simulation / evaluation -> OpenAI
            elif agent_name in ["Diagnostic", "Simulation", "Evaluation"]:
                async with httpx.AsyncClient() as client:
                    response = await client.post(
                        "https://api.openai.com/v1/chat/completions",
                        headers={
                            "Authorization": f"Bearer {settings.OPENAI_API_KEY}",
                            "Content-Type": "application/json"
                        },
                        json={
                            "model": "gpt-4o-mini",
                            "messages": [{"role": "user", "content": f"You are the {agent_name} Agent. Input: {input_data}. Return structured JSON response."}]
                        },
                        timeout=30.0
                    )
                    data = response.json()
                    output_text = data["choices"][0]["message"]["content"]
                    output_data = {"raw_llm_response": output_text}
                    
            # prediction -> Gemini
            else:
                async with httpx.AsyncClient() as client:
                    response = await client.post(
                        f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={settings.GEMINI_API_KEY}",
                        headers={"Content-Type": "application/json"},
                        json={
                            "contents": [{"parts": [{"text": f"You are the {agent_name} Agent. Input: {input_data}. Return structured JSON response."}]}]
                        },
                        timeout=30.0
                    )
                    data = response.json()
                    output_text = data["candidates"][0]["content"]["parts"][0]["text"]
                    output_data = {"raw_llm_response": output_text}
            
            latency_ms = int((time.time() - start_time) * 1000)
            cost = 0.005 # approximate
            return {
                "agent_name": agent_name,
                "status": "success",
                "output": output_data,
                "cost": cost,
                "latency_ms": latency_ms
            }
        except Exception as e:
            # If real call fails, fall back gracefully to mock with error notes
            latency_ms = int((time.time() - start_time) * 1000)
            mock_res = cls._run_mock_agent(agent_name, user_id, input_data)
            mock_res["output"]["error_fallback_reason"] = str(e)
            return mock_res
Class_name = "AgentManager"

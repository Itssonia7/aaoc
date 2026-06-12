# 🧠 Autonomous Academic Operations Center (AAOC)

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=flat&logo=fastapi)](https://fastapi.tiangolo.com)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=flat&logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy-D71F1F?style=flat&logo=python&logoColor=white)](https://www.sqlalchemy.org)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

An autonomous, closed-loop educational operating system designed to continuously observe student performance, diagnose conceptual weaknesses, simulate outcomes, execute targeted interventions, and reflect on academic strategies without manual administrative overhead.

Unlike simple Q&A chatbots, **AAOC** models student performance as a dynamic digital twin knowledge graph, executing a 7-agent supervisor workflow to drive structured study improvement loops.

---

## 📌 Problem & Solution

### The Problem
Traditional educational portals act as passive recommendation platforms. They identify gaps but rely entirely on students to manage revision timelines, evaluate target exam risk index thresholds, design flashcards, and coordinate schedules. Consequently, core conceptual weaknesses remain unmitigated.

### The AAOC Solution
AAOC introduces an autonomous closed-loop execution paradigm:
1. **Observe**: Ingests exam transcripts (PDF, CSV, TXT, or Manual entries).
2. **Diagnose**: Evaluates knowledge-state nodes to flag conceptual weaknesses and severity.
3. **Simulate**: Computes counterfactual study guides and models outcomes using Monte Carlo projections.
4. **Execute**: Administers micro-revision guides, flashcards, or practice drilling tasks.
5. **Measure**: Runs validation tests, comparing baseline performance with post-intervention gains.
6. **Reflect**: Embeds strategic and conceptual learnings into a vector memory database to improve future agent-planned cycles.

---

## ⚙️ Core Architecture

```mermaid
graph TD
    subgraph Assessment Ingestion
        A[File Upload: PDF, CSV, TXT] --> B[FastAPI Parser Endpoint]
        M[Manual Input Modal] --> B
    end

    subgraph Phase 1: Diagnosis & Generation
        B --> C[Supervisor Agent]
        C --> D[Diagnostic Agent]
        D --> E[Prediction Agent]
        E --> F[Simulation Agent]
        F --> G[Intervention Agent]
    end

    subgraph Closed-Loop Execution
        G --> H{Student Review}
        H -->|Execute Plan| I[Evaluation Agent]
        I --> J[Reflection Agent]
    end

    subgraph Persistent State & Memory
        J --> K[(Vector Memory Ledger)]
        J --> L[(Digital Twin Schema)]
    end
    
    style A fill:#6366f1,stroke:#4f46e5,color:#fff
    style K fill:#06b6d4,stroke:#0891b2,color:#fff
    style L fill:#10b981,stroke:#059669,color:#fff
```

### 1. The Digital Twin State Schema
Academic state is tracked using SQLite and SQLAlchemy, mapping conceptual topic weaknesses, severity values, confidence levels, target exam projections, and forecasted percentiles.

### 2. Multi-Agent Dual-Mode Execution
The orchestration pipeline triggers a sequence of seven specialized LLM agents:
* **Supervisor**: Coordinates routing and workflow state transitions.
* **Diagnostic**: Discovers weak nodes within student exam responses.
* **Prediction**: Models score trends and percentile forecasts.
* **Simulation**: Projects counterfactual score trajectories (e.g., *“What if the student reviews 15 hours of Graph Theory?”*).
* **Intervention**: Designs context-specific revision curricula and practice tasks.
* **Evaluation**: Captures pre/post-intervention deltas.
* **Reflection**: Writes conceptual learnings to semantic databases.

*Note: If OpenAI, Anthropic, or Gemini API keys are absent, the engine defaults to a deterministic simulator that outputs domain-specific data matching exam parameters.*

### 3. Vector memory Ledger
AAOC uses vector memory embeddings with cosine similarity calculations to store and retrieve strategic and semantic guidelines, establishing long-term memory retrieval for agent workflows.

---

## 🖥️ User Interface Design

The frontend dashboard features an **Obsidian-Dark Glassmorphic** theme built on Next.js 15:
* **Dashboard Control**: Displays real-time risk gauges, performance graphs, and active checklist guides.
* **Digital Twin Visualization**: Inspects weakness nodes, confidence scoring, and percentile trend matrices.
* **Scenario Simulator**: Allows running what-if Monte Carlo simulations with prospective curve visualizers.
* **Vector Explorer**: Provides a dedicated console to add semantic memories and run semantic queries.
* **Telemetry Inspector**: Logs agent costs, processing latencies, and input/output JSON payloads.

---

## 📂 System Map

```text
├── backend/
│   ├── app/
│   │   ├── agents/          # Multi-agent orchestrators & simulated providers
│   │   ├── api/             # API routes, middlewares, & auth hooks
│   │   ├── core/            # Database initialization and configs
│   │   ├── models/          # Relational tables (User, Twin, Assessment, Memory)
│   │   ├── repositories/    # Database logic and vector similarity matching
│   │   ├── schemas/         # Pydantic validation rules
│   │   ├── services/        # Business logic controllers
│   │   └── workflows/       # Phase 1 & Phase 2 loop state managers
│   ├── requirements.txt
│   └── aaoc.db              # Active SQLite DB
│
├── frontend/
│   ├── src/
│   │   ├── app/             # Next.js split subpages (/dashboard, /twin, etc.)
│   │   ├── components/      # Glassmorphic Sidebar and Header upload modals
│   │   └── store.ts         # Zustand global state store
│   ├── package.json
│   └── tsconfig.json
│
├── demo_transcripts/        # Pre-formatted CSV & TXT files for test uploads
└── run_dev.sh               # Dev environment launcher script
```

---

## 🚀 Installation & Running

### Prerequisites
* Python 3.12+
* Node.js 18+

### Dev Environment Startup
Launch both servers concurrently using the provided shell script:
```bash
./run_dev.sh
```
* The portal is served at: **`http://localhost:3000`**
* The backend API documents are served at: **`http://127.0.0.1:8000/docs`**

---

## 🔍 System Verification Walkthrough

1. **Authentication Portal**: Log in at the gateway (`/`) with the pre-seeded credentials:
   * **Email**: `student@aaoc.edu`
   * **Password**: `password123`
2. **Assessment File Ingestion**: Click *Upload Test Score* and select *File Upload*. Drag and drop one of the files in `demo_transcripts/` (e.g. `gate_algorithms.txt`).
3. **Twin Analysis**: The upload parses grades and runs Phase 1 agents. Explore the updated knowledge masteries on the *Digital Twin* page.
4. **Counterfactual Modeling**: Run Monte Carlo projections in *Simulations* to test hypothetical schedules.
5. **Close the loop**: Complete pending revisions in the *Interventions* tab to execute the Evaluation & Reflection pipeline, update the Digital Twin, and index new semantic concepts.
6. **Telemetry & Audit**: Inspect the LLM tokens, latency logs, and JSON payloads in *Agent runs log*.

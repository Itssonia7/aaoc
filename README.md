# Autonomous Academic Operations Center (AAOC)

The **Autonomous Academic Operations Center (AAOC)** is an agentic educational operating system designed to continuously monitor, diagnose, and optimize student academic performance through a closed-loop multi-agent workflow.

AAOC is designed for competitive exam candidates (such as GATE, JEE, NEET, and CAT). Rather than acting as a standard Q&A chatbot, it runs as an autonomous background execution manager that simulates learning trends, indexes vector memories, predicts risk index levels, and tracks intervention outcome metrics.

---

## 🛠️ Technology Stack

* **Backend**: FastAPI, Python 3.12, SQLAlchemy (SQLite ORM), NumPy (cosine vector similarity calculations), `pypdf`.
* **Frontend**: Next.js (App Router), Zustand, Vanilla CSS (Obsidian-Dark Glassmorphic design system), Lucide Icons.
* **Agent Architecture**: Dual-mode execution engine (runs mock LLM provider simulating cost and latency if API keys are absent; calls real models if configured).

---

## 📂 Project Structure

```text
├── backend/
│   ├── app/
│   │   ├── agents/          # Orchestrated LLM agents (Supervisor, Diagnostic, Reflection, etc.)
│   │   ├── api/             # FastAPI REST endpoints & dependency handlers
│   │   ├── core/            # Database configurations & settings
│   │   ├── models/          # SQLAlchemy schemas (Twin, Assessments, Memories)
│   │   ├── repositories/    # Database queries & cosine vector calculations
│   │   ├── schemas/         # Pydantic models
│   │   ├── services/        # Business logic controllers
│   │   └── workflows/       # LangGraph-style workflow state machine loops
│   ├── requirements.txt
│   └── aaoc.db              # SQLite Database
│
├── frontend/
│   ├── src/
│   │   ├── app/             # App Router pages (/dashboard, /twin, /simulations, etc.)
│   │   ├── components/      # Reusable Sidebar, Header, Modals
│   │   └── store.ts         # Zustand global client state management
│   ├── package.json
│   └── tsconfig.json
│
├── demo_transcripts/        # Sample files for file-parsing diagnostics
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Start the Backend Server

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Create and activate the Python virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```
3. Install all dependencies:
   ```bash
   pip install -r requirements.txt
   ```
4. Run the FastAPI development server:
   ```bash
   uvicorn app.main:app --reload --port 8000
   ```
   *The database schema is automatically built on startup, and a test student profile is seeded.*

---

### 2. Start the Frontend Server

1. Navigate to the frontend directory:
   ```bash
   cd ../frontend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Run the development server:
   ```bash
   npm run dev -- --port 3000
   ```
4. Access the portal at `http://localhost:3000`.

---

## 🔑 Hackathon Demo Credentials

Log in to the dashboard using these seeded credentials:
* **Email Address**: `student@aaoc.edu`
* **Security Key**: `password123`

---

## 📝 Demo Walkthrough Instructions

### Phase 1: Uploading & Diagnosing
1. In the header bar, click **Upload Test Score**.
2. Select the **File Upload** tab.
3. Drag or select one of the pre-formatted demo files from the `demo_transcripts/` folder:
   * **CSV Transcript**: `demo_transcripts/gate_discrete_math.csv`
   * **Text Note**: `demo_transcripts/gate_algorithms.txt`
4. Click **Upload & Execute Agents**.
5. The orchestrator will parse the grade, and run the Diagnostic, Prediction, and Simulation agents. Navigate to the **Digital Twin** tab to review the updated topic masteries and projected exam scores.

### Phase 2: Simulating & Closing the Loop
1. Go to the **Simulate** page.
2. Select an intervention scenario (e.g. *Intensive Timed Exam Drilling*) and click **Run Monte Carlo Projection** to view the projected performance curves.
3. Navigate to **Interventions** to inspect the proposed study plans.
4. Click **Execute & Log** on a task. The Evaluation and Reflection agents will analyze the outcome delta, store a strategic concept into the vector memory, and update the student risk score.
5. Search for the indexed memory in the **Memory Vector** page or inspect execution costs and latencies in the **Agent runs log** tab.

---

## 🔑 Environment Configuration (Optional)

To route workflows to real models, create a `.env` file in the `backend/` directory:
```env
OPENAI_API_KEY=your-openai-key
ANTHROPIC_API_KEY=your-anthropic-key
GEMINI_API_KEY=your-gemini-key
```
If these keys are absent, the application defaults to **Deterministic Simulator Mode** to guarantee a fully functional demo experience.

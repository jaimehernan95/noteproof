# System Architecture & Planning Diagrams: [Project Name]

> Created during **Gate 0 (Pre-Coding)** so data flow, failure modes, and demo boundaries are crystal clear before writing code.

---

## 1. High-Level System Architecture

```mermaid
flowchart LR
    subgraph Client["User / Judge Browser"]
        UI["Web Console (Light/Dark)"]
    end

    subgraph Core["Application Control Plane"]
        API["API Server (/api/state, /api/action)"]
        Engine["AI / Decision Engine"]
        Fallback["Sandbox Simulator (DEMO_SANDBOX)"]
    end

    subgraph Infra["External / Sponsor Services"]
        LLM["LLM / Sponsor API"]
        Store["State / Telemetry Store"]
    end

    UI -->|"1. Trigger Scenario"| API
    API -->|"2. Invoke"| Engine
    Engine -->|"Live Mode"| LLM
    Engine -.->|"Cloud Demo Fallback"| Fallback
    Engine -->|"3. Record Evidence"| Store
    API -->|"4. Live Metrics & Waterfall"| UI
```

---

## 2. Golden Demo Sequence Diagram (90-Second Flow)

```mermaid
sequenceDiagram
    actor Judge as Judge / Operator
    participant UI as Web Console
    participant API as Backend API
    participant Guard as AI / Policy Engine

    Judge->>UI: 1. Click "Run Scenario"
    UI->>API: POST /api/run
    API->>Guard: Evaluate & Execute Step-by-Step
    Guard-->>API: Structured Trace + Outcome + ROI Metric
    API-->>UI: 200 OK (Updated KPIs + Waterfall)
    Judge->>UI: 2. Click 1-Click Action / Export Evidence
    UI-->>Judge: Instant Visual Payoff / Report
```

---

## 3. Core State & API Contract (Keep Minimal!)

### Key Endpoints
| Method & Path | Input | Output |
|---|---|---|
| `GET /healthz` | — | `{"status": "ok"}` (for Render health check) |
| `GET /api/state` | — | Full UI state: KPIs, items, history |
| `POST /api/action` | `{"action": "..."}` | Executes core demo step & returns updated record |

### Real vs. Simulated Boundary
| Component | Live Local / Full Stack | Hosted Public Demo (`onrender.com`) |
|---|---|---|
| **Core Logic** | Real execution | Real execution |
| **Heavy Infra / Paid Keys** | Live service / local cluster | Deterministic in-memory sandbox (`DEMO_SANDBOX=true`) |

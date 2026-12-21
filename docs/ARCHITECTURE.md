# System Architecture & Planning Diagrams: NoteProof

## 1. High-Level System Architecture

```mermaid
flowchart LR
    subgraph Client["Student / Judge Browser"]
        UI["NoteProof screen"]
    end

    subgraph Core["Local Node server"]
        API["POST /api/quiz and /api/grade"]
        Engine["Quiz engine"]
        Fallback["Citation engine"]
    end

    subgraph Infra["Optional model APIs"]
        LLM["Adaption / OpenAI / Gemini"]
    end

    UI -->|"1. Notes"| API
    API -->|"2. Generate"| Engine
    Engine -->|"Key present"| LLM
    Engine -.->|"No key or model failure"| Fallback
    Engine -->|"3. Questions + citations"| API
    API -->|"4. Quiz JSON"| UI
```

## 2. Golden Demo Sequence Diagram (90-Second Flow)

```mermaid
sequenceDiagram
    actor Judge as Judge
    participant UI as NoteProof UI
    participant API as Node API
    participant Engine as Quiz engine

    Judge->>UI: 1. Load sample notes and click Make quiz
    UI->>API: POST /api/quiz
    API->>Engine: Build grounded questions
    Engine-->>API: Questions with source sentences
    API-->>UI: Quiz JSON
    Judge->>UI: 2. Answer and submit
    UI->>API: POST /api/grade
    API-->>UI: Score + cited proof
    UI-->>Judge: Highlight missed sentences in the notes
```

## 3. Core State & API Contract

### Key Endpoints
| Method & Path | Input | Output |
|---|---|---|
| `GET /healthz` | — | `{"status":"ok"}` |
| `GET /api/sample` | — | Seeded lecture notes |
| `POST /api/quiz` | `{"notes":"..."}` | Questions, choices, citation ids |
| `POST /api/grade` | `{"quizId":"...","answers":{}}` | Score, correctness, source sentences |

### Real vs. Simulated Boundary
| Component | Live Local | Hosted Public Demo |
|---|---|---|
| **Core Logic** | Real quiz + grade | Real quiz + grade |
| **Model API** | Used only if a server-side key exists | Falls back to citation engine |
| **Notes** | User paste or seeded sample | Seeded sample |

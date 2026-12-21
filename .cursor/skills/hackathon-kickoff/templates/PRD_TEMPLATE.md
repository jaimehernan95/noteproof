# PRD: [Project Name]

**Hackathon:** [Event Name & Duration]  
**Target Tracks / Sponsor Prizes:** [Main Track + 1–2 Sponsor Tracks]

## Score Plan (Use the Published Event Rubric)

Copy the event's exact criteria and maximum points below; rubrics vary. Record evidence and gaps, then use a **0–4 internal readiness rating** (0 missing/contradicted, 1 claim only, 2 plausible/partial, 3 supported by a working test/source/demo, 4 direct and repeatable evidence). For planning only, estimate contribution as `max points × readiness / 4`. This estimate is not an official judge score. Do not assume a 100-point total or separate idea/build totals unless the event does.

| Official criterion | Max points | Evidence | Biggest gap | Readiness (0–4) | Planning estimate |
|---|---:|---|---|---:|---:|
| [Copy exact criterion] | [Max] | [What proves it] | [What is missing] | [0–4] | [Max × readiness / 4] |
| [Copy exact criterion] | [Max] | [What proves it] | [What is missing] | [0–4] | [Max × readiness / 4] |

---

## 1. The 10-Word Hook
> **[Action-oriented 10-word sentence explaining exactly what it does and for whom.]**

---

## 2. Problem & Quantified Pain (Why Judges Care)
- **Who Hurts:** [Specific persona — e.g., On-call SREs, FinTech Risk Analysts, Solo Founders]
- **The Pain Today:** [1–2 sentences describing the broken status quo]
- **Measurable Cost:** [Dollars, hours, or outages lost—e.g., "+$1,800/mo runaway cloud spend" or "4 hours manual triage"]

---

## 3. The 90-Second Golden Demo Path (Build ONLY For This)
*Every engineering task must directly power one of these 3 steps:*

1. **Trigger / Input (0:00–0:20):** User clicks or submits `[Action 1]` on a pre-seeded realistic scenario.
2. **Core AI / System Magic (0:20–1:00):** System executes `[Core Mechanism]`, visibly showing **why** it decided and catching/solving `[Key Edge Case]`.
3. **High-Impact Outcome & ROI (1:00–1:30):** User sees `[Quantified Output / Dollar Metric / Exportable Artifact]` in 1 click.

---

## 4. P0 Scope (Must Work Live in Demo — Max 3 Items)
- [ ] **P0-1 (Input / Trigger):** [Description]
- [ ] **P0-2 (Core Engine + Sponsor SDK):** [Description]
- [ ] **P0-3 (Visual Payoff / Metric / Action):** [Description]

---

## 5. Explicit Non-Goals ("Do Not Touch" Kill List)
*Touching any of these before P0 is 100% deployed is a scope violation:*
- No custom login/signup/password-reset flows (use 1-click session or pre-signed operator view)
- No billing/Stripe checkout boilerplate
- No multi-tenant admin settings pages
- No premature database migrations when JSON/SQLite/in-memory state suffices for the demo

---

## 6. Tech Stack & Fallback Strategy
| Layer | Primary Choice | Instant Fallback (`DEMO_SANDBOX=true`) |
|---|---|---|
| **Frontend / UI** | [e.g., Vanilla HTML/CSS, Next.js, Vite] | Pre-seeded realistic state |
| **Backend / API** | [e.g., Python FastAPI / stdlib, Node] | Deterministic simulator |
| **AI / Sponsor Tech** | [e.g., Gemini / OpenAI / Kyverno / OTel] | Recorded golden responses |
| **Hosting** | [e.g., Render.com / Vercel] | Local 30s MP4 backup video |

---
name: hackathon-kickoff
description: >-
  Mandatory pre-coding kickoff pipeline for hackathons. Use whenever the user
  starts a new hackathon, brainstorms a hackathon idea, or asks what to do before
  coding. If project skills are missing, bootstrap them first. Reuses known
  context to create a concise PRD, architecture, UI brief, security checklist,
  and execution checklist BEFORE writing application code.
---

# Hackathon Kickoff Pipeline (Phase 0 — Never Skip Before Coding)

Do **not** write application code until the kickoff steps below are completed and approved by the user.

## Step 0: Make the skills visible
If `.cursor/skills/hackathon-kickoff/SKILL.md` is missing, run `hackathon-bootstrap` first. A GitHub URL alone does not load these skills into Cursor, Grok, or other coding agents.

## Step 1: Load Lessons from Past Hackathons
1. Read [RETRO_LOG.md](../hackathon-retro/lessons/RETRO_LOG.md) if it exists.
2. Surface the top 2–3 personal rules from previous hackathons upfront so the user does not repeat past mistakes.

## Step 2: Read the Rules and Choose an Idea

Before brainstorming, gather the official contest rules, judging criteria and weights, required submission/template limits, and the deadline with timezone. If any are missing, mark them `TBD`; do not invent requirements or scoring weights. Treat the event's published rubric as the source of truth: hackathons differ in criteria, weights, and total points.

When the user is still choosing an idea, give **five distinct ideas**. For each, state:
- **User:** the specific person with the problem.
- **Record:** the data, object, or artifact the product works on.
- **Decision:** the useful action or outcome the product enables.
- **Signature:** the evidence, trace, or proof that makes the outcome trustworthy.
- **Rubric fit:** which published criteria it serves, with a short rationale and any important trade-off.

For each supplied criterion, record its official maximum, evidence the idea can show, and the biggest gap. Use this internal evidence-readiness scale to compare ideas, not as a prediction of judge scores: **0** = missing/contradicted; **1** = unsupported claim; **2** = plausible plan or partial evidence; **3** = supported by a working test, source, or demo artifact; **4** = direct, repeatable evidence that clearly satisfies the criterion. For planning only, estimate contribution as `official maximum × readiness / 4`; label the result an internal estimate. Do not assume the event uses a 100-point total or divide criteria into idea/build categories unless its rubric does.

Use the exact submission limits and deadline when comparing ideas. Do not write a final submission prompt until the user picks an idea. After they choose, draft one prompt for the required template, count its characters using the event's counting convention if specified, and keep it within the limit. If the counting convention is unknown, state the convention used.

As a concrete event-specific example, if the user supplies the MongoDB Build Lab rubric:
- **40 — MongoDB Atlas + technical ambition:** show which Atlas capabilities are actually used, why they are needed, and where judges can see them working.
- **25 — Impact + utility:** connect a specific audience and meaningful problem to a clear, useful outcome; label estimates and do not invent impact data.
- **20 — Creativity + originality:** make the full prompt, concise concept, and defining interaction distinctive. Historical comparison prompts are private, so do not claim to calculate the official cosine-similarity result; give only a qualitative originality assessment.
- **5 — Observed harness challenge:** this depends on real app-attributable validation failures and recovery. Never introduce failures to chase points; build a safe, observable validation and recovery path.
- **10 — Verified implementation:** reserve time to verify the deployed app's complete, clear, reliable main flow.

For this example only, the first three criteria make up **85 idea points** and the last two **15 build points**. Do not apply these weights to other hackathons. In every PRD, map the actual event criteria to evidence and gaps. Never present an internal estimate as an official score or guarantee that judges will award points.

## Step 3: Fast Scoping (Target: 3 Minutes)
Reuse information already in the conversation and ask only for missing decisions. If the user asks for a quick start, draft the artifacts from the information available, label assumptions, and ask only a question that blocks a safe or useful plan. Do not repeat questions answered in the chat or repository. When key facts are missing, gather them in one compact intake:
1. **Hackathon Duration & Theme** (e.g., 24h vs 48h vs 1-week; AI Agents, Cloud, FinTech, etc.).
2. **Judging Rubric, Submission Limits & Deadline** (exact criteria and weights, template/character limits, deadline and timezone).
3. **Sponsor Prizes** (which 1–2 sponsor SDKs/APIs unlock side-pool prizes with low integration risk?).
4. **The 10-Word Hook & Quantified Pain** (who hurts right now, and how much time/\$ does it cost?).
5. **The 3-Step Golden Demo Path** (the exact 3 clicks/commands the judge will watch live in 90 seconds—cut everything else by 50%).

## Step 4: Generate the Pre-Code Artifacts in the Repo
Copy and customize the templates from `./templates/` into the target project's `docs/` directory:

1. **`docs/CHECKLIST.md`** — Based on [PRE_CODE_CHECKLIST.md](./templates/PRE_CODE_CHECKLIST.md), tailored to the hackathon's timeline and judging criteria.
2. **`docs/PRD.md`** — Based on [PRD_TEMPLATE.md](./templates/PRD_TEMPLATE.md), explicitly listing **P0 Must-Haves** and **Out-of-Scope Kill List**.
3. **`docs/ARCHITECTURE.md`** — Based on [ARCHITECTURE_DIAGRAM.md](./templates/ARCHITECTURE_DIAGRAM.md), containing **three valid Mermaid diagrams**:
   - System Architecture (`flowchart LR`)
   - Golden Demo Sequence (`sequenceDiagram`)
   - Core State / Data Model (`erDiagram` or table)
   - Plus a **"Real vs. Simulated/Mocked"** table so the demo never breaks if an external API fails.
4. **`docs/UI.md`** — Based on [UI_BRIEF_TEMPLATE.md](./templates/UI_BRIEF_TEMPLATE.md), describing the audience, golden-path screen, visual direction, key states, and accessibility needs. Keep choices specific to the product, not generic style bans.
5. **`docs/SECURITY_CHECKLIST.md`** — Based on [SECURITY_CHECKLIST_TEMPLATE.md](./templates/SECURITY_CHECKLIST_TEMPLATE.md), tailored to the actual data, APIs, auth, database, and deployment. Mark irrelevant items N/A with a reason; do not claim compliance based on completing the checklist.
6. **`SECURITY.md`** — Draft the private vulnerability reporting policy that `github-launch` will publish. Do not tell reporters to open a public issue.

## Step 5: Pre-Code Gate Sign-Off
Present the key decisions and links to all five artifacts. Only begin scaffolding code once the user confirms the Golden Demo Path, P0 scope, UI direction, and any security risks that change the architecture.

# PRD: NoteProof

**Hackathon:** SLAY HACKS 2026 · online · deadline on Devpost banner: Dec 25, 2026, 5:00pm EST  
**Target tracks / sponsor prizes:** Main AI track. Optional Adaption inference if an API key is available. Best Beginner Hack is out of scope.

## Score Plan (Use the Published Event Rubric)

The Devpost page publishes two rubrics. Planning uses both. Estimates below are internal only.

### Overview judging box (100 points)

| Official criterion | Max points | Evidence | Biggest gap | Readiness (0–4) | Planning estimate |
|---|---:|---|---|---:|---:|
| Innovation & Creativity | 30 | Quiz answers cite the exact source sentence | Citation quizzes exist; the proof trail must be obvious in 10 seconds | 2 | 15 |
| Technical Execution & Complexity | 30 | Working generator, grader, citation check, optional LLM path | No live LLM key yet; local engine must still be real | 2 | 15 |
| Design & User Experience | 20 | One-screen notes + quiz + highlighted proof | Needs a clean demo layout | 2 | 10 |
| Presentation & Impact | 20 | Seeded lecture notes, score, cited review | Video and public repo still missing | 1 | 5 |

### Rules / body rubric (percent weights)

| Official criterion | Max points | Evidence | Biggest gap | Readiness (0–4) | Planning estimate |
|---|---:|---|---|---:|---:|
| Innovation and Originality | 25 | Proof-backed study quiz | Same as above | 2 | 12.5 |
| Technical Implementation | 25 | Server validation, citation matching, fallback | Same as above | 2 | 12.5 |
| Real World Impact | 20 | Students waste time re-reading notes with no check | Impact is demonstrated, not measured with users | 2 | 10 |
| AI Integration and Responsible Use | 15 | Questions must quote the notes; unsupported items are dropped | Local engine is extractive unless a model key is added | 2 | 7.5 |
| User Experience and Presentation | 15 | Golden path on one screen | Video still missing | 1 | 3.75 |

---

## 1. The 10-Word Hook
> **Turn lecture notes into a quiz that cites every answer.**

---

## 2. Problem & Quantified Pain (Why Judges Care)
- **Who Hurts:** Students reviewing lecture notes before a quiz or exam.
- **The Pain Today:** Re-reading notes feels productive, but there is no check that the student can retrieve the fact, and generic AI quizzes can invent answers.
- **Measurable Cost:** A review session can burn 30–60 minutes with no proof of what was actually learned. This is a planning estimate, not a measured study.

---

## 3. The 90-Second Golden Demo Path (Build ONLY For This)

1. **Trigger / Input (0:00–0:20):** Load the seeded photosynthesis notes and click **Make quiz**.
2. **Core AI / System Magic (0:20–1:00):** Five questions appear. The student answers them. Each result shows the exact source sentence.
3. **High-Impact Outcome & ROI (1:00–1:30):** Score appears, missed items highlight the proof in the notes, and the student can retry only the misses.

---

## 4. P0 Scope (Must Work Live in Demo — Max 3 Items)
- [ ] **P0-1 (Input / Trigger):** Paste or load notes and generate a quiz.
- [ ] **P0-2 (Core Engine):** Build questions whose answers are grounded in cited sentences.
- [ ] **P0-3 (Visual Payoff):** Grade the quiz and highlight the proof for each item.

---

## 5. Explicit Non-Goals ("Do Not Touch" Kill List)
- No login, accounts, or class roster
- No PDF upload in the first build
- No billing
- No multi-user classroom dashboard
- No custom model training during the 2-hour build

---

## 6. Tech Stack & Fallback Strategy
| Layer | Primary Choice | Instant Fallback (`DEMO_SANDBOX=true`) |
|---|---|---|
| **Frontend / UI** | Static HTML/CSS/JS | Same UI with seeded notes |
| **Backend / API** | Node.js HTTP server, no extra packages | Same server |
| **AI / Sponsor Tech** | Gemini, Adaption, or OpenAI if a key is present | Local citation engine that only asks about sentences in the notes |
| **Hosting** | Local `node server.js` for the 2-hour build | Seeded notes + local engine |

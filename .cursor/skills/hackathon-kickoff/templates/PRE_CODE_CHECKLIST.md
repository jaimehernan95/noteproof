# Hackathon Pre-Coding & Execution Gate Checklist

> **Golden Rule:** Never write application code until **Gate 0** is 100% checked off. Judges reward a **working, visual, focused 90-second story** over half-finished complex backend plumbing.

---

## Gate 0: Pre-Coding Lock (First 45–60 Minutes — DO NOT SKIP)
- [ ] **Rubric & Submission Read:** Recorded the official judging criteria and weights, required submission/template and character limits, deadline and timezone; mapped each criterion to visible demo evidence without inventing scores.
- [ ] **Idea Chosen Against Rubric:** Compared five distinct ideas by user, record, decision, and signature; selected one based on rubric fit, feasibility, and a clear demo outcome before drafting the submission prompt.
- [ ] **Rubric Evidence Scorecard:** For every official criterion, recorded its maximum, evidence, biggest gap, and internal 0–4 readiness rating; calculated planning estimates only with the published weights and marked them as non-official.
- [ ] **Build Evidence Plan:** Identified how the deployed app will prove each implementation criterion; do not assume a separate build score or manufacture failures to chase points.
- [ ] **Prompt Within Limit:** Drafted the final prompt only after choosing the idea and checked its character count against the event's stated limit and counting convention.
- [ ] **Sponsor Prize Mapped:** Picked 1–2 high-fit sponsor tracks where competition is smaller.
- [ ] **10-Word Hook Written:** Any non-expert understands what it does in one breath.
- [ ] **`docs/PRD.md` Completed:**Scope cut by 50%—only **3 P0 features** max that directly appear on screen during the demo.
- [ ] **`docs/ARCHITECTURE.md` Drawn:** Mermaid system diagram + Golden Demo sequence diagram + "Real vs. Mocked" fallback table complete.
- [ ] **`docs/UI.md` Drafted:** Primary user, golden-path screen, visual direction, key states, and accessibility needs are clear; styling fits the product rather than a blanket aesthetic rule.
- [ ] **`docs/SECURITY_CHECKLIST.md` Tailored:** Identify sensitive data, public endpoints, auth/authorization, database policies, AI/tool risks, and the highest-impact abuse path.
- [ ] **Zero-Key / Offline Fallback Planned:** Decided how the demo still runs if Wi-Fi, K8s, or an LLM API goes down during judging (`DEMO_SANDBOX=true` / seeded realistic data).
- [ ] **Skills Bootstrapped Into This Repo:** `.cursor/skills/` contains the hackathon skills and `AGENTS.md` tells the agent to use them.
- [ ] **Repo & `.gitignore` Initialized:** `.env` ignored from commit #1, `.env.example` created.
- [ ] **Video & Mic Gear Pre-Checked (Don't Wait Until Hour 23):** Verified YouTube upload access, recorder set to `1080p 30fps MP4` (not 4K `.mov`), and wired headphones (or Output=Headphones / Input=Built-in Mic) ready.

---

## Gate 1: Skeleton & Mocked Happy Path (First 25% of Time)
- [ ] **End-to-End Clickable Shell:** UI renders the 3-step Golden Demo Path with realistic seeded/mock data *before* wiring complex backend logic.
- [ ] **UI States & Accessibility:** Loading, empty, success, and error states work; main flow is keyboard-usable and readable at demo size.
- [ ] **Early Cloud Deploy Test:** Deployed skeleton to Render / Vercel / Cloud Run early so deployment bugs don't ambush you in the final hour.

---

## Gate 2: Real AI / Core Engine Integration (Middle 50% of Time)
- [ ] **P0 Core Engine Wired:** Connected real LLM / API / Kubernetes / DB on the Golden Demo Path.
- [ ] **Sponsor Tech Visible:** Made the sponsor SDK/tool visibly highlighted in the UI or trace view so judges immediately see how it's used.
- [ ] **Kill-Switch Check (75% Time Elapsed):** Any feature not working by 75% time is **cut or mocked immediately**—switch to polish & stability.
- [ ] **Security Quick Gate:** Check secrets, dependency findings, server-side input validation, authorization, request limits, database policies, and production HTTPS. Record evidence or a follow-up; do not treat N/A as a pass without a reason.

---

## Gate 3: Polish, Launch & Pitch Rehearsal (Final 25% of Time)
- [ ] **Run `github-launch` Skill:** Product-first `README.md`, `SECURITY.md` with private advisory reporting, `MIT License`, `CONTRIBUTING.md`, `CHANGELOG.md`, passing CI, zero leaked secrets.
- [ ] **10-Second Demo Scrub Test:** Product is on screen immediately; login and form typing are skipped; seeded data looks realistic.
- [ ] **Incognito Browser Test:** Tested live hosted URL (`.onrender.com` / `.vercel.app`) in an Incognito window with zero local cache/cookies.
- [ ] **T-90m Audio & Video Setup:** Browser zoomed to `125%`, Do Not Disturb ON, wired headphones (or Output=Headphones / Input=Built-in Mic to avoid Bluetooth 8kHz muffled audio), **10-second test clip** verified.
- [ ] **Video Link & Visibility Verified:** Use a host and visibility permitted by the event; test the submitted link in a clean/incognito session.
- [ ] **T-25m Early Devpost Submit:** Submitted form 25 minutes early (can still edit until `00:00`, zero last-minute lockout risk).
- [ ] **Run `hackathon-pitch` Skill:** Generated 3-minute video script + 2-minute live Q&A points + Devpost text.

---

## Gate 4: Post-Hackathon Improvement (10 Minutes After Judging)
- [ ] **Run `hackathon-retro` Skill:** Logged what slowed us down and updated this checklist for the next hackathon!

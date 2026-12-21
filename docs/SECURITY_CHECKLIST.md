# Hackathon Security Checklist: NoteProof

**Owner:** Jaime · **Date:** 2026-12-20 · **Environment:** Local demo

## 1. Quick release gate
- [ ] **Secrets:** `.env` ignored. Only `.env.example` committed. Keys stay on the server.
- [ ] **Dependencies:** No third-party packages in the first build.
- [ ] **Inputs:** Notes length capped. Quiz and grade payloads validated on the server.
- [ ] **Injection and output:** Browser renders text with `textContent`, not HTML injection.
- [ ] **Access control:** N/A. No accounts or private user records.
- [ ] **Abuse limits:** Body size limit and note length limit.
- [ ] **Data and database:** N/A. In-memory quiz store only.
- [ ] **Errors and logs:** Client gets short error messages. No stack traces.
- [ ] **Deployment:** Local HTTP for the 2-hour build. HTTPS required before a public host.
- [ ] **Public demo:** Golden path uses seeded notes only.

## 2. Add when the feature applies
- [ ] **Authentication/session:** N/A. No login.
- [ ] **Uploads:** N/A. Paste-only notes.
- [ ] **User-controlled URLs / webhooks:** N/A.
- [ ] **AI / agents:** Keys server-side. Model output must quote the notes or it is dropped.
- [ ] **AI-assisted development:** No secrets in prompts or commits.
- [ ] **Payments / sensitive data:** N/A.
- [ ] **Cross-origin/browser protections:** Same-origin local app.

## 3. Five-minute threat check
- **Most valuable data or action:** Pasted lecture notes and any model API key.
- **Likely abuse path:** Oversized note payloads or a leaked key in the repo.
- **Highest-impact mitigation tested:** Length limits, `.gitignore`, server-side key use.
- **Known risk accepted for demo:** Local HTTP, in-memory quizzes, no auth.

## 4. Evidence and follow-up
| Check / finding | Evidence or reproduction | Severity | Owner | Status |
|---|---|---|---|---|
| Notes over the size cap rejected | POST /api/quiz with a long body | Med | Jaime | Follow-up after build |
| XSS via notes text | Paste `<script>` and confirm it renders as text | High | Jaime | Follow-up after build |

---
name: hackathon-pitch
description: >-
  Creates a timed demo script, Devpost or DoraHacks submission page, judge Q&A
  notes, and a recording checklist. Use when preparing a hackathon demo video,
  live pitch, or submission. Enforces a 10-second product-on-screen open, the
  event time cap, and a scannable project page.
---

# Hackathon Pitch, Video Recording & Submission Runbook

Read available project artifacts (`docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/UI.md`, `docs/SECURITY_CHECKLIST.md`, `README.md`) and the working demo. Reuse these facts. Save the script as `docs/VIDEO_SCRIPT.md` when working in the project repo.

Walk through:
- [DEMO_STORY_CHECKLIST.md](./templates/DEMO_STORY_CHECKLIST.md)
- [THREE_MINUTE_SCRIPT_TEMPLATE.md](./templates/THREE_MINUTE_SCRIPT_TEMPLATE.md)
- [DEVPOST_SUBMISSION_TEMPLATE.md](./templates/DEVPOST_SUBMISSION_TEMPLATE.md)
- [VIDEO_AUDIO_UPLOAD_CHECKLIST.md](./templates/VIDEO_AUDIO_UPLOAD_CHECKLIST.md)

## 1. Demo video

Use the event's exact time cap. If none is published, plan for 3:00 and stay under 4:00.

- Pass the **10-second scrub test**: product on screen immediately. Cut title cards, montages, and backstory.
- Skip mundane flows: no sign-up, login, or live form typing. Pre-fill or paste.
- Seed realistic data. Keep a fallback if a live API can fail. Label sample data.
- Direct the eye: readable fonts, no notifications, zoom or call out the 2–3 memorable moments.
- Use the clearest mic, or follow event rules for text-to-speech.
- Target spoken words to the time cap. Leave room for clicks. Provide a word count and one timed read-through.
- Do not invent metrics, customers, or sponsor integrations.

## 2. Live pitch or deck

1. Problem and stakes.
2. Working solution and wow moments.
3. Architecture and genuine sponsor fit, only if useful.
4. Trade-offs and roadmap.

If the track is deck-only, keep about 7–12 focused slides.

Prepare 3 Q&A points: why existing tools fail, hardest technical decision, what comes next.

## 3. Devpost / DoraHacks page

Use [DEVPOST_SUBMISSION_TEMPLATE.md](./templates/DEVPOST_SUBMISSION_TEMPLATE.md).
- Draft early; edit until submissions close.
- Sharp thumbnail and one-line tagline.
- Markdown story: inspiration, what it does, how it was built, challenges, accomplishments, next steps, teammates.
- Accurate Built with tags, live link, and explicit proof for sponsor or bonus challenges.

## 4. Recording and countdown

Follow the event's host, format, and visibility rules. Test links signed-out. Keep a local backup.

Planning example only:
- **T-90m:** freeze, audio/screen check
- **T-65m:** record, max 3 takes
- **T-40m:** upload
- **T-25m:** submit
- **T-10m:** signed-out link check

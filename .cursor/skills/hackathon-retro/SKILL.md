---
name: hackathon-retro
description: >-
  Self-improving post-hackathon retrospective skill. Use right after finishing a
  hackathon to capture lessons learned, time sinks, and judge feedback, and
  automatically upgrade the hackathon-kickoff checklist and templates for the
  next hackathon.
---

# Hackathon Retrospective & Continuous Improvement Loop

Run this skill after every hackathon so the next hackathon starts faster and smarter.

## Step 1: 3-Minute Debrief
Ask the user:
1. **Where did you lose the most time?** (e.g., started coding without diagram, auth rabbit hole, late deployment, scope creep)
2. **What worked best or impressed judges the most?**
3. **What 1 rule should be enforced at Hour 0 next time?**

## Step 2: Update Persistent Lessons & Templates
1. Append a dated entry to [RETRO_LOG.md](./lessons/RETRO_LOG.md).
2. Directly update [PRE_CODE_CHECKLIST.md](../hackathon-kickoff/templates/PRE_CODE_CHECKLIST.md) (or `PRD_TEMPLATE.md` / `ARCHITECTURE_DIAGRAM.md`) with any new permanent check item so `hackathon-kickoff` enforces it automatically next time.

## Step 3: Sync Improvements Across Computers
Remind or run `hackathon-drive-sync`, then `git commit && git push` from the skills pack clone. After pushing, run `sh scripts/install.sh` so Cursor and Antigravity both receive the update. Re-run `hackathon-bootstrap` in the next hackathon project.

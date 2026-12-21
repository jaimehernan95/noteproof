---
name: hackathon-bootstrap
description: >-
  Copies this hackathon skills pack into the current project and writes AGENTS.md
  so Cursor, Grok, Antigravity, and other coding agents actually load the skills.
  Use at the start of every hackathon, when the user says to use the hackathon
  skills repo as reference, or when skills were not applied in a previous event.
---

# Hackathon Bootstrap

Coding agents only follow skills they can see in the current workspace or in
their personal skills directory. Pasting a GitHub URL is not enough.

## When this runs

Do this before kickoff whenever any of these are true:

- This is a new hackathon project.
- `.cursor/skills/hackathon-kickoff/SKILL.md` is missing.
- The user asked to use `my-hackathon-skills` as a reference.
- A previous session ignored the skills pack.

## Steps

1. Find the pack. Prefer, in order:
   - the current repo if it is `my-hackathon-skills`
   - `~/src/my-hackathon-skills`
   - `~/.gemini/config/skills`
   - `~/.cursor/skills`
2. Copy every skill folder into the hackathon project's `.cursor/skills/`.
3. If the project has no `AGENTS.md`, write one that points at those skills and
   the pipeline: bootstrap → kickoff → build → github-launch → pitch → retro.
4. Tell the user to keep the hackathon project as the agent workspace.
5. Continue with `hackathon-kickoff`. Do not start application code here.

If a helper script is available:

```sh
sh /path/to/my-hackathon-skills/scripts/bootstrap-project.sh /path/to/hackathon-project
```

## Do not

- Create a second skills repository for each hackathon.
- Assume Antigravity's `~/.gemini/config/skills` is visible to Cursor or Grok.
- Treat "use this GitHub repo as reference" as a completed install.

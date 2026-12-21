---
name: hackathon-drive-sync
description: >-
  Syncs the user's portable Hackathon OS & GitHub skills folder between
  ~/.gemini/config/skills and Google Drive (folder "AI-Hackathon-OS") or a Git
  remote so all skills, PRD/diagram templates, and retro lessons stay updated
  across multiple computers. Use when the user asks to push or pull skills from
  Google Drive or sync skills across computers.
---

# Hackathon Skills Cross-Computer Sync (`AI-Hackathon-OS`)

Keeps the skills pack synchronized across computers using **Git (`my-hackathon-skills`)** and **Google Drive (`AI-Hackathon-OS` folder)** as a backup. After a Git pull, run `sh scripts/install.sh` so both `~/.gemini/config/skills` and `~/.cursor/skills` stay current. Each hackathon project still needs `hackathon-bootstrap`.

## Folder Layout Synced
```text
~/.gemini/config/skills/
├── hackathon-kickoff/       # Gate 0: Pre-Code Checklist, PRD & Mermaid Diagram templates
├── github-launch/           # Secret audit, Human UI, Animated SVG, Render, MIT & CI
├── hackathon-pitch/         # 3-Min Demo Script & Devpost generator
├── hackathon-retro/         # Self-improving lessons log (RETRO_LOG.md)
└── hackathon-drive-sync/    # Cross-computer Google Drive & Git sync
```

## Pulling Skills on a Second Computer (From Google Drive)
1. Activate the `gdrive` skill and find the folder:
   ```bash
   gdrive readonly search --name-exact "AI-Hackathon-OS" --json
   ```
2. List the archive or files inside `AI-Hackathon-OS`:
   ```bash
   gdrive readonly ls <FOLDER_ID> --max 50
   ```
3. Download `skills-bundle.tar.gz` (and any extra notes/playbooks you dropped into that Drive folder) and unpack into `~/.gemini/config/skills/`:
   ```bash
   gdrive readonly download <BUNDLE_FILE_ID> --out /tmp/skills-bundle.tar.gz
   mkdir -p ~/.gemini/config/skills
   tar -xzf /tmp/skills-bundle.tar.gz -C ~/.gemini/config/skills
   ```

## Pushing Updated Skills to Google Drive (After Adding Skills or Running a Retro)
1. Package `~/.gemini/config/skills/` cleanly (excluding `.DS_Store` and `.git`):
   ```bash
   tar --exclude='.DS_Store' --exclude='.git' -czf /tmp/skills-bundle.tar.gz -C ~/.gemini/config/skills .
   ```
2. Search for `AI-Hackathon-OS` in Google Drive:
   - If absent, create it: `gdrive mutate mkdir "AI-Hackathon-OS"`
   - Upload or update `skills-bundle.tar.gz` + readable `HACKATHON_PLAYBOOK.md` inside `AI-Hackathon-OS` (`gdrive mutate update <FILE_ID> /tmp/skills-bundle.tar.gz` or `gdrive mutate upload /tmp/skills-bundle.tar.gz --parent <FOLDER_ID>`).

## Alternative: 1-Command Git Pull Sync
`~/.gemini/config/skills` is also initialized as a standalone Git repository:
- **Computer 1 (push updates):** `cd ~/.gemini/config/skills && git add . && git commit -m "update skills" && git push`
- **Computer 2 (first time):** `git clone <YOUR_SKILLS_REPO_URL> ~/.gemini/config/skills`
- **Computer 2 (before any hackathon):** `cd ~/.gemini/config/skills && git pull`

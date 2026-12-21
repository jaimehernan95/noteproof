---
name: github-launch
description: >-
  Prepares any repository for its first public GitHub push and demo. Writes a
  product-first README, SECURITY.md with private vulnerability reporting,
  CONTRIBUTING.md, CHANGELOG.md, CI, and a secret scan. Use when launching,
  polishing, open-sourcing, or pushing a hackathon project to GitHub.
---

# GitHub Launch & Open-Source Readiness Runbook

Follow these steps before the first public push. Use Cubelyze-style packaging:
short README, working product visual, honest limitations, and a private security
report path.

## 1. Secret Audit & Safe `.gitignore`
1. Run `git status -s` and inspect untracked/modified files.
2. Ensure `.gitignore` excludes `.env`, `.env.*` (with `!.env.example`), credentials, kubeconfigs, tokens, `.venv/`, `node_modules/`, build caches (`__pycache__/`, `dist/`), `*.log`, `.DS_Store`, `.idea/`, and `.vscode/`.
3. Provide a safe `.env.example` and ensure the app runs with **zero paid API keys** when a demo fallback exists.
4. Run an available secret scanner and inspect staged changes. If a secret was committed, rotate/revoke it; deleting the line is not enough.

## 2. UI Audit (When Project Has a UI)
1. Follow `docs/UI.md` when present. Keep the visual system coherent with the golden demo path.
2. Verify the primary flow at desktop and mobile demo sizes, with readable contrast, keyboard focus, and clear loading, empty, success, and error states.

## 3. Product-first `README.md`
Use [templates/README_OUTLINE.md](./templates/README_OUTLINE.md).
1. One-sentence product promise, then a GIF or screenshot of the working flow.
2. Short capability list, demo links, copy-paste run steps, and a 3-step use path.
3. Honest **Limitations** section.
4. Link to `SECURITY.md`. Do not bury install under a long architecture essay.

## 4. Zero-Cost Cloud Demo
1. If the app depends on local infrastructure, include a labeled demo/sandbox fallback.
2. For web services, expose a health check and bind the platform port.

## 5. Security reporting, license, and CI
1. Write `SECURITY.md` from [templates/SECURITY.md](./templates/SECURITY.md). Replace `OWNER/REPO` with the real GitHub path. Tell reporters to use GitHub security advisories, not public issues.
2. Write `.github/ISSUE_TEMPLATE/config.yml` from [templates/ISSUE_TEMPLATE_config.yml](./templates/ISSUE_TEMPLATE_config.yml) with the same advisory URL.
3. Add `LICENSE` (MIT unless the user chooses otherwise), `CONTRIBUTING.md`, and `CHANGELOG.md`.
4. Add `.github/workflows/ci.yml` with a fast smoke check.
5. Complete applicable `docs/SECURITY_CHECKLIST.md` items. A checklist is not a compliance certification.
6. In the README contributing line, say: report security issues as described in `SECURITY.md`.

## 6. Metadata Before Pushing
1. Propose a `kebab-case` repository name, a one-sentence About description, and 6–8 topics.
2. Confirm the GitHub URL with the user before `git push -u origin main`.
3. After the repo exists, enable private vulnerability reporting if the host supports it.

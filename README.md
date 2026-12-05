# ShipSignal — Codegeist 2026 scaffold

A Jira Forge app that surfaces **ship-readiness context** on an issue: what changed
recently on linked work, who decided what, and what's blocked and by whom — the
"context to ship with confidence" theme.

## Competition

- **Codegeist 2026** (Atlassian) — $120,000+ total prize pool.
- **Category:** Apps for Software Teams.
- **Closes:** 22 Dec 2026, 15:00 EST (21:00 WAT).
- **Prizes:** 1st $15,000 / 2nd $8,000 / 3rd $5,000 per category (x3 categories).
- **Judging (20% each):** Technological Implementation, Design, Potential Impact,
  Innovation, Presentation.
- **Brief:** build an app on Atlassian's Forge platform integrating with at least
  one Atlassian product (Jira, Confluence, Jira Service Management, Bitbucket,
  Teamwork Graph, Rovo).

## What ShipSignal does

On any Jira issue, the ShipSignal panel answers four questions before a team ships:

1. **What changed recently?** — recent activity on the issue and its linked issues.
2. **Who decided what?** — the latest decisions / comments from the assignee and
   reviewers, with who said it.
3. **What's blocked, and by whom?** — linked blockers, their status, and their
   assignees.
4. **Are we ready?** — a readiness checklist (blockers clear, review done,
   tests green, docs updated) computed from live issue data.

Scope is honest for a scaffold: the panel renders real issue context from the
Jira REST API via Forge's `@forge/api` (`api.asUser()`), and the readiness
checklist is computed from that data. No AI/LLM calls — Forge LLMs are off by
default and cost money, so the scaffold deliberately does not depend on them.

## Files

| File | What it is |
| --- | --- |
| `manifest.yml` | Forge app manifest: `jira:issuePanel` module, function, and scopes |
| `src/index.jsx` | UI Kit panel: issue summary/status, linked issues, blockers, readiness checklist |
| `package.json` | Forge dependencies (`@forge/ui`, `@forge/api`, `@forge/cli`) |
| `README.md` | This file |

## Setup (Owoade's steps — needs his Atlassian account)

```bash
# 1. Install the Forge CLI (no account needed for this step)
npm install -g @forge/cli

# 2. Log in with YOUR Atlassian account (do not share credentials)
forge login

# 3. Register the app (generates the real app id in manifest.yml)
forge register

# 4. Deploy
forge deploy

# 5. Install into a Jira site (creates the installation link for the judges)
forge install
```

## What remains before submission

- [ ] Owoade: Atlassian account + `forge login` (his tap only)
- [ ] `forge register` — replaces the placeholder `app.id` in `manifest.yml`
- [ ] `forge deploy` + `forge install` — produces the installation link judges need
- [ ] Verify the panel renders on a real issue (linked issues, blockers, checklist)
- [ ] Demo video under 5 minutes, posted to public YouTube
- [ ] Devpost join + submission (category: Apps for Software Teams) with the
      installation link and the video
- [ ] Optional stretch (bonus prizes): Rovo agent, Atlassian MCP server, or
      Teamwork Graph integration — each is a separate $1,500 bonus

## Notes

- Scaffold only — never deployed, never installed, no accounts created.
- No paid services anywhere in this repo. No LLM calls.
- Forge docs: https://developer.atlassian.com/platform/forge/
- Codegeist 2026: https://codegeist2026.devpost.com/

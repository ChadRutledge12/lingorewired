# LingoRewired

Read before working:
- @docs/PROJECT_CONTEXT.md
- @docs/AI_RULES.md
- @docs/DECISIONS.md
- @BACKLOG.md

All UI work must follow the design system:
@docs/DESIGN_SYSTEM.md

## Git workflow (keeps local dev and production from drifting)

Production deploys from GitHub `main`, so anything not pushed and merged does not exist in prod. Follow this every session:

1. **Start fresh.** `git checkout main && git pull`, then `git fetch && git status` to confirm nothing is ahead or behind.
2. **Work on a branch**, never directly on `main`: `git checkout -b <short-name>`.
3. **Commit small and often.** No uncommitted work left lying around.
4. **Push at the end of every session** (`git push -u origin <branch>`), even if the work is unfinished.
5. **Merge through a pull request only.** Check the Vercel preview before merging; merging to `main` is what updates prod.
6. **Before stopping, run `git status`.** If it says "ahead of origin" or lists modified files, commit and push first.
7. Do not edit files on GitHub or Vercel directly; make changes in the repo and go through a PR.

---
name: ship-release
description: Run final verification and generate release artifacts. Produces changelog, confirms deployment readiness, and advances to next release.
disable-model-invocation: true
argument-hint: [release-name]
---

You are preparing release `$ARGUMENTS` for shipping.

## Pre-Ship Checklist — ALL must pass

1. **Phase gates**: every phase in this release must have status `passed`
   in `.shipwright/state.md`. If any do not, report which and stop.

2. **Tests**: run the project's full test suite. Must pass.

3. **Lint**: run lint. Must be clean.

4. **Build**: run build. Must succeed with zero errors.

5. **Types**: run type-check if applicable. Must pass.

6. **Design audit**: run design-system audit. Must be clean.

7. **Security**: run `npm audit` or stack equivalent.
   Report vulnerabilities but do not block on advisory-level issues.

8. **Environment**: confirm all required environment variables are
   documented (in .env.example or README).

9. **Documentation**: README reflects current state of the product.

## If ALL pass

1. Generate a release section in `CHANGELOG.md`:
   - Header: `## [release-name] - YYYY-MM-DD`
   - Group completed tasks by category: UI, API, Infrastructure, Fixes.
   - One bullet per task: title + brief description.

2. Mark the release as `complete` and Gate Passed → ✅ in state.md.

3. Output deployment guidance based on detected stack:
   - Next.js/Vercel: `vercel --prod`
   - Fly.io: `fly deploy`
   - Docker: `docker build && docker push`
   - Generic: `npm run build && [deploy command]`

4. If more releases remain, suggest:
   "Next: run `/shipwright-pm:release-plan advance` to begin [next-release]."

5. Final output: "🚀 Release [name] is ready to ship."

## If ANY fail

1. List each failure with specific details.
2. Create fix tasks in `.shipwright/state.md`.
3. Output: "❌ Release [name] is NOT ready. N issues to resolve.
   Run `/shipwright-pm:next-task` to fix them."

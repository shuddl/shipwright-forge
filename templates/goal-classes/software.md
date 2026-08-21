# Goal Class: software

## Capability Dimensions (forge)
The original product-forge-analyzer ten, unchanged:
1. **Frontend/UI** — screens, components, interactions, responsive requirements
2. **Backend/API** — services, endpoints, data models, business logic
3. **Infrastructure** — hosting, CI/CD, monitoring, scaling
4. **Data** — storage, pipelines, migrations, analytics
5. **Integrations** — third-party APIs, webhooks, auth providers, payment
6. **AI/ML** — models, training, inference, prompt engineering
7. **Security** — auth, encryption, compliance, access control
8. **Operations** — deployment, monitoring, alerting, incident response
9. **Business Logic** — domain-specific rules, workflows, state machines
10. **Content** — copy, media, templates, localization

## Default Phase Sequence (chart)
discovery → design-system → mvp-ui → server-api → validation

CLI/library missions with no UI: chart may drop `design-system`/`mvp-ui` for
`core-engine` → `interface` (CLI flags or public API) — log the substitution in the Decision Log.

## Gate Templates (numeric exit criteria)
- discovery: "PRD file exists with ≥ 3 user stories, each with acceptance criteria" — evidence: self-authored + command (file check)
- design-system: "tokens file exists; ≥ 5 core components implemented with tests; design audit 0 violations" — evidence: command
- mvp-ui: "all planned screens render; component test pass rate 100%; every UI capability's e2e flow spec passes against the running app (no mocked backend)" — evidence: command
- server-api: "all endpoints respond; integration tests 100% pass; type-check clean" — evidence: command
- validation: "full harness green: tests + lint + build + types + design audit + e2e suite all pass" — evidence: command

## Verification Harness (gate)
Detected at chart time from project config (package.json, pyproject.toml, go.mod, Cargo.toml):
- [command] tests :: run $TEST_COMMAND
- [command] lint :: run $LINT_COMMAND
- [command] build :: run $BUILD_COMMAND
- [command] types :: run $TYPECHECK_COMMAND (if applicable)
- [command] design-audit :: run design-token scan on UI files (UI phases only)
- [command] e2e :: run npx playwright test (REQUIRED for every UI phase)

Missing tooling = tasks to establish it in discovery; an undefined harness at gate time = automatic FAIL.

## E2E Scaffold (chart seeds it — the RBOS gap class, closed)
UI-bearing missions get `${CLAUDE_PLUGIN_ROOT}/templates/e2e-scaffold/`
copied in at chart time: Playwright config, a smoke spec, and a
flow-spec template whose pattern is mandatory per UI capability — real
interaction, visible result, then reload and re-assert (persistence). The
rig is proven both directions at birth (smoke green, then one captured red
run). A UI capability without a passing flow spec cannot close.

## Notes
- Task decomposition standards: UI components (types → shell → styling → props/state → handlers → unit test); API routes (route → validation → logic → query → errors → response → integration test); data models (schema → migrations → seed → validation → relationships); integration (client/hooks → state → error states → loading states → E2E test).
- Deploy guidance at ship: Next.js/Vercel `vercel --prod`; Fly.io `fly deploy`; Docker `docker build && docker push`; generic `$BUILD_COMMAND && $DEPLOY_COMMAND`.
- Stacks with `business` for commercial gates alongside code gates.

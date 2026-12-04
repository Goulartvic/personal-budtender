# Budtender

SaaS platform for Canadian cannabis retailers. Three areas, kept separate:

- `@budtender/platform` (`packages/platform/`): backend API, Budtender Agent, product intelligence, analytics, persistence.
- `@budtender/widget`: customer-facing experience. Not created yet.
- `@budtender/tracking`: sessions and event tracking. Not created yet.
- `apps/test-chat/`: throwaway internal chat page; talks to the Platform API only, to be replaced by `@budtender/widget`.

Create a package's folder only when work on it starts.

## Agent skills

### Issue tracker

GitHub Issues on `Goulartvic/personal-budtender`, via `gh`. `.scratch/` is a read-only archive of earlier efforts. See `docs/agents/issue-tracker.md`.

### Triage labels

Default five-role vocabulary, as GitHub labels. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context: root `GLOSSARY.md` and `docs/adr/`. See `docs/agents/domain.md`.

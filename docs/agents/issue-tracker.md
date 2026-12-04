# Issue tracker: GitHub

Issues and specs for this repo live as GitHub Issues on `Goulartvic/personal-budtender`. Use the `gh` CLI for every operation.

Efforts closed before the move (Milestone 1 under `.scratch/budtender-core/` and `.scratch/milestone-1/`, and `.scratch/deepseek-flash/`) stay in `.scratch/` as a read-only archive. Nothing new is written there.

## Conventions

- One issue per ticket. Comments and conversation history are issue comments.
- Triage state is a label (see `triage-labels.md` for the strings).
- Refer to an issue by its title, linked: `[Title](https://github.com/Goulartvic/personal-budtender/issues/N)`. A bare `#N` is only for commit messages and PR bodies.
- A spec is a Markdown file under `docs/specs/<slug>.md`, merged by PR, plus one issue that links it and parents its implementation tickets as sub-issues.

## When a skill says "publish to the issue tracker"

`gh issue create --title "..." --body-file <file> --label <label>`.

## When a skill says "fetch the relevant ticket"

`gh issue view <N> --comments`. The user normally passes the number or URL.

## Wayfinding operations

Used by `/wayfinder`.

- **Map**: an issue labelled `wayfinder:map`, whose body is the Destination / Notes / Decisions so far / Not yet specified / Out of scope sections.
- **Child ticket**: an issue labelled `wayfinder:<type>` (`research`, `prototype`, `grilling`, `task`), attached to the map as a native sub-issue: `gh api -X POST repos/Goulartvic/personal-budtender/issues/<map>/sub_issues -F sub_issue_id=<child database id>`. The database id is `gh api repos/Goulartvic/personal-budtender/issues/<N> --jq .id`.
- **Blocking**: GitHub's native issue dependency: `gh api -X POST repos/Goulartvic/personal-budtender/issues/<blocked>/dependencies/blocked_by -F issue_id=<blocker database id>`. A ticket is unblocked when every issue blocking it is closed.
- **Frontier**: the map's open sub-issues with no assignee and no open blocker. List them with `gh api repos/Goulartvic/personal-budtender/issues/<map>/sub_issues`, then check each with `gh api repos/Goulartvic/personal-budtender/issues/<N>/dependencies/blocked_by`. Lowest number wins.
- **Claim**: `gh issue edit <N> --add-assignee @me`, before any work.
- **Resolve**: post the answer as a comment headed `## Answer`, `gh issue close <N> --reason completed`, then append a context pointer (linked title + gist) to the map body's Decisions so far with `gh issue edit <map> --body-file <file>`.
- **Out of scope**: `gh issue close <N> --reason "not planned"`, plus one line in the map's Out of scope section.
- **Research findings**: committed to a `research/<name>` branch as `docs/research/<name>.md`, pushed, never merged and never opened as a PR. The ticket links the file on that branch.

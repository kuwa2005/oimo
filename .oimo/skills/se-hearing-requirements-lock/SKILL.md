# SE-style Hearing → Requirements Lock → Implement → Test workflow

## When to use
Use for any **fuzzy / business / consulting / feature** request where the ask is vague and
the customer (or a stakeholder like an FDE = Field Development Engineer) has not articulated
success criteria, constraints, or hidden needs yet. This is the governing workflow for the
FDE / business consulting projects and generalizes to any vague
requirement.

Do **not** use the full hearing ceremony for trivial, fully-specified tasks — skip to
implementation but still ship a test.

## Workflow (strict order)

### Phase 1 — Hearing
- Explore context (read project, docs, prior specs, data on disk) BEFORE asking anything.
- Ask clarifying questions via the `compose:ask` / `question` tool only. Never end a turn
  with a prose-only question.
- Cover the hidden dimensions explicitly: success criteria, platforms, light/dark or
  format, constraints/budget, timeline, stakeholder role/authority.
- **Record every Q&A in a hearing log** with three fields: `なぜ聞いたか` (why asked),
  `背景/前提` (background), `回答` (result). This is the documentary backbone — a later
  reader must reconstruct every decision from the log alone.
- For research/estimation questions where the user's authority is low, prefer resolving
  with a recommended default (mark "[Never-Ask] → 推奨案自律採用") rather than blocking.
- Keep the log in `docs/compose/specs/hearing-log.md` with `Q1…Qn` numbering.

### Phase 2 — Requirements (scaled to complexity)
- Write `docs/compose/specs/requirements.md`: purpose, current-state table, causal
  structure (diagram), options/priorities, phased action plan, success criteria.
- Convert the answerable, quantified core into a **test specification** first
  (`docs/compose/specs/test-spec.md`) — turning requirements into testable case tables
  (TC-1…TC-n with input/expected/pass-condition) happens during requirements, not after.
- Put the implementation/test plan under `docs/compose/plans/` and the eventual evidence
  under `docs/compose/reports/`.

### Phase 3 — Requirements Lock gate
- Ask a final gate with the **exact header `Requirements Lock`** and options
  `Approved` / `Changes needed`.
- Until Approved, implement **no** product code (docs + exploration only).
- After Approved, proceed non-stop through implement → test → report.

### Phase 4 — Implement + Test (mandatory, never optional)
- Even for a single-file deliverable, **extract core logic into a testable module**
  (e.g. `scripts/staffing.js` compiled to CommonJS) and import it from a runnable test
  (`node scripts/staffing.test.js`).
- Run the tests and record **pass/fail results under `docs/compose/reports/`**.
- Finishing without an executed test run + recorded results is a failure.

## Project layout convention
```
docs/compose/specs/    hearing-log.md, requirements.md, test-spec.md
docs/compose/plans/    action plan / implementation plan
docs/compose/reports/  test reports, operating models, problem analyses
scripts/               staffing.js, onboarding.js, peak-staffing.js  (+ .test.js)
```

## Checklist before claiming done
- [ ] Hearing log has every decision justified (why/background/result)
- [ ] Test spec written before code
- [ ] Core logic in a separate importable module
- [ ] `node scripts/<name>.test.js` run; pass/fail recorded under reports/
- [ ] Requirements Lock asked with exact header before any implementation

## Origin
Extracted from FDE consulting sessions (2026-09-02): `scripts/staffing.js`
+ `staffing.test.js`, `specs/{requirements,hearing-log,test-spec}.md`, `reports/*.md`.
Stored under the evolver-writable global skill scope because the source project is a non-git
worktree that collapses into the shared `global` scope (BLOG-008). If the project gains a
scoped skill tree, mirror this file there.

# no-stock-ui

Why every agentic vibe-coded application looks the same — and what actually interrupts it.

Two deliverables: an analysis grounded in the tooling, the vendor documentation, and the alignment literature; and a working scanner that turns the analysis into a build gate.

---

## The thesis

The sameness is not a taste failure, and it is not primarily a model-capability problem. It is the predictable output of six reinforcing effects that every major vibe-coding stack shares, each of which independently pushes the design toward the same point.

| # | Mechanism | In one line |
| --- | --- | --- |
| 1 | **Underspecification** | Your prompt constrains ~zero of the thousands of design variables, so the model returns the corpus expectation, not a decision. |
| 2 | **A corpus with an attractor** | `shadcn add` copies source into every consuming repo, so the corpus contains one lineage replicated — and it underrepresents internal, dense, and editorial software. |
| 3 | **Tooling that ships the default** | `create-next-app` gives Tailwind + Geist; `shadcn init` gives `neutral` + `--radius: 0.625rem`; v0 documents that it is "trained on the default implementations" and "may struggle with any customizations." |
| 4 | **Post-training rewards the typical** | Measured typicality bias sharpens the output distribution onto its modes, so pandering is the optimum. You are fighting an incentive, not an ignorance. |
| 5 | **No oracle for identity** | Nothing fails when a page looks like the last forty. The agent often can't see its own output, and the human judge shares the model's bias. |
| 6 | **Two stages in one voice** | Direction and execution collapse into a single turn, so the component kit's nouns become the layout: everything is a card grid. |

The consequence that reorganizes everything: **you cannot ask your way out of a probability mode.** "Make it modern and beautiful" is a request for the average. You can only *remove* the mode — banned classes, fixed numbers, chosen primitives, a written direction.

Read the full argument: **[docs/01-mechanisms.md](docs/01-mechanisms.md)**

---

## What to do instead

Nine strategies, ordered by leverage. The short form:

| # | Strategy | Defeats |
| --- | --- | --- |
| 0 | **Write `DESIGN.md` before any code.** One page, decisions not adjectives. No UI until it's committed. | Underspecification, collapsed stages |
| 1 | **Ban literally.** `indigo`, `rounded-2xl`, `max-w-7xl`, `backdrop-blur`, "seamless" — as strings, with replacements. | Typicality bias |
| 2 | **Sample five directions, choose one.** Ask for a distribution, not a sample. | Typicality bias |
| 3 | **Split skeleton from style.** Two passes with a barrier: structure in prose, then style within it. | Kit-shaped vocabulary |
| 4 | **Change the primitives, subtract components.** Ban `Card`, `Badge`, `Sheet`; compose from grid, rule, measure, and type. | Corpus attractor |
| 5 | **Make the agent see.** Screenshot every route; ask for a critique against the brief. | No oracle |
| 6 | **Write copy first**, from verbatim user language. | Template voice |
| 7 | **Enforce in CI.** `--fail-over` on the scanner; tokens only, no raw palette classes. | No oracle |
| 8 | **Steal rules from outside software.** Departure boards, tax forms, museum labels. | Corpus attractor |
| 9 | **Design the states nobody generates.** Empty, loading, error, overfull, 390px. | Absence tells |

Also documented: **what doesn't work** — recoloring, texture, library swaps, "make it look like Linear", temperature, and one-time rewrites — plus five tests for whether you actually escaped.

Read: **[docs/03-strategies.md](docs/03-strategies.md)** · paste-in version: **[docs/04-design-brief.md](docs/04-design-brief.md)**

---

## The scanner

A dependency-free Node script that scores a codebase against twelve families of tells, reports `file:line`, and exits non-zero for CI.

```bash
node tools/stock-ui-scan.mjs ./src
node tools/stock-ui-scan.mjs ./src --fail-over 40
node tools/stock-ui-scan.mjs ./src --json --top 5
```

```
stock-ui-scan  ./src

  score    62/100  (leaning stock)
  families 7/12 hit

  [14] Accent hue  x6
        indigo / violet / purple used as the accent
        app/page.tsx:45  bg-gradient-to-r from-purple-500 to-blue-600
        ...
  Highest leverage
    - Accent hue: Pick one hue outside roughly 260-330 degrees ...
```

The design choice that matters: it scores **distinct families hit**, not raw occurrence counts. One file with forty `rounded-2xl` is less diagnostic than six families each appearing once. One tell is a coincidence.

### It detects what it claims to

Three fixtures, used as tests:

| Fixture | Score | What it demonstrates |
| --- | --- | --- |
| `stock` — default shadcn landing page | **100** | All twelve families present |
| `reskin` — same page, emerald accent, `--radius: 0.5rem` | **93** | Recoloring the default does not clear the bar. The hero, the hedged card, and the template copy are untouchable by a palette change. |
| `distinct` — an invoice ledger | **0** | Twelve deliberate decisions, none of the tells |

```bash
npm test              # 8 tests, including the reskin claim above
npm run demo:stock
npm run demo:reskin
npm run demo:distinct
```

Rules and their weights: **[docs/02-tells.md](docs/02-tells.md)**. Every weight in that table is implemented in `tools/stock-ui-scan.mjs`, and the tests assert the behaviour the docs describe.

---

## Using this in an agent session

1. Copy **[docs/04-design-brief.md](docs/04-design-brief.md)** to `DESIGN.md` in your project and fill it in.
2. Add the forbidden list to `AGENTS.md` so every future session inherits it.
3. Add the scanner to CI and to the agent's loop.
4. Opening prompt:

> Read `DESIGN.md`. Conform to the committed direction. If a requirement cannot conform, report the conflict instead of inventing a new direction. Do not use any forbidden item. Run the scanner before you report done.

---

## Repository map

```
README.md
docs/01-mechanisms.md     the study: five mechanisms, and what they cost
docs/02-tells.md          twelve detectables families, weighted, with signatures
docs/03-strategies.md     nine interventions, what doesn't work, how to test escape
docs/04-design-brief.md   fillable DESIGN.md + session prompts
docs/05-references.md     primary sources and a claims audit with confidence levels
tools/stock-ui-scan.mjs   the scanner
test/scan.test.mjs        tests, incl. the reskin fixture
test/fixtures/{stock,reskin,distinct}/
```

## Scope and honesty

This is an argued causal model, not a controlled study. It does not build on widely-copied prevalence statistics ("shadcn is on N% of sites"), because copied source leaves no runtime fingerprint and most such figures are published by vendors selling a remedy. What *is* verified — the exact framework defaults, the vendor statements, and the fitted typicality coefficient — is itemised with confidence levels in **[docs/05-references.md](docs/05-references.md)**.

Some sameness is good. Consistent focus rings, contrast, and affordances are features. The goal is identity and fit, not novelty for its own sake.

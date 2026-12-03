# Strategies that actually move the needle

## The one principle

**Constrain the space; do not describe the target.**

Every strategy below is a variation on that sentence. You cannot prompt a model out of a probability mode by praising the alternative, because the praise itself is corpus-typical. You *can* remove the mode by making it unavailable — banned classes, fixed numbers, chosen primitives, a written direction the model must conform to.

Strategies are ordered by leverage, which is roughly the reverse order of effort people usually spend.

---

## Strategy 0 — Author the direction before any code exists

**Defeats:** §1 underspecification, §6 collapsed stages.

Write a `DESIGN.md` before the first component. Not a mood board, not adjectives — a small, closed document with decisions in it. Then make the rule: *no UI code until the direction is committed.*

The brief must contain, at minimum:

| Field | Requirement | Bad | Good |
| --- | --- | --- | --- |
| Position | One sentence: what this is and what it is not | "modern, clean SaaS" | "a dense operational console; closer to a spreadsheet than a website" |
| Signature | One element a user would describe to a colleague | "clean cards" | "pinned left rail with a monospace status ledger" |
| Type | 3 roles, each with a job | "Inter" | "display: serif, used only for numbers; text: humanist sans; data: mono, tabular" |
| Color | One hue + stated chroma policy + what is *not* colored | "blue accent" | "single hue ≈ 150°, low chroma on surfaces, color reserved for state only" |
| Surface model | Pick exactly one of: borders / shadows / flat tint | — | "1px borders, no shadows, anywhere" |
| Density | Stated, with a number | "spacious" | "14px base, 32px row height, 8px grid" |
| Forbidden | Literal strings | "avoid generic look" | the ban list in §Strategy 1 |

Commit `DESIGN.md` alongside the code. It survives context resets, it is reviewable in a PR, and every later agent session inherits it. This is the single highest-leverage artifact in the whole document.

**Why it works:** it converts an underspecified sampling problem into a specification-conformance problem. Conformance is something models are genuinely excellent at.

---

## Strategy 1 — Ban literally, don't request abstractly

**Defeats:** §4 typicality bias, by narrowing rather than beseeching.

Concrete bans are followed. Style adjectives are not. Put the ban list in `AGENTS.md` / `CLAUDE.md` / the brief, as literal strings:

```
Forbidden in this project:
- any indigo|violet|purple utility class
- bg-gradient-* outside of a single documented hero exception
- rounded-xl, rounded-2xl, rounded-3xl
- combining border + shadow on the same surface
- backdrop-blur
- max-w-7xl
- "effortless", "seamless", "supercharge", "all-in-one", "unlock"
- text-center except inside modals
- stock Lucide icon inside a rounded tile as a feature illustration
```

Two properties make a ban work:

1. **It is checkable.** Every line above maps to a regex (see `tools/stock-ui-scan.mjs`).
2. **It removes the option.** The model cannot drift toward a class it is not allowed to emit — and per the v0 documentation, generation quality is highest near the defaults, so the ban also forces the model into the region where *you* have supplied tokens.

Pair bans with a **replacement**: banning `bg-indigo-600` without saying "use `bg-accent`" produces arbitrary substitutes. Ban + map.

---

## Strategy 2 — Sample a distribution, then choose

**Defeats:** §4 directly. This is the paper's own remedy, applied to design.

Do not ask for *a* direction and then complain it is generic. Ask for **five**, with a required differentiation constraint, and pick one yourself.

```
Before writing any code, give me 5 distinct visual directions for this
screen. For each:
  1. one sentence naming the position
  2. one signature element a user could describe from memory
  3. hue + chroma policy
  4. the single structural decision most unlike a default SaaS page
  5. one thing it deliberately gives up

Constraints: no two directions may share a hue family, a typeface, or a
layout structure. At least two must abandon cards entirely. No code yet.
```

Then:

```
Expand direction 4 only. Commit it to DESIGN.md as the source of truth.
Every subsequent screen must conform to it; if a requirement doesn't fit,
tell me rather than inventing a new direction.
```

**Why it works:** it moves variety from the sampler — which has been trained to suppress it — into the choice, which is where human taste actually lives. The comparison step is also the part a person is genuinely better at than the model.

**Corollary:** run the same generation three times in parallel and diff the outputs. If three independent runs produce the same page, that is your baseline, measured rather than guessed.

---

## Strategy 3 — Split skeleton from style

**Defeats:** §6 (two stages in one voice), and the kit-shaped vocabulary problem.

Two passes, with a hard barrier between them:

**Pass 1 — structure only.** Ask for the page as a plain outline: section order, what data appears where, what is dense and what is sparse, how many items each region holds, and the information hierarchy. Markdown or ASCII, no classes, no components. This pass reasons about *the product*.

**Pass 2 — style within it.** Style the fixed skeleton using only your tokens, and forbidden from adding, removing, or reordering sections.

**Why it works:** in one pass, layout gets chosen by whatever components the model reaches for, so the page is an arrangement of `Card`s. Deciding structure while the vocabulary is *still prose* means the layout is chosen by the content. Most distinctive UI is a structural decision that the component library would never have proposed.

---

## Strategy 4 — Change the primitives, and subtract components

**Defeats:** §6 (kit-shaped vocabulary), §2 (lineage defaults).

Replace the units of composition. Instead of "cards and badges," make the primitives **rule weight, measure, grid position, and type scale**. Practically:

- Build the page from `border-b` rows, a 12-column grid with asymmetric spans, and a type scale — before reaching for `Card`.
- Set type as a system: a stated scale ratio, two measures (prose vs. data), `tabular-nums` on all numerics, `text-wrap: balance` on headings.
- Pick one surface model and never mix (§Family 4).

And **subtract**: name three primitives you are not allowed to use. `Card`, `Badge`, `Sheet` is a good starting set. Removing a component costs one sentence and removes an entire family of possible output.

**Why it works:** constraint beats creativity. A model given no `Card` cannot produce a card grid, and will be forced to solve the layout problem with space, rules, and type — which is where visual identity actually comes from.

---

## Strategy 5 — Make the agent see

**Defeats:** §5 (no oracle, no observation).

The agent writes markup blind, so it cannot notice that its output is the same as the last forty outputs. Give it the missing modality:

- Screenshot every route after a change; put the image in the next turn.
- Ask for a critique explicitly framed against the brief: *"compare this screenshot to DESIGN.md and list three ways it fails the signature requirement."* Models are much better at critique than at authorship, and this uses the strength.
- For a durable loop, add a Playwright screenshot step and compare against a reference screenshot of an approved screen.

**Why it works:** it converts an unmeasurable property ("is this distinctive") into an observable one ("does this image match the thing we committed to"). It is also the only strategy that closes the loop rather than opening it once.

---

## Strategy 6 — Write the copy first, from real user language

**Defeats:** Family 11, and quite a lot of layout sameness for free.

Collect actual sentences: support tickets, call transcripts, internal Slack, the words a customer used when they described the problem. Put them in the brief as the source of interface copy.

Then write the page copy *before* the layout. Real, specific, occasionally awkward copy does not fit into a three-card grid — it has irregular lengths, it needs real hierarchy, and it forces a layout that serves content. Which is precisely the outcome you want.

**Why it works:** template copy and template layout are the same artifact seen twice. Fixing the words removes the pressure that produces the card grid.

---

## Strategy 7 — Enforce mechanically (the only durable fix)

**Defeats:** §5, by installing the oracle that does not otherwise exist.

Everything above is a prompt, and prompts decay — across turns, sessions, teammates, and model versions. The only intervention that survives is one that fails a build.

```bash
node tools/stock-ui-scan.mjs . --fail-over 40
```

Put it in CI and in the agent's own loop (a `scan` script in `package.json` that the agent is told to run). Then:

- Add an ESLint / `stylelint` rule banning raw palette classes (`bg-indigo-600`) so that only semantic tokens exist. This collapses your entire ban list into one enforceable file: `globals.css`.
- Add the ban list to `AGENTS.md` so new sessions inherit it.
- Keep the scan threshold in version control and lower it over time.

**Why it works:** it changes the objective function the agent is optimizing. An agent that must satisfy `scan` will satisfy `scan`. An agent that must satisfy a paragraph of taste will satisfy the paragraph's most likely interpretation, which is the stock look.

---

## Strategy 8 — Steal from outside software

**Defeats:** §2, by importing structure the corpus does not contain.

Give the model a reference from a tradition that is underrepresented in frontend training data: a transit wayfinding system, a museum wall label, a newspaper front page, a tax form, a technical spec sheet, a seed catalogue, a flight departure board, a library card index.

Ask for the *rules* of that reference, not its appearance:

```
The grid and hierarchy of a European train departure board, applied to an
invoices table. What are its rules — column discipline, monotone data,
color only for exceptions, no decoration? Implement those rules.
```

**Why it works:** you are sourcing from outside the attractor. The model knows how a departure board works, and that knowledge is not contaminated by shadcn.

---

## Strategy 9 — Design the states nobody generates

**Defeats:** the absence tells, and it is the cheapest identity available.

One prompt, always:

```
For every screen: implement empty, loading, error, and overfull (200 rows,
60-character names) states. Empty states must say something specific about
this product, not "No data yet."
```

Agent output almost never includes these unprompted. They are impossible to template because they are content-dependent, and they are the screens users actually spend their first minute on.

---

## Mapping: mechanism → intervention

| Mechanism | Strategy |
| --- | --- |
| §1 Underspecified prompt | 0 (write the direction), 2 (choose from five) |
| §2 Corpus attractor | 1 (ban), 4 (change primitives), 8 (outside references) |
| §3 Tooling defaults | 1 (ban), 4 (subtract), 7 (enforce) |
| §4 Typicality bias | 2 (sample then select), 1 (narrow with numbers) |
| §5 No oracle | 7 (CI gate), 5 (screenshots + critique) |
| §6 Collapsed stages | 0, 3 (skeleton/style split), 6 (copy first) |
| Absence tells | 9 (states as a standing requirement) |

---

## What does not work

Worth stating plainly, because these are the things people try:

**"Make it modern / clean / beautiful / unique."** No-op at best, counterproductive at worst. These are the tokens with the most corpus-typical continuations in existence. You are describing the mode and asking to leave it.

**Swapping the accent color.** Produces shadcn-with-emerald. The tells are structural; the hue is one of twelve families. The `reskin` fixture in this repo demonstrates it: changing the accent and the radius while keeping the hero, the card grid, and the type system moves the score by a few points, not by category.

**Adding a gradient mesh, noise texture, or illustration.** Adds texture, not identity. Distinctiveness comes from decisions, not from surface treatment layered onto indecision.

**Switching component libraries wholesale.** MUI → shadcn trades one centroid for another centroid. It changes which stock look you have.

**"Make it look like Apple / Linear / Stripe."** You get the centroid of *that* corpus, which is now its own stock look — the well-known "Stripe clone." Referencing a company's *rules* (see Strategy 8) is different from referencing its appearance.

**Asking for higher temperature or "be creative."** Sampling temperature does not undo a sharpened posterior; it adds noise within the mode. And per §4, the sharpening comes from preference data, not from the sampler.

**A one-time rewrite.** Without Strategy 7, the next agent session regenerates the default look, because the constraint lived only in a conversation.

---

## How to tell whether you actually escaped

Five cheap tests, all better than asking anyone's opinion:

1. **Squint test** — blur the page. Is the composition recognizable next to three competitors' pages at the same blur? If yes, the layout is stock regardless of color.
2. **Monochrome test** — convert to grayscale. If it becomes shapeless, the design was carrying itself with hue rather than with type and space.
3. **Font-swap test** — swap the typeface. If the page looks identical, type was never designed.
4. **Second-read test** — can you name one element a user would describe from memory? If not, there is no signature element.
5. **Empty-state test** — open the app with zero records. Does it still communicate what the product is?

If a redesign passes 1–4 but not 5, you have styled the marketing page and left the product generic. Test 5 is the one that matters most and the one nobody runs.

# Design brief template

Copy this file to `DESIGN.md` in your project root and fill it in **before the first component exists**. Delete the bracketed guidance. Keep it short enough that an agent will actually read it in context.

The rule that gives this document its power: *if a requirement cannot conform to the committed direction, the agent reports the conflict instead of inventing a second direction.*

---

```markdown
# DESIGN.md

## Position
[One sentence. What this is, and what it is explicitly not.
 "A dense operational console; closer to a spreadsheet than a website."
 Not: "a modern, clean SaaS dashboard."]

## Signature
[One element a user would describe to a colleague, unprompted.
 "Pinned left rail with a monospace status ledger that never scrolls."]

## Type
- display:   [family] — used only for [job]
- text:      [family] — [job]
- data:      [family] — tabular numerals on all numeric columns
- scale:     [ratio, e.g. 1.25] — sizes in use: [list them; no others]
- measure:   [prose max width] / [data max width]

## Color
- hue:       [one hue in OKLCH, e.g. 152°]
- chroma:    [policy, e.g. 0.004–0.012 on surfaces, ≤0.04 on accents]
- neutrals:  [warm / cool / neutral, with the tint stated]
- color is reserved for: [state, single CTA, nothing else]
- never colored: [e.g. icons, borders, chart backgrounds]

## Surface model
[Pick exactly one and delete the others.]
- [ ] 1px borders, no shadows anywhere
- [ ] shadows, no borders
- [ ] flat tint, neither

## Density
- base size:  [px]
- row height: [px]
- grid:       [px]
- container:  [width and why — not max-w-7xl by reflex]

## Structure
- [The one structural rule unlike a default SaaS page.
   e.g. "no cards; groups are separated by rules and space"
   e.g. "asymmetric 12-col spans: content 7, meta 3, gutter 2"
   e.g. "single 640px column; no multi-column marketing layout"]

## Forbidden
[Literal strings. See docs/03-strategies.md §1.]
- indigo | violet | purple utilities
- rounded-xl | rounded-2xl | rounded-3xl
- border + shadow on the same surface
- backdrop-blur
- max-w-7xl
- text-center outside modals
- "effortless" | "seamless" | "supercharge" | "all-in-one" | "unlock"
- Card | Badge | Sheet primitives            [pick 3 to subtract]

## Required states
Every screen must ship: empty, loading, error, overfull (200 rows,
60-character names), 390px width, keyboard-focus visible, reduced-motion.

## Copy source
[Where real user language lives. Paste 10 verbatim sentences here.]

## Reference
[One reference from outside software: the *rules* of it, not the look.
 "Transit departure board: fixed column discipline, monotone data,
  color only for exceptions, zero decoration."]
```

---

## Using it in a session

**Opening prompt**

> Read `DESIGN.md`. Implement [screen]. Conform to the committed direction; if a requirement cannot conform, report the conflict instead of inventing a new direction. Do not use any forbidden item.

**Before styling anything**

> Give the page skeleton first: section order, what is dense, what is sparse, how many items each region holds. No classes yet.

**After implementation**

> Run `npm run scan`. Then take a screenshot and list three ways it fails the Signature requirement.

**If the agent proposes a new direction mid-task**

> No new directions. Restate which committed constraint is in conflict and propose the smallest change to DESIGN.md that resolves it, for my approval.

---

## Filling it in when you have no idea

You will sometimes hit the brief with nothing. Three ways to generate a position without asking a model for taste:

1. **Borrow a constraint from the physical object the product replaces.** Invoices → paper invoice forms: fixed columns, monospace figures, a rule above totals. That is a real visual system, and no corpus is centered on it.
2. **Name the worst plausible design and invert it.** "This should not feel like a dashboard with gradient charts." Inversion produces specifics; aspiration produces adjectives.
3. **Pick the constraint you are most afraid of.** Zero radius, no color, single column. Constraints you would not have chosen voluntarily are the ones that read as authored, because they *are* authored.

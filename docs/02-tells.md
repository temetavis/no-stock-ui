# The tells, and how to detect them

A "tell" here means something checkable: a token, class pattern, structural arrangement, or phrase that appears far more often than its share of good design would justify. Vague descriptors are useless for this purpose. Every tell below has a signature you can run in CI.

One tell is a coincidence. Four or five co-occurring families is the stock look. That co-occurrence structure is what the scorer in `tools/stock-ui-scan.mjs` models — and why you should weight *distinct families hit* over raw occurrence counts. A single file with 40 `rounded-2xl` is less diagnostic than five families each appearing once.

---

## Family 1 — The accent hue

**Signature**

```
bg|text|border|ring-(indigo|violet|purple)-(400..700)
--primary: oklch(.., .., 260..330)
#6366f1  #8b5cf6  #a855f7  #7c3aed  #4f46e5
```

**Why it reads as stock.** A hue expressed as "the accent" rather than "our accent." Indigo/violet is the highest-density accent region in the frontend corpus: early Tailwind UI examples, shadcn's own marketing, and roughly every B2B SaaS gradient from 2020–2024. It carries no information about your product, which is precisely what makes it detectable from ten meters away.

**Weight: 14** — the single most legible tell, and cheap to fix, which makes it the most common false confidence: swapping the hue alone does not fix anything (see `reskin` fixture).

---

## Family 2 — The decorative gradient

**Signature**

```
from-(purple|violet|indigo)-### to-(blue|pink|cyan)-###
bg-gradient-to-r  +  bg-clip-text
text-transparent bg-clip-text
```

**Why it reads as stock.** A gradient is a *decision substitute*: it fills space that a real type or layout decision would have occupied. The purple→blue diagonal specifically is the visual signature of "AI-generated landing page" in the popular imagination, which is now the strongest possible argument against using it.

**Weight: 8**

---

## Family 3 — The untouched radius

**Signature**

```
--radius: 0.625rem        (shadcn default, unmodified)
rounded-(xl|2xl|3xl)      (density, especially on every surface)
```

**Why it reads as stock.** `0.625rem` is not a design decision anyone made; it is a value that arrived. It also produces the "soft pillow" effect — every surface slightly rounded, nothing sharp, no tension anywhere. Corner radius is one of the highest-leverage identity levers available (compare a 2px system, an 0px system, and a full-pill system) and it is almost always left at the default.

**Weight: 10**

---

## Family 4 — The hedged card

**Signature**

```
rounded-* border bg-card shadow-*
border + bg-card + shadow   (all three on one surface)
backdrop-blur
```

**Why it reads as stock.** The tell is not cards. It is **hedging**: border *and* shadow *and* a tinted surface together, which is what you produce when you have no surface model and want the result to look "polished" under any background. A system with conviction picks one: borders and no shadow (editorial/technical), shadows and no borders (soft/material), or flat tint and neither.

**Weight: 10**

---

## Family 5 — The default neutral

**Signature**

```
(bg|text|border)-(slate|zinc|neutral)-(800|900|950)
oklch(0.145 0 0)  oklch(0.205 0 0)  oklch(0.556 0 0)
#0a0a0a  #171717  #ededed
```

**Why it reads as stock.** Perfectly zero-chroma gray is a mathematics artifact, not a perceptual one. Real surfaces carry a slight hue bias (warm paper, cool screen), and that bias is a large part of why designed interfaces feel designed. Zero chroma is also the giveaway that tokens were generated rather than authored — and the `#171717`/`#0a0a0a` pair is literally the `create-next-app` template's output.

**Weight: 8**

---

## Family 6 — One typeface, one weight contrast

**Signature**

```
Inter  Geist  (as the only family in the project)
text-(4xl|5xl|6xl) + font-bold + tracking-tight
font-bold tracking-tight
```

**Why it reads as stock.** A single grotesque at two weights is the default of every component library. It is legible and inoffensive, and it means the type carries *zero* brand information. The specific combination `text-4xl font-bold tracking-tight` is the shadcn hero heading, verbatim, across thousands of sites.

**Weight: 8**

**Related, and usually missed:** data tables without `tabular-nums`, and body text without a measure limit. These are not "look" tells so much as evidence that type was never set — only styled.

---

## Family 7 — The hero + three cards

**Signature**

```
max-w-(2xl|3xl) mx-auto text-center
text-center   (always with a centered CTA pair)
grid-cols-3   (feature row)
"Get started"  "Learn more"
```

**Why it reads as stock.** Centered hero, subhead, two buttons, three feature cards. This is the layout of the shadcn examples, the Tailwind UI screenshots, and the Vercel templates, and therefore the layout of the corpus. It is also a *specific* rhetorical structure — "announce, then list three benefits" — being applied to products that are not making announcements. A three-item list where the content has four or seven items is a strong sign the layout chose the content.

**Weight: 12** — structural, so it survives any amount of recoloring.

---

## Family 8 — The containment reflex

**Signature**

```
max-w-7xl mx-auto
py-24  py-16
```

**Why it reads as stock.** One container width and one section rhythm, applied to every section regardless of content. It produces the "everything is a slide" look: uniform vertical padding, uniform measure, no density variation. Real interfaces vary rhythm — a dense control strip next to a spacious reading area is what makes an app feel authored.

**Weight: 8**

---

## Family 9 — The floating navbar

**Signature**

```
sticky top-0 ... backdrop-blur ... border-b
h-16 ... justify-between
```

**Why it reads as stock.** Logo left, four links center, CTA right, translucent blur, hairline border. It is a fine pattern. It is also the only navbar pattern in the corpus, applied to apps with three sections and apps with thirty.

**Weight: 5**

---

## Family 10 — The icon tile

**Signature**

```
from "lucide-react"
rounded-(lg|xl|2xl) bg-(primary|muted)  +  h-10 w-10
```

**Why it reads as stock.** Lucide's stroke geometry is (correctly) becoming the universal default, but the tell is the *composition*: a uniform 24px outline glyph inside a uniform rounded tile inside a uniform card. Three nested rounded rectangles around every idea. Related: emoji used as feature icons, which is a different but equally reliable signal.

**Weight: 3** — icons alone mean almost nothing; Lucide is a reasonable choice. It contributes as corroboration.

---

## Family 11 — The template voice

**Signature (substring, case-insensitive)**

```
effortlessly  seamlessly  supercharge  all-in-one  unlock
take control of  everything you need  built for modern teams
ship faster  from idea to production  beautifully simple
next-generation  game-changing  empower  revolutionize
```

**Why it reads as stock.** Underrated and usually ignored, because people audit layout and skip copy. The words are the same because the *positioning* is the same — the model is writing copy for a category, not for a product. Copy is also the cheapest possible differentiator: specific nouns from real users cost nothing and are instantly distinctive.

**Weight: 10**

---

## Family 12 — The stock primitive path

**Signature**

```
from "@/components/ui/...
import { cn } from "@/lib/utils"
```

**Why it reads as stock.** Not damning on its own — shadcn is a good kit. But it is the strongest available *indirect* evidence that the project inherited an entire visual system unmodified, because if the tokens had been authored, the primitive path would rarely be the interesting part.

**Weight: 4**

---

## Weighting summary

| # | Family | Weight | Tier |
| --- | --- | --- | --- |
| 1 | Accent hue | 14 | Token |
| 7 | Hero + three cards | 12 | Structure |
| 3 | Untouched radius | 10 | Token |
| 4 | Hedged card | 10 | Token/surface |
| 11 | Template voice | 10 | Language |
| 2 | Decorative gradient | 8 | Token |
| 5 | Default neutral | 8 | Token |
| 6 | Single typeface | 8 | Type |
| 8 | Containment reflex | 8 | Structure |
| 9 | Floating navbar | 5 | Structure |
| 12 | Stock primitives | 4 | Provenance |
| 10 | Icon tile | 3 | Composition |

Total 100. Score bands: **0–24** distinct · **25–49** mixed · **50–74** leaning stock · **75–100** stock.

The bands matter more than the number. A tool that scores 45 because it uses Lucide and a `max-w-7xl` container is not in trouble. A tool that scores 45 with hits in *six families* is.

---

## The absence tells

Not detectable by grep, but the most common real failure. All of these are missing from typical agent output, and their absence is strong evidence the UI was generated rather than designed:

- **Empty state** — the screen a new user actually sees first
- **Loading state** — skeleton or progress, and *where* it goes
- **Error state** — inline, specific, and recoverable
- **Density toggle** — does the layout survive 200 rows instead of 3?
- **Long-content behavior** — a 60-character org name in a 12-column table
- **Focus-visible treatment** that is on-brand rather than browser-default
- **Reduced-motion path** for whatever animation was added
- **Narrow viewport** at 390px, actually rendered

Ask for these explicitly. They are free identity, they are impossible to template, and they force the model to reason about the product instead of the category.

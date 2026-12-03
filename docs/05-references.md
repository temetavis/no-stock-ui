# References and claims audit

## Primary sources

**shadcn/ui — Theming.** <https://ui.shadcn.com/docs/theming>
Source for the default token scaffold: `baseColor: "neutral"`, `--radius: 0.625rem`, `tailwind.cssVariables: true` as the default, and the full zero-chroma OKLCH neutral ramp (`--foreground: oklch(0.145 0 0)`, `--muted-foreground: oklch(0.556 0 0)`, and so on). Quoted token values in this repo are copied from that page.

**shadcn/ui — Installation.** <https://ui.shadcn.com/docs/installation>
Source for how a project is scaffolded, including `shadcn init -t [framework]`.

**shadcn/ui — Skills.** <https://ui.shadcn.com/docs/skills>
Source for the claim that the agent harness is *pre-loaded* with the canonical implementation: the skill "runs `shadcn info --json`", injects project config, and enforces composition rules ("using `FieldGroup` for forms, `ToggleGroup` for option sets, semantic colors"). Also documents the MCP server and `llms.txt`.

**Vercel — v0 Design systems.** <https://v0.app/docs/design-systems>
Source for two load-bearing quotes: "v0 uses Shadcn/ui as its default component system", and "v0 is specifically trained on the default implementations of the `shadcn/ui` components and may struggle with any customizations." The second is the documented gradient toward zero customization.

**Next.js — `create-next-app` CLI.** <https://nextjs.org/docs/app/api-reference/cli/create-next-app>
Source for the defaults: TypeScript, Tailwind CSS, Turbopack, Cache Components, `AGENTS.md`, with the prompt offering "Yes, use recommended defaults".

**Next.js — default `app-tw` template.**
`packages/create-next-app/templates/app-tw/ts/app/layout.tsx` and `.../app/globals.css` in `vercel/next.js`.
Source for `Geist` / `Geist_Mono` via `next/font/google`, and the `#171717` on `#ffffff` / `#ededed` on `#0a0a0a` palette.

**Zhang, J., Yu, S., Chong, D., Sicilia, A., Tomz, M. R., Manning, C. D., & Shi, W. (2025). _Verbalized Sampling: How to Mitigate Mode Collapse and Unlock LLM Diversity_. arXiv:2510.01171.**
<https://arxiv.org/abs/2510.01171>
Source for typicality bias as a *data-level* cause of mode collapse; for the reward decomposition `r = r_true + α·log π_ref` and the resulting sharpened optimum `π* ∝ π_ref^γ`, `γ = 1 + α/β > 1`; for the fitted `α̂ = 0.57 ± 0.07` (Llama 3.1 Base) and `0.65 ± 0.07` on correctness-matched pairs; and for the reported 1.6–2.1× diversity recovery in creative writing from verbalizing a distribution instead of a single answer.

**Shumailov, I., Shumaylov, Z., Zhao, Y., Papernot, N., Anderson, R., & Gal, Y. (2024). "AI models collapse when trained on recursively generated data." _Nature_ 631, 755–759.**
Cited for the §3 claim that variance decays when models are trained on their own output.

## Claims audit

| Claim | Basis | Confidence |
| --- | --- | --- |
| `create-next-app` defaults to Tailwind, `AGENTS.md`, and Geist | Official docs + template source | High |
| `shadcn init` defaults to `neutral`, `--radius: 0.625rem` | Official docs | High |
| The shadcn agent skill injects composition rules | Official docs | High |
| v0 is trained on default shadcn implementations and "may struggle with any customizations" | Vendor docs, verbatim | High |
| Preference data contains a measurable typicality bias that sharpens output | Peer-reviewed-style preprint, replicated fit across two base models | High |
| UI generation is a conditional sample whose mode is the corpus centroid | Inference from how autoregressive generation works; consistent with observed outputs | Medium-high |
| The recursive loop (train → generate → publish → train) is actively degrading design diversity | Mechanism follows from the cited literature; **not measured here** | Medium |
| The corpus underrepresents internal/operational/editorial design | Assumption about public-web training data; plausible and load-bearing, unmeasured | Medium |
| "shadcn/ui is on N% of sites" style prevalence figures | Deliberately excluded — copied source leaves no runtime fingerprint, and most such figures are published by vendors selling a remedy | Rejected |
| Any specific app "looks stock" | Not asserted; use `tools/stock-ui-scan.mjs` on your own code | N/A |

## Secondary reading (useful, not relied upon)

Much of the existing writing on this topic is search-optimised vendor content and repeats the same unfalsifiable listicle. Read it as symptom description rather than evidence — but several are worth skimming for vocabulary:

- Weekend MVP, "Why AI-Built Apps All Look the Same"
- DIXI, "Why AI Websites All Look the Same" (publishes prevalence numbers; treat with care)
- Mowgli, "Why Every AI-Built App Looks the Same: 15 Tells and Fixes"
- Taste Profile, "Why AI-generated UI looks generic" (useful on typicality bias)

The recurring flaw across this literature: it attributes convergence to "the model predicting the average," recommends adding a design brief and a ban list, and stops there. It consistently misses (a) that the *incentive*, not the knowledge, is what suppresses diversity, and (b) that the fix has to be enforceable in CI or it decays.

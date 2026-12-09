# TruthNOW Design System

**Version 1.0 · Phase 2 product build**
A calm, evidence-first verification workspace for Thai users. The interface must convey
institutional trust without looking cold, and it must never overstate what the system knows.

---

## 1. Principles

1. **Clarity before confidence.** The product shows *why* it reached a result and what it could
   not verify. A confident-looking score is never used to imply a fact-check verdict.
2. **Evidence over assertion.** Signals are transparent, source links are user-supplied, and
   external search tools are offered instead of invented citations.
3. **Calm authority.** Navy structure, generous white space, restrained blue accents and
   precise data visuals. No alarmist red interfaces, no gamified fear.
4. **Thai-first.** Thai typography is the default, not an afterthought. Line heights and
   truncation are tested with Thai vowels and tone marks.
5. **One system.** Every surface uses the same tokens, radii, spacing and motion language.

## 2. Brand

- **Name:** TruthNOW
- **Thai line:** แค่ปุ๊บ รู้จริงปั๊บ
- **Positioning:** AI-assisted claim analysis with explainable signals for media-literate citizens,
  newsroom verification desks and public-sector communications teams.
- **Logo:** rounded navy tile, scan-frame corners and a blue check. The mark reads as
  “capture → inspect → verify”, not as a generic shield.
- **Voice:** direct, neutral, specific. Explain limitations in the same place as results.
  Never say “จริง” or “เท็จ” from linguistic signals alone.

### Verdict vocabulary (locked)

| Token | Thai label | Meaning | Never means |
|---|---|---|---|
| `verified` | **พบแหล่งอ้างอิง** | A retrieved Fact Check article supports the claim (similarity ≥ 45%) and no manipulation signals crossed the threshold. A domain link alone is never enough. | “ข้อความนี้เป็นความจริง” |
| `misleading` | **ชวนเข้าใจผิด** | A retrieved article rates the claim false/misleading, or manipulation / missing-context signals crossed the threshold. | “เป็นข่าวปลอมแน่นอน” |
| `unverified` | **ยังตรวจสอบไม่ได้** | No sufficiently matching article, and no disqualifying signal — includes “official link attached but body unread”. | “เป็นความจริง” |
| `insufficient` | **ข้อมูลไม่พอ** | Too short, no factual claim, or no analysable content. | “ไม่มีปัญหา” |

Every result page must show the result basis (`language` / `evidence` / `mixed` / `context` /
`insufficient`), the publisher of each cited article, and the engine version. Never present a
publisher's rating as TruthNOW's own verdict.

### Evidence presentation rules

- Show the raw publisher rating verbatim, next to a coarse group badge (refutes / supports /
  mixed / unrated). Never rewrite the rating into a new score.
- Always show: article title, publisher, review date, similarity %, and the query used.
- Low-similarity articles stay visible but dashed and labelled “ไม่นำมาใช้ตัดสิน”.
- States must be explicit: `found`, `none`, `unconfigured`, `error`. “Not found” is never
  rendered as “true”, and “unconfigured” never as “no evidence exists”.
- Debunk/warning posts get a `context` basis; the quoted claim is not scored as the poster's claim.

## 3. Color tokens

| Role | Hex | Use |
|---|---|---|
| Navy 950 | `#07152B` | Sidebar depth, dark product panels |
| Navy 900 | `#0B1F3A` | Primary ink, sidebar base |
| Navy 800 | `#102B4E` | Borders on dark, hover |
| Navy 700 | `#173A66` | Secondary dark surfaces |
| Primary 500 | `#1677FF` | Brand accent, icons, chart strokes (graphics only) |
| Primary 600 | `#0B63E5` | Primary actions, links, selected states — 5.34:1 with white |
| Primary 700 | `#0A4FB8` | Hover |
| Primary 50 | `#EAF2FF` | Soft selection, icon tiles |
| Canvas | `#F4F7FC` | App background |
| Surface | `#FFFFFF` | Cards, sheets |
| Border | `#E1E8F2` | Hairlines |
| Ink | `#0B1F3A` | Text |
| Muted | `#52637A` | Secondary text |
| Muted light | `#5D6F87` | Small meta text; still ≥ 4.5:1 on canvas |
| Verified | `#0E9F6E` / bg `#E8F8F2` | Evidence present |
| Misleading | `#D92D3A` / bg `#FDECEE` | Warning result |
| Unverified | `#B45309` / bg `#FFF6E5` | Awaiting evidence |
| Insufficient | `#5B6B82` / bg `#EEF2F7` | Insufficient input |

**Status color is never the only signal.** Every badge includes an icon and label.
Text on tinted surfaces uses the darker text token, not the accent hex, to keep ≥ 4.5:1 contrast.

### Data visualization palette

Categorical: `#1677FF`, `#0E9F6E`, `#7C5CFC`, `#F59E0B`, `#0E7490`, `#E5484D`.
Sequential heat: `#EAF2FF → #A9CBFF → #5EA0FF → #1677FF → #B45309 → #D92D3A`.
Heatmaps always pair color with a count and accessible list view.

## 4. Typography

- **Thai + UI:** IBM Plex Sans Thai (next/font, 400/500/600/700). Technical, legible,
  trustworthy; tone marks tested at 12–64px.
- **Latin display / numerals:** Space Grotesk (400–700). Used for KPI numbers, logo wordmark,
  small uppercase labels. Never for long Thai paragraphs.
- **Scale**
  - Display `clamp(2.5rem, 5vw, 4rem)` / 1.12 / 700 / -0.035em (Thai headings use 1.2)
  - H1 `2.25rem` / 1.25 / 700
  - H2 `1.75rem` / 1.3 / 600
  - H3 `1.125rem` / 1.4 / 600
  - Body `0.9375rem` / 1.65 / 400
  - Small `0.8125rem` / 1.55 / 400
  - Eyebrow `0.6875rem` / 1.2 / 600 / 0.12em uppercase
- Minimum body size on mobile is 14px; no text below 11px.

## 5. Layout, spacing, shape

- 4px baseline grid. Common gaps: 8, 12, 16, 20, 24, 32, 48, 64.
- App shell: 264px sidebar · 68px top bar · content max 1560px · page gutters 20/28/36.
- Card radius 18px, control radius 10px, pill radius 999px.
- Card border `1px solid #E1E8F2`; shadow `0 1px 2px rgba(11,31,58,.04), 0 16px 40px -28px rgba(11,31,58,.22)`.
- Glass only on sticky top bar and floating panels: `rgba(255,255,255,.82)` + 16px blur.
- Do not nest more than two bordered surfaces. Use spacing before another border.

## 6. Components

- **Button** — heights 36/40/46. Primary blue with white text; navy for primary on marketing;
  ghost for tertiary. Loading state keeps width and announces `aria-busy`. Icon-only buttons
  require `aria-label` + tooltip.
- **Field** — label above, hint below; error text uses icon + text; focus ring 2px primary at
  offset 2px; inputs 42px minimum.
- **Badge** — status uses icon + label + tint. No count-only colored dots.
- **Segmented** — toggle-button group (`aria-pressed`) for view/filter switches that do not own a
  tab panel. **Tabs** — Radix with real tab panels, arrow-key navigation.
- **Table** — 13px, sticky header optional, row hover, numeric right-aligned; mobile switches to
  stacked cards, never horizontal scroll for core data.
- **Dialog / sheet** — Radix, title + description always, focus trap, Esc, scroll lock. Destructive
  confirmation names the action and count.
- **Charts** — SVG, 2px strokes, soft area fills, no gridline noise. Hover/focus tooltips, direct
  labels where possible and a visually-hidden table summary. Animation ≤ 600ms, respects reduced motion.
- **Map** — province paths have pointer selection with a ranked list alternative for keyboard users;
  selected uses primary stroke. Color scale is paired with a legend and a ranked list.

## 7. Motion

- Standard ease: `cubic-bezier(.2,.8,.2,1)`; durations 120ms (feedback), 220ms (hover/popover),
  420ms (dialog/entrance).
- Landing reveals: 12px rise + fade once, only above the fold after load; no scroll-jacking.
- All animation disabled under `prefers-reduced-motion: reduce`. No infinite decorative motion
  except a subtle live-status dot (8s, optional).

## 8. Accessibility

- WCAG 2.2 AA target. Text contrast ≥ 4.5:1, large text ≥ 3:1, controls 3:1.
- Visible focus on every interactive element; skip link to main content.
- Landmarks: header/nav/main; one h1 per page; logical heading order.
- Sidebar mobile is a modal sheet with focus return; Escape closes.
- Status not conveyed by color alone. Charts have text summaries. Map has list alternative.
- Live analysis progress uses `role="status"`, `aria-live="polite"` and does not steal focus.
- Thai language attribute on `<html lang="th">`; Latin data can use `lang="en"` spans.
- Touch targets ≥ 44px on mobile.

## 9. Content & trust rules

- Every demo dataset is labelled **“ข้อมูลตัวอย่างสำหรับสาธิต”** at the surface where it appears.
- Never generate source names, quotes, URLs or fact-check verdicts. External research is linked
  via real, verifiable destinations, and fact-check articles come only from a configured provider.
- The scanner analyses the text and URLs the user provides. It does not fetch article bodies.
- If evidence lookup is enabled, only the claim text is sent to the provider; history, image files
  and metadata are never sent. The API key lives server-side only.
- User scans stay in `localStorage`; “ล้างข้อมูล” is always available in settings and history.
- Image checks describe file/metadata signals only and always include an “insufficient evidence”
  explanation when authenticity cannot be established.

## 10. File map

```
design-system/
  MASTER.md          ← this file
  tokens.css         ← CSS custom properties consumed by the app
src/components/ui/   ← shadcn-style primitives (Radix + cva)
src/components/      ← app components (shell, charts, scanner, map)
src/lib/             ← analysis engine, store, types, demo data
src/app/             ← App Router pages
```

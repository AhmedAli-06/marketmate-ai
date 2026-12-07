# MarketMate AI — Design System

### 4.1 Design principles
1. **Quiet by default, loud where it matters.** Neutral canvas, one vivid accent used sparingly for primary actions and key numbers.
2. **One thing per screen.** Each page has a single primary action.
3. **Numbers are the hero.** Big tabular numerals, small labels.
4. **Bento over lists.** Dashboard uses modular cards with generous radius.
5. **Fast and calm.** Motion is short, purposeful, and never blocks the user.
6. **Owner-friendly.** Plain words, big tap targets, no jargon.

### 4.2 Visual direction
Warm-paper minimal with a bold signal accent. Think clean editorial layout, soft depth, crisp type, tiny details (grain, hairlines, pill chips). No heavy gradients, no neon, no purple-blue "AI" look, no stock robot imagery.

### 4.3 Color tokens (light default, dark supported)

```css
:root {
  --paper:        #FAF8F4;   /* app background */
  --surface:      #FFFFFF;   /* cards */
  --surface-2:    #F3F0EA;   /* subtle fills, inputs */
  --ink:          #14130F;   /* primary text */
  --ink-2:        #5B5850;   /* secondary text */
  --ink-3:        #8F8B82;   /* tertiary / placeholder */
  --line:         #E7E3DA;   /* hairlines */
  --accent:       #FF5A1F;   /* signal orange: primary actions, highlights */
  --accent-ink:   #FFFFFF;
  --accent-soft:  #FFE9DF;   /* accent tint backgrounds */
  --good:         #138A5B;   --good-soft: #DFF5EA;
  --warn:         #B7791F;   --warn-soft: #FDF1D8;
  --bad:          #C93B3B;   --bad-soft:  #FBE3E3;
  --info:         #2F5BEA;   --info-soft: #E3EAFD;
  --radius-sm: 10px; --radius-md: 16px; --radius-lg: 24px; --radius-pill: 999px;
  --shadow-1: 0 1px 2px rgba(20,19,15,.04), 0 4px 16px rgba(20,19,15,.04);
  --shadow-2: 0 2px 4px rgba(20,19,15,.06), 0 12px 32px rgba(20,19,15,.08);
}
:root[data-theme="dark"] {
  --paper:#0F0E0B; --surface:#171612; --surface-2:#1F1D18;
  --ink:#F5F2EA; --ink-2:#B3AFA4; --ink-3:#7C786E; --line:#2A2822;
  --accent:#FF6A33; --accent-soft:#3A1E12;
  --good-soft:#12301F; --warn-soft:#33270F; --bad-soft:#341717; --info-soft:#16213F;
}
```
Rules: accent only for primary buttons, active nav, key metric highlight, links. Chart palette: accent, ink, `--info`, `--good`, `--ink-3`. Never more than 3 hues per chart.

### 4.4 Typography
- Display / headings: **Bricolage Grotesque** (600-700), tight tracking (`-0.02em`).
- Body / UI: **Inter** (400/500/600).
- Numbers and metrics: Inter with `font-variant-numeric: tabular-nums`, or **JetBrains Mono** for tiny labels/IDs.
- Indic scripts: **Noto Sans Devanagari**, **Noto Sans Kannada**, **Noto Naskh Arabic** (Urdu) as fallbacks in the font stack.

| Token | Size / line height | Use |
|---|---|---|
| display | 56/60 (mobile 36/40) | Score number, hero |
| h1 | 32/38 | Page titles |
| h2 | 22/28 | Card/section titles |
| h3 | 17/24 | Sub-headings |
| body | 15/24 | Default |
| small | 13/20 | Labels, helper text |
| micro | 11/16, uppercase, +0.06em | Eyebrow labels |

### 4.5 Layout and spacing
- 8px base scale: 4, 8, 12, 16, 24, 32, 48, 64.
- Max content width 1200px, page padding 24 (mobile 16).
- **Desktop:** left rail (72px collapsed icons, 240px expanded) + top bar with business name, theme toggle, avatar.
- **Mobile:** bottom tab bar (Home, Create, Campaigns, Insights, More) with a center floating **Create** button (accent). No hamburger for primary nav.
- **Dashboard bento grid** (12 col desktop, 1 col mobile, 16px gap):
  - Row 1: Growth Score (span 5, tall) | Today's One Move (span 7)
  - Row 2: Local Pulse timeline (span 12)
  - Row 3: KPI trio (span 4 each): Reach, CTR, Revenue with sparklines
  - Row 4: Active campaign (span 7) | Segments donut (span 5)

### 4.6 Core components (build in `client/src/components/ui/`)
`Button` (primary, secondary, ghost, danger; sizes sm/md/lg; loading state), `Card`, `Stat`, `Badge/Chip`, `Input`, `Textarea`, `Select`, `Segmented`, `Slider`, `Modal/Sheet` (bottom sheet on mobile), `Toast`, `Tabs`, `EmptyState`, `Skeleton`, `ScoreRing`, `Sparkline`, `Timeline`, `CopyButton`, `AIBadge` ("AI" pill with small spark icon, and "Fallback" variant).

Specs:
- **Buttons:** height 44 (md), radius pill for primary, 16px for secondary. Primary = accent fill; hover darken 6%, active scale 0.98.
- **Cards:** `--surface`, 1px `--line` border, radius 24, `--shadow-1`, padding 24 (mobile 16). Hover lift only on interactive cards.
- **Inputs:** `--surface-2` fill, no border until focus; focus ring 2px accent with 3px accent-soft halo; label above, helper below.
- **Stat:** micro eyebrow label, display-size tabular number, delta chip (good/bad), tiny sparkline.
- **ScoreRing:** 220px SVG ring, stroke 14px round caps, animated sweep on mount, number centered, 6 sub-score bars beneath with labels.
- **One Move card:** accent-soft background, big action title, one-line why, meta chips (⏱ 10 min · impact High), primary `Do it`, ghost `Swap`.
- **Chips:** pill, 28px height, soft tinted background with matching text.
- **Icons:** Lucide, 20px, stroke 1.75.

### 4.7 Motion
- Durations: 120ms (hover), 200ms (UI), 400-600ms (ring/charts on mount). Easing `cubic-bezier(.2,.7,.2,1)`.
- Page transition: fade + 8px rise. List items stagger 40ms (max 8 items).
- Numbers count up once on first view. Skeletons shimmer, never spinners for page loads.
- Respect `prefers-reduced-motion`: disable all non-essential animation.

### 4.8 Charts (Recharts)
- No gridlines except faint horizontal `--line`. No chart borders. Rounded bar ends (radius 6). Smooth lines with 2.5px stroke, dot only on hover.
- Tooltip: surface card, radius 12, shadow-2, tabular numbers.
- Always show one-line takeaway above the chart ("CTR peaked on Friday at 2.4%").

### 4.9 Page-level notes
- **Auth:** split screen. Left: product line + minimal animated Growth Score preview. Right: form. Mobile: form only with logo.
- **Content Studio:** left controls panel, right results as stacked cards with platform mock preview (Instagram-style card), copy and regenerate icons.
- **Planner:** stepper at top (5 dots), one step visible at a time, sticky bottom bar with Back / Next.
- **Poster Studio:** center canvas on dotted paper background, template switcher as thumbnails, export button fixed top-right.
- **Segments:** donut + horizontal bar by revenue share, persona cards with channel icon.
- **Analytics:** KPI strip, one main chart, then table. Date filter as segmented control.
- **Empty states:** simple line illustration (inline SVG, 1-color), one sentence, one primary button.

### 4.10 Tailwind config (extend, map to CSS vars)
```js
theme: { extend: {
  colors: {
    paper:'var(--paper)', surface:'var(--surface)', 'surface-2':'var(--surface-2)',
    ink:'var(--ink)', 'ink-2':'var(--ink-2)', 'ink-3':'var(--ink-3)', line:'var(--line)',
    accent:'var(--accent)', 'accent-soft':'var(--accent-soft)',
    good:'var(--good)', warn:'var(--warn)', bad:'var(--bad)', info:'var(--info)'
  },
  borderRadius:{ sm:'10px', md:'16px', lg:'24px' },
  fontFamily:{
    display:['"Bricolage Grotesque"','Inter','sans-serif'],
    sans:['Inter','"Noto Sans Devanagari"','"Noto Sans Kannada"','"Noto Naskh Arabic"','sans-serif'],
    mono:['"JetBrains Mono"','monospace']
  },
  boxShadow:{ s1:'var(--shadow-1)', s2:'var(--shadow-2)' }
}}
```
Add a faint noise texture on `body` (2-3% opacity SVG data-URI) for depth. Body background `--paper`, text `--ink`.

### 4.11 Accessibility and quality
- Contrast ≥ 4.5:1 for text (verify accent text on accent-soft).
- Min tap target 44x44. Visible focus ring everywhere. All icons-only buttons have `aria-label`.
- Never rely on color alone for status (add icon or text).
- Forms: inline validation, errors in plain words.
- Dark mode via `data-theme`, remembered in localStorage, defaults to system.

### 4.12 Design QA checklist (T19.3)
- [x] Only token colors used, no stray hex
- [x] Only Bricolage / Inter / mono fonts, scale respected
- [x] Every page has loading skeleton, empty state, error state
- [x] Mobile 375px has no horizontal scroll, bottom nav works
- [x] Dark mode checked on every page
- [x] Reduced motion respected
- [x] Each page has exactly one primary accent action
- [x] Charts follow Section 4.8
- [x] Exported posters look sharp and brand-colored

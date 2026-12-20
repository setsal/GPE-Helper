# Design System: GPE Helper

> Generated via `ui-ux-pro-max` for GPE-Helper (Coding Exam Analytics & Problem Bank).

## Design Dials
- **Variance:** 5/10 — Balanced / Modern
- **Motion:** 4/10 — Standard
- **Density:** 7/10 — Standard (Data-Dense Dashboard)

## Style
- **Name:** Data-Dense Dashboard
- **Mode Support:** Light supported | Dark supported
- **Keywords:** Multiple charts/widgets, data tables, KPI cards, minimal padding, grid layout, space-efficient, maximum data visibility
- **Accessibility:** `contrast-text-4.5`, `keyboard`, `visible-focus`, `reduced-motion`

## Colors (Light Mode Tokens)
| Role | Hex | CSS Variable |
|------|-----|--------------|
| Primary | `#1E40AF` | `--color-primary` |
| On Primary | `#FFFFFF` | `--color-on-primary` |
| Secondary | `#3B82F6` | `--color-secondary` |
| On Secondary | `#000000` | `--color-on-secondary` |
| Accent/CTA | `#D97706` | `--color-accent` |
| On Accent/CTA | `#000000` | `--color-on-accent` |
| Background | `#F8FAFC` | `--color-background` |
| Foreground | `#1E3A8A` | `--color-foreground` |
| Card | `#FFFFFF` | `--color-card` |
| Card Foreground | `#1E3A8A` | `--color-card-foreground` |
| Muted | `#E9EEF6` | `--color-muted` |
| Muted Foreground | `#475569` | `--color-muted-foreground` |
| Border | `#DBEAFE` | `--color-border` |
| Destructive | `#DC2626` | `--color-destructive` |
| On Destructive | `#FFFFFF` | `--color-on-destructive` |
| Ring | `#1E40AF` | `--color-ring` |

*Notes: Blue data + amber highlights (Accent adjusted from `#F59E0B` to `#D97706` for 4.5:1+ contrast).*

## Typography
- **Heading / Monospace (PIDs, AC%, Code):** `Fira Code`
- **Body / UI:** `Fira Sans`, `Noto Sans TC`, sans-serif
- **Google Fonts:**
  `https://fonts.googleapis.com/css2?family=Fira+Code:wght@400;500;600;700&family=Fira+Sans:wght@300;400;500;600;700&display=swap`
- **Tabular Numbers:** Apply `font-variant-numeric: tabular-nums` on all problem IDs, AC rates, submission counts, and dates.

## Key Effects & Motion
- Hover tooltips, row highlighting on hover, smooth filter transitions (150-300ms).
- Respect `prefers-reduced-motion: reduce` (disable non-essential transitions/animations).
- Do not use bouncy overshoot easing on dense data tables.

## Avoid (Anti-patterns)
- Ornate / decorative-heavy design
- Tables without filtering or horizontal scroll (`overflow-x-auto`) on mobile
- Emojis as UI icons (use Lucide SVG icons instead)
- Non-semantic clickable `<span>` or `<div>` without keyboard focus

## Pre-Delivery Checklist
- [ ] No emojis as UI icons (use Lucide SVG)
- [ ] `cursor-pointer` on all clickable elements
- [ ] Hover states with smooth transitions (150-300ms)
- [ ] Light & Dark mode: text contrast 4.5:1 minimum
- [ ] Focus states visible for keyboard nav (`focus-visible:ring-2`)
- [ ] `prefers-reduced-motion` respected
- [ ] Responsive: 375px, 768px, 1024px, 1440px

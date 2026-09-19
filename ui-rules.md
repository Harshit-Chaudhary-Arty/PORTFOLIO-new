# UI Rules

Design system for this portfolio. Black / near-black with quiet chrome so the work stays primary.

**Not** a Florian Kiem clone — no bio blurb in the rail, no vertical project-name list, no white Contact pill.

**Option C nav (current):**
- Top: Studio (home) · About · Contact — site navigation only
- Left: narrow filter rail — categories with projects only
- Mobile: same filters as a horizontal strip under the top bar

All tokens live in `src/app/globals.css` via Tailwind v4 `@theme`.

## Typography

| Token | Value | Usage |
|-------|-------|-------|
| `font-sans` | Inter (400, 500) | All text |
| `text-xs` | 12px | Client / year meta, mobile filters |
| `text-sm` | 14px | Top nav, rail filters, titles |
| `text-[10px]` | 10px | Fine meta |

- Headings: `font-normal tracking-tight`
- Inactive: `text-subtle`
- Active: `text-foreground`

## Colors

| Token | Value | Usage |
|-------|-------|-------|
| `background` | `#050505` | Page |
| `foreground` | `#F4F4F4` | Primary text |
| `muted` | ~45% white | Secondary |
| `subtle` | ~28% white | Inactive nav / filters |
| `border` | ~8% white | Rail divider only |
| `surface` | `#141414` | Loading placeholders |

## Layout

| Element | Rule |
|---------|------|
| Structure | TopBar → (CategoryRail + work) |
| Rail width | `144px` → `160px` — filters only, no bio |
| Rail surface | Subtle black glass gradient + backdrop blur |
| Top bar | Studio left · About / Contact right — same glass chrome as rail |
| Work padding | `px-5 md:px-8 lg:px-10` |
| Row spacing (logos-style) | `gap-10` → `gap-14` |

## Work images (shared)

**All category work tiles use the same corner radius — keep this consistent.**

| Token | Value | Usage |
|-------|-------|-------|
| Image radius | `rounded-xl` (12px) | Logos mosaics, Visuals gallery tiles, skeleton placeholders |

- Do **not** use `rounded-2xl` / `rounded-lg` on primary work images
- Overflow clip on the same element as the radius (`overflow-hidden rounded-xl`)
- Full bleed on black — no white letterboxing
- Image hover: light scale (~1.03), same easing as motion tokens

## Logos / row categories

- One row per project
- Quiet client (left) + project title · year (right) above mosaic
- Natural aspect-ratio horizontal strip
- Max 6 visible; `+N` on last if more

## Visuals

- Continuous multi-column masonry, not project rows
- Default **4 columns** (toggle 3 / 4 / 5 in the gallery chrome)
- Same `rounded-xl` tiles as logos
- Caption bottom-left + year bottom-right on a light gradient scrim
- Lazy-load below the fold; first few tiles load eagerly
- Simple CSS fade-up stagger on mount (no GSAP / ScrollTrigger — avoids stuck blank tiles)
- One project = one tile (cover + title as caption)
- Tiles are not links — no project detail page on click
- **Admin:** `/admin/visuals` (Edit visuals) — bulk upload + caption grid, separate from `/admin` project editor

## Motion

| Token | Value |
|-------|-------|
| Duration default | `250ms` |
| Easing | `cubic-bezier(0.25, 0.1, 0.25, 1)` |

- Category switch: opacity fade
- Image hover: light scale (~1.03)
- Logos + Visuals tiles: GSAP opacity/y reveal on scroll
- Respect `prefers-reduced-motion`

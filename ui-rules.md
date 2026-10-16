# UI Rules

Design system for this portfolio. Black / near-black with quiet chrome so the work stays primary.

**Not** a Florian Kiem clone — no bio blurb in the rail, no vertical project-name list, no white Contact pill.

**Nav:**
- Row 1 is the same on every page: Design · Tech · Personal · About · Contact · theme, even gaps, 13px
- Row 2 is the section’s own list, same size and gap, left-aligned. It does not share columns with row 1
- No rail, pills, or divider

All tokens live in `src/app/globals.css` via Tailwind v4 `@theme`.

## Typography

| Token | Value | Usage |
|-------|-------|-------|
| `font-sans` | Inter (400, 500) | All text |
| `text-xs` | 12px, regular | Caption, client, year |
| `text-sm` | 13px, regular | Nav, category, body |
| `text-name` | 14px, medium | Name only |
| `text-title` | 30px, regular | Page title only (About, Contact, a project) |

- `font-medium` is the name only
- Inactive nav and body: `text-muted`
- Current nav item and page titles: `text-foreground`
- Text links: `text-foreground`

## Colors

Same layout in both modes. `data-theme` on `html` swaps the field and the ink. The current item is full-contrast type, the same ink as a page title.

| Token | Light | Dark | Usage |
|-------|-------|------|-------|
| `background` | `#f6f6f6` | `#0a0a0a` | Page |
| `foreground` | `#111111` | `#f4f4f4` | Primary text, current item, links, page titles |
| `muted` | `rgba(0,0,0,0.45)` | `rgba(244,244,244,0.45)` | Inactive nav, body, captions |
| `subtle` | `rgba(0,0,0,0.28)` | `rgba(244,244,244,0.28)` | Quiet meta |
| `border` | `rgba(0,0,0,0.08)` | `rgba(244,244,244,0.08)` | Hairlines |
| `surface` | `#e8e8e8` | `#161616` | Loading placeholders |

## Layout

| Element | Rule |
|---------|------|
| Structure | TopBar (two text rows) → work |
| Top bar | Same flat background as the page — type only |
| Work padding | `px-5 md:px-8 lg:px-10` |
| Row spacing (logos-style) | `gap-10` → `gap-14` |

## Work images (shared)

**All category work tiles use the same corner radius — keep this consistent.**

| Token | Value | Usage |
|-------|-------|-------|
| Image radius | `rounded-[2px]` | Logos mosaics, Visuals gallery tiles, project images, skeleton placeholders |

- Overflow clip on the same element as the radius (`overflow-hidden rounded-[2px]`)
- Full bleed — no letterboxing
- Image hover: scale 1.02. No shadow, no border on hover |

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

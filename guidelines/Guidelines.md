# Afterhours Stage — ReStub Design System

## Concept
Light-first commerce canvas paired with high-contrast obsidian stage surfaces, inspired by live nightlife ticketing and transparent NGN escrow commerce. Browsing and forms stay fast and legible on warm-light surfaces while hero banners, event poster headers, ticket stubs, and order summaries anchor the experience in dark stage ink.

## Palette
### Light Commerce Canvas
- Canvas: `#F5F5F2` (`bg-canvas`)
- Card surface: `#FFFFFF` (`bg-card`)
- Subtle inset: `#ECECE8` (`bg-subtle`)
- Structural border: `#E2E2DD` (`border-border`)
- Interactive / input border: `#C8C8C0` (`border-border-strong`)
- Primary ink: `#0B0C10` (`text-ink`)
- Secondary ink: `#4B4F5C` (`text-ink-secondary`)
- Muted ink: `#666B7A` (`text-ink-muted`)

### Obsidian Stage Surfaces
- Stage background: `#0B0C10` (`bg-stage`)
- Stage elevated card: `#141720` (`bg-stage-elevated`)
- Stage hairline border: `#262B3A` (`border-stage-border`)
- Stage primary ink: `#F8F8FA` (`text-stage-ink`)
- Stage muted ink: `#A1A7B8` (`text-stage-muted`)

### Electric Nightlife Accents
- Acid Lime (`#C8FF2E`, hover `#D6FF61`): Primary CTAs on obsidian stage surfaces, live/low-stock highlights, ticket-stub accents. Always pair with `#0B0C10` ink.
- Electric Violet (`#6D28D9`, hover `#5B21B6`, soft tint `#F3EEFF`): Focus rings, active navigation/selection states on light surfaces, ambient stage lighting.

### Semantic Status Colors
- Verified / Paid / Escrow: Emerald `#047857` / `#ECFDF5` / `#A7F3D0` (dark: `#34D399`)
- Pending / Low Stock / Hold: Amber `#B45309` / `#FFFBEB` / `#FDE68A` (dark: `#FBBF24`)
- Error / Dispute / Sold Out: Crimson `#B91C1C` / `#FEF2F2` / `#FECACA` (dark: `#F87171`)

## Typography
- Display / Headings (`font-display`): `Space Grotesk` (500–700, tight tracking)
- Body / UI (`font-sans`): `Plus Jakarta Sans` (400–700)
- Data / Prices / Dates / Codes (`font-mono-data`): `JetBrains Mono` with `tabular-nums`

## Signature & Accessibility
- Tactile ticket-stub geometry: dashed horizontal dividers, perforated stub notches, and obsidian order summary cards.
- Deterministic procedural poster art (`EventPosterArt`) for listings and events without cover photography.
- Accessible native semantics: `<dialog>` with `showModal()`, `<search>`, `<label htmlFor>`, `aria-current="page"`, `aria-invalid`, `role="alert"`, `>= 44px` touch targets, and WCAG AA contrast across all light and dark surfaces.

---
name: CyberAudit Hub
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#45464d'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#76777d'
  outline-variant: '#c6c6cd'
  surface-tint: '#565e74'
  primary: '#000000'
  on-primary: '#ffffff'
  primary-container: '#131b2e'
  on-primary-container: '#7c839b'
  inverse-primary: '#bec6e0'
  secondary: '#4b41e1'
  on-secondary: '#ffffff'
  secondary-container: '#645efb'
  on-secondary-container: '#fffbff'
  tertiary: '#000000'
  on-tertiary: '#ffffff'
  tertiary-container: '#002114'
  on-tertiary-container: '#069669'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dae2fd'
  primary-fixed-dim: '#bec6e0'
  on-primary-fixed: '#131b2e'
  on-primary-fixed-variant: '#3f465c'
  secondary-fixed: '#e2dfff'
  secondary-fixed-dim: '#c3c0ff'
  on-secondary-fixed: '#0f0069'
  on-secondary-fixed-variant: '#3323cc'
  tertiary-fixed: '#85f8c4'
  tertiary-fixed-dim: '#68dba9'
  on-tertiary-fixed: '#002114'
  on-tertiary-fixed-variant: '#005137'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
typography:
  display:
    fontFamily: Plus Jakarta Sans
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
    letterSpacing: -0.015em
  headline-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
    letterSpacing: -0.01em
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '600'
    lineHeight: 20px
  body-lg:
    fontFamily: Inter
    fontSize: 15px
    fontWeight: '400'
    lineHeight: 22px
  body-md:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  body-sm:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
  label-lg:
    fontFamily: Inter
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 16px
  label-md:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.04em
  label-sm:
    fontFamily: Inter
    fontSize: 10px
    fontWeight: '700'
    lineHeight: 12px
    letterSpacing: 0.06em
  metric-stat:
    fontFamily: Plus Jakarta Sans
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 32px
    letterSpacing: -0.02em
  code-mono:
    fontFamily: JetBrains Mono
    fontSize: 12px
    fontWeight: '400'
    lineHeight: 16px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-lg: 1.5rem
  margin: 1rem
  margin-md: 1.5rem
  margin-lg: 2rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
---

## Brand & Style

This design system delivers an authoritative, high-density operational cockpit for enterprise cybersecurity governance, risk management, and regulatory compliance (GRC). Designed specifically for Third-Party Risk Management (TPRM) officers, CISOs, and enterprise risk assessors, the visual interface merges the surgical precision of institutional financial systems with the high-stakes clarity of cybersecurity telemetry.

The visual style is **Corporate / Modern High-Density**, utilizing strict structural hierarchies, sharp data partitioning, and deliberate color restraint. The aesthetic builds confidence through absolute order: deep nocturnal navigation sidebars anchor the operational field, juxtaposed against clinical light-slate work surfaces that maximize contrast, legibility, and audit trail comprehension. Data density takes precedence over decorative ornamentation; white space is calibrated for rapid scanning of tabular vendor matrices, security posture scores, compliance framework mappings (SOC2, ISO 27001, NIST CSF), and remediation timelines.

## Colors

The palette balances authoritative structure with precise, high-visibility semantic status signals. 

- **Primary Structure:** The core anchor is `#0A192F` to `#0F172A` (Deep Midnight / Slate Navy), applied strictly to structural navigation rails, top headers, and high-level enterprise shell frames.
- **Canvas & Worksurfaces:** The primary application canvas is `#F8FAFC`, accented by card and container layers in `#FFFFFF` and resting structural backgrounds in `#F1F5F9`. Structural dividing rules use a consistent `#E2E8F0`.
- **Primary Interactive & Accent:** `#4F46E5` (Indigo) denotes interactive controls, selected table states, current workflows, and active audit progress indicators.
- **Semantic Risk Hierarchy:**
  - **Critical / High Risk:** `#DC2626` (Crimson) on `#FEF2F2` tint containers.
  - **Medium Risk / Warning:** `#D97706` (Amber) on `#FFFBEB` tint containers.
  - **Low Risk / Compliant:** `#059669` (Emerald) on `#ECFDF5` tint containers.
  - **Neutral / Informational:** `#64748B` (Muted Slate) on `#F8FAFC` tint containers.
- **Maturity Scale (Levels 1–6):**
  - Level 1 (Initial / Non-Compliant): `#EF4444`
  - Level 2 (Developing): `#F97316`
  - Level 3 (Defined): `#F59E0B`
  - Level 4 (Managed): `#EAB308`
  - Level 5 (Measurable): `#10B981`
  - Level 6 (Optimized): `#059669`

Semantic status colors must never be used purely as aesthetic accents; they are reserved exclusively for risk states, posture calculations, remediation statuses, and severity metrics.

## Typography

The typography system pairs **Plus Jakarta Sans** for structural headers and quantitative score callouts with **Inter** for dense transactional tables, data grids, audit logs, and complex form structures. 

- **Headers & Metrics:** Plus Jakarta Sans provides clean geometry, high-end finishing, and crisp authority without distracting whimsy. All high-level posture numbers and dashboard KPI scores utilize `metric-stat`.
- **Body & Data:** Inter provides neutral clarity at small scales (11px to 13px), ideal for multi-column vendor risk assessment questionnaires, CVE identifiers, and control clause verification text.
- **Monospace Integration:** JetBrains Mono is designated for IP addresses, CIDR blocks, SHA-256 hashes, API endpoint paths, and framework clause IDs (e.g., `AC-2(1)`).
- **Tabular Numerics:** All data tables, telemetry charts, and numeric risk columns must strictly enable `font-variant-numeric: tabular-nums` to guarantee vertical baseline alignment across dynamic updates.

## Layout & Spacing

The layout philosophy follows a high-density, 12-column responsive fluid grid anchored by a fixed left navigation sidebar. 

- **Global Shell:** A fixed 256px midnight-navy rail (`#0A192F`) on desktop, collapsible into a 64px icon-only rail for data-intensive views. The main viewport expands fluidly up to a safe 1920px container max-width.
- **Responsive Adaptations:**
  - **Desktop (≥ 1280px):** 12 columns, `gutter-lg` (1.5rem), `margin-lg` (2rem). Complex multi-column data views (e.g., split-pane vendor inventory and real-time audit checklist).
  - **Tablet (768px – 1279px):** 8 columns, `gutter` (1rem), `margin-md` (1.5rem). The left navigation sidebar collapses to an icon drawer; split-pane inspector panels stack sequentially.
  - **Mobile (< 768px):** 4 columns, `gutter` (0.75rem), `margin` (1rem). Navigation converts to an off-canvas drawer. Data tables transition to responsive summary cards with bottom action sheets for row details.
- **Component Rhythm:** Spacing between internal card elements, form groups, and list items defaults to tight intervals (`space-sm` to `space-md`) to ensure critical compliance telemetry remains above the fold.

## Elevation & Depth

This design system avoids heavy shadows, blur glares, and float illusions in favor of **low-contrast outlines, subtle hairline borders, and structural tonal layering**. Depth indicates functional priority, not spatial realism.

- **Base Layer (Level 0):** The app canvas rests at `#F8FAFC`. Structural panels, utility headers, and table backdrops rest here.
- **Surface Layer (Level 1):** Main data cards, table bodies, and interactive sections use `#FFFFFF` bounded by a 1px solid border of `#E2E8F0`. Shadows are strictly restricted to an imperceptible ambient cast: `0 1px 2px 0 rgba(15, 23, 42, 0.05)`.
- **Raised Interactive Layer (Level 2):** Flyout drawers, slide-over detail panels, dropdown menus, and popovers use `#FFFFFF` with a 1px solid border of `#CBD5E1` and an elevation shadow of `0 4px 12px -1px rgba(15, 23, 42, 0.08), 0 2px 4px -2px rgba(15, 23, 42, 0.04)`.
- **Modal / Alert Dialog (Level 3):** Modal dialogs (e.g., signing off an audit, accepting high risk exceptions) use `#FFFFFF` on an `#0F172A` backdrop at 45% opacity, framed with a defined border (`#94A3B8`) and a direct drop shadow: `0 20px 25px -5px rgba(15, 23, 42, 0.15), 0 8px 10px -6px rgba(15, 23, 42, 0.1)`.
- **Dark Navigation Rail:** The primary navigation panel uses `#0A192F` without blur or gradient, framed by a 1px right border in `#1E293B` to establish crisp demarcation.

## Shapes

The design system enforces a **Soft (Level 1)** geometric language. Rounding is intentionally restrained to maintain an institutional, calibrated fin-tech aesthetic. 

- **Base Controls:** Buttons, text input fields, search boxes, and dropdown triggers utilize a crisp `0.25rem` (4px) corner radius.
- **Cards & Containers:** Analytical cards, data tables, and metrics tiles use `0.375rem` (6px) or `rounded-lg` (`0.5rem` / 8px).
- **Badges & Micro-Pills:** Status badges and maturity grade tags utilize `0.25rem` (4px) roundedness to preserve rectangular alignment in tabular data, avoiding circular organic capsules.
- **Avatars & Icons:** Entity identity markers (vendor logos, auditor avatars) use standard rounded squares (`0.375rem`), reserving true full circles strictly for quantitative radial progress meters and radio selections.

## Components

### Buttons & Interactive Controls
- **Primary:** `#0F172A` background, `#FFFFFF` text, 1px border `#0F172A`. On hover, transitions to `#1E293B`. For primary actions within risk workflows (e.g., "Submit Audit"), Indigo `#4F46E5` is employed.
- **Secondary:** `#FFFFFF` background, `#0F172A` text, 1px border `#E2E8F0`. Hover state triggers `#F8FAFC` and border `#CBD5E1`.
- **Destructive:** `#DC2626` background, `#FFFFFF` text. Used exclusively for revoking certifications, rejecting vendor approvals, or terminating audit cycles.
- **Dimensions:** Strict 32px height for compact/data-table action buttons; 36px standard height for forms and page actions. Typography is `label-lg`.

### Status Badges & Risk Chips
- Crisp, condensed indicators displaying risk severity, assessment phase, or compliance state.
- **Structure:** 1px solid stroke with a 10% opacity tinted fill and high-contrast text.
  - *Critical:* Background `#FEF2F2`, Border `#FCA5A5`, Text `#B91C1C`.
  - *Medium:* Background `#FFFBEB`, Border `#FCD34D`, Text `#B45309`.
  - *Low:* Background `#ECFDF5`, Border `#6EE7B7`, Text `#047857`.
  - *Informational:* Background `#EEF2FF`, Border `#A5B4FC`, Text `#4338CA`.
- Text is set in `label-sm` (uppercase, bold, tracking +0.06em).

### Audit Score & Maturity Metrics
- **Maturity Level Indicators:** Linear 6-step progress bars and tiered badges (L1–L6) rendering the exact maturity gradient step with an accompanying numerical tag.
- **Composite Score Dial / Metric Box:** Displays aggregate risk scores (0–100) using `metric-stat` font. Paired with a delta tag (+/- score compared to previous audit period).

### Input Fields & Search Inputs
- **Base Style:** 36px height, `#FFFFFF` surface, 1px solid border `#CBD5E1`, text in `body-md` (`#0F172A`). Placeholder text in `#94A3B8`.
- **Focus State:** 1px solid border `#4F46E5` accompanied by an indigo outer glow ring (`box-shadow: 0 0 0 2px rgba(79, 70, 229, 0.15)`).
- **Table Search:** Compact 30px variant embedded directly in table toolbars with an integrated 14px minimalist stroke search icon.

### Data Tables & Grid Lists
- **Header:** Sticky `#F8FAFC` background, 32px height, 1px bottom border `#E2E8F0`. Typography uses `label-md` with slate color `#64748B`.
- **Rows:** Alternating row highlights avoided; clean 1px border `#F1F5F9` between rows. Default row height: 40px (compact mode) or 48px (standard mode).
- **Hover State:** Row background transitions instantly to `#F8FAFC`. Selected state applies a 2px left border accent in `#4F46E5` and `#EEF2FF` fill.

### Cards & Analytical Widgets
- Pure `#FFFFFF` background, encased in 1px `#E2E8F0` border. Headers feature a crisp bottom hairline divider `#F1F5F9` separating card title (`headline-sm`) and contextual actions from the metrics body.

### Selection Controls (Checkboxes & Radios)
- Checkboxes: 16px × 16px, 2px border radius, `#CBD5E1` border on `#FFFFFF`. Checked state fills `#4F46E5` with a crisp white tick mark.
- Indeterminate state shows a centered minus stroke in `#4F46E5`.
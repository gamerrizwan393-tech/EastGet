---
name: "Creator Tools Pro"
description: "Futuristic 3D glassmorphic and neumorphic design system for Creator Tools Pro, supporting both deep-space dark mode and crisp electric light mode."
---

## Overview

Creator Tools Pro is a next-generation media utility and creator workspace that blends **futuristic 3D UI**, **frosted glassmorphism**, and **tactile neumorphic depth**. Every surface feels like a precision-engineered studio instrument: floating 3D icons and hero illustrations sit over translucent, neon-rimmed cards with soft realistic shadows.

- **Brand Personality:** High-velocity, studio-grade, luminous, and trustworthy.
- **Target Audience:** Video creators, social media editors, and power users who download, convert, and polish media daily, plus platform administrators managing the ecosystem.
- **Dual Polarity:** Every screen supports seamless switching between **Deep-Space Dark Mode** (`#080B1A` canvas, `#151A35` glass cards, `#00BFFF` electric cyan) and **Electric Light Mode** (`#F5F7FF` canvas, `#FFFFFF` frosted cards, `#2563EB` cobalt primary).

## Colors

The palette adopts the **Pastel Dream** spectrum from the reference—pairing **Sky Cyan** (`#6FDDFC`), **Periwinkle Blue** (`#7C89FA`), **Soft Lavender** (`#B584E8`), **Orchid Pink** (`#EE9EFF`), and **Pastel Pink** (`#FFBFF7`) with deep-space dark surfaces (`#080B1A`, `#151A35`) and soft lavender-tinted light surfaces (`#FAF7FF`, `#FFFFFF`).

```yaml
colors:
  accent: "#FFBFF7"
  on-accent: "#3B0033"
  success: "#00E5A0"
  on-success: "#002114"
  error: "#FF5449"
  on-error: "#410002"
  warning: "#F59E0B"
  on-warning: "#1E1400"
  light:
    surface: "#FAF7FF"
    surface-card: "#FFFFFF"
    surface-elevated: "#F3EDFF"
    on-surface: "#172033"
    on-surface-muted: "#5B5E65"
    primary: "#5B67E8"
    on-primary: "#FFFFFF"
    primary-container: "#E5EAFF"
    on-primary-container: "#141D59"
    secondary: "#9A5FD9"
    on-secondary: "#111111"
    secondary-container: "#F6E5FF"
    on-secondary-container: "#2E0B4F"
    outline: "#D5CCE8"
    outline-variant: "#EAE3F7"
  dark:
    surface: "#080B1A"
    surface-card: "#151A35"
    surface-elevated: "#1E2448"
    on-surface: "#FFFFFF"
    on-surface-muted: "#B8B6D1"
    primary: "#6FDDFC"
    on-primary: "#001E2C"
    primary-container: "#1E2A5E"
    on-primary-container: "#D6F6FF"
    secondary: "#B584E8"
    on-secondary: "#1B0036"
    secondary-container: "#361C5E"
    on-secondary-container: "#F3E5FF"
    outline: "#342E54"
    outline-variant: "#221E3B"
```

## Typography

**Space Grotesk** drives all display and section headings with geometric, futuristic precision. **Ubuntu** provides warm, highly legible body copy and UI labels across dense tables and tool settings. **Space Mono** is reserved for URLs, file sizes, bitrates, timestamps, and admin logs.

```yaml
typography:
  display-lg:
    fontFamily: "Space Grotesk"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 56px
    letterSpacing: -1px
  display-lg-mobile:
    fontFamily: "Space Grotesk"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg:
    fontFamily: "Space Grotesk"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 40px
    letterSpacing: -0.5px
  headline-md:
    fontFamily: "Space Grotesk"
    fontSize: 24px
    fontWeight: 600
    lineHeight: 32px
    letterSpacing: -0.25px
  title-lg:
    fontFamily: "Space Grotesk"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Ubuntu"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Ubuntu"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Ubuntu"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Ubuntu"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Space Mono"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop layouts use a **12-column fluid grid** inside a `1280px` max-width container (or full-width collapsible sidebar shell for User Dashboard and Super Admin), with `24px` page margins and `24px` grid gutters. Mobile layouts (`390px`) collapse to a single column with `16px` page margins and a fixed bottom navigation bar (`Home`, `Tools`, `History`, `Profile`).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Depth is achieved through layered **Glassmorphism** (`backdrop-blur-xl`, translucent `surface-card` fills, and `1px` luminous top/left borders) combined with **Soft Realistic 3D Shadows** and subtle **Neon Glow Borders** on active inputs, primary CTAs, and hovered 3D tool cards.

## Shapes

Generous rounded corners soften the futuristic geometry: `16px` (`lg`) for standard cards, `24px` (`xl`) for hero containers and modals, `12px` (`md`) for inputs and buttons, and `9999px` (`full`) for pills, avatars, and toggles.

```yaml
rounded:
  sm: 6px
  DEFAULT: 12px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel crisp and weightless. Hovering a 3D card lifts it slightly (`-translate-y-1`) and intensifies its cyan/violet border glow; theme switches and tab transitions settle smoothly without layout shifts.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-enter:
    duration: 280ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone:** Confident, clear, and creator-friendly. Use action-oriented verb phrases (`Download Video`, `Convert to MP3`, `Paste Link`, `Clear History`) instead of generic labels (`Submit`, `OK`).
- **Authorized Downloads:** Clearly indicate authorized-use compliance on downloader interfaces without cluttering the primary input.
- **Advertisements:** Every ad slot is cleanly framed and explicitly labeled `Advertisement` (`720x300` top banner, mid-page, sidebar, footer, and mobile responsive slots).
- **Numbers:** File sizes, durations, bitrates, and admin metrics use `tabular-nums` and `Space Mono` where appropriate.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`

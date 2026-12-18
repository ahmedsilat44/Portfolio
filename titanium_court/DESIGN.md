# Design System Specification: Technical Precision & Athletic Motion

## 1. Overview & Creative North Star
The Creative North Star for this design system is **"The Kinetic Architect."** 

This system moves beyond the static, rigid nature of standard engineering dashboards. It blends the structural integrity of high-end titanium manufacturing with the fluid, explosive energy of professional basketball. By combining the precision of **Space Grotesk** with a deep, obsidian-toned palette and vibrant "Electric Cyan" and "Competition Orange" accents, we create an experience that feels both authoritative and dynamic. 

We break the "template" look by using intentional asymmetry, overlapping containers that mimic the layering of blueprints, and a "No-Line" philosophy that relies on tonal depth rather than crude borders.

---

## 2. Colors & Atmospheric Depth
Our palette is rooted in a deep-space aesthetic, using the colors derived from the brand profile to create a sophisticated, high-tech environment.

### The Palette
*   **Primary (Electric Cyan):** `#A5E7FF` / `#47D6FF` — Used for high-level data points and active states.
*   **Secondary (Competition Orange):** `#FFB599` / `#CB4A00` — Used sparingly for "clutch" moments: critical alerts, high-impact CTAs, or performance peaks.
*   **Surface (Obsidian):** `#131313` — The base of the stadium.
*   **Neutrals:** `#CAD7E0` (Text/Iconography) and `#3C424C` (Structural Layering).

### The "No-Line" Rule
Standard 1px borders are strictly prohibited for sectioning. Boundaries must be defined through **Background Color Shifts**. To separate a sidebar from a main feed, transition from `surface` to `surface-container-low`. Use the `spacing-12` (3rem) gap to create "air" between functional zones.

### Surface Hierarchy & Nesting
Treat the UI as a series of physical layers.
1.  **Base Layer:** `surface` (#131313)
2.  **Section Layer:** `surface-container-low` (#1B1C1C)
3.  **Component Layer (Cards):** `surface-container-highest` (#353535)
4.  **Interactive Layer:** `surface-bright` (#393939)

### The "Glass & Gradient" Rule
For floating modals or high-end overlays, utilize a **Glassmorphism** effect:
*   **Background:** `surface-container` at 60% opacity.
*   **Backdrop Blur:** 20px.
*   **Signature Gradient:** For primary buttons, use a linear gradient from `primary` (#A5E7FF) to `primary-container` (#00D2FF) at a 135-degree angle to simulate the sheen of polished titanium.

---

## 3. Typography: Architectural Precision
We utilize a dual-font strategy to balance technical accuracy with readability.

*   **Display & Headline (Space Grotesk):** This is our "Precision" font. Its tabular figures and monospaced qualities evoke blueprints and engineering specs. Use `display-lg` (3.5rem) for hero statements with a `-0.04em` letter spacing to feel tight and custom.
*   **Title & Body (Inter):** Chosen for its neutrality and high legibility in dense data environments.
*   **Label (Space Grotesk):** Used for micro-copy and data labels. All labels should be uppercase with `0.1em` letter spacing to evoke "Engraved" technical markings.

---

## 4. Elevation & Depth: The Kinetic Layering
Depth is achieved through tonal stacking and ambient light, never through harsh shadows.

### The Layering Principle
Instead of a shadow, place a `surface-container-lowest` card on top of a `surface-container-high` section. This creates a "recessed" or "pressed" look, suggesting parts being fitted together in an assembly.

### Ambient Shadows
For floating elements (Tooltips/Popovers), use an extra-diffused "Atmospheric Shadow":
*   **Offset:** Y: 24px.
*   **Blur:** 48px.
*   **Color:** `on-background` at 4% opacity. This mimics natural light reflecting off a dark metallic surface.

### The "Court-Line" Motif
While we avoid standard borders, we utilize "Court-Lines" as design motifs. These are ultra-thin (1px), `outline-variant` lines at 20% opacity that do not fully enclose containers. They should exist as "L-shapes" in corners or single vertical strokes to guide the eye, inspired by the markings on a basketball court.

---

## 5. Components

### Buttons: The "Engineered" Pivot
*   **Primary:** Gradient fill (`primary` to `primary-container`), `Space Grotesk` Medium, `radius-sm` (0.125rem) for a sharp, machined look.
*   **Secondary (The Basketball Texture):** For high-impact highlights, use the `secondary` color with a subtle SVG pattern overlay that mimics the pebbled texture of a basketball. Use this for "Launch" or "Finalize" actions.
*   **Tertiary:** No background. `primary` text. On hover, a `surface-container-high` subtle fill appears.

### Cards: The "Assembly" Module
Cards must never have borders. Use `surface-container-highest`. Incorporate a "Court-Line" accent—a 2px vertical stripe of `primary` or `secondary`—only on the left edge to indicate status or category.

### Inputs: The "Data Entry" Port
*   **Default:** `surface-container-lowest` background. No border, only a bottom stroke of `outline-variant` at 20%.
*   **Focus:** The bottom stroke animates to 100% `primary` width.

### Custom Component: The "Shot-Clock" Timer
For time-sensitive engineering tasks or refreshes, use a specialized `display-sm` countdown using `secondary` (Orange) text, utilizing a "Pebbled" background texture for the container.

---

## 6. Do’s and Don'ts

### Do:
*   **Use Asymmetry:** Offset your headlines. If a grid is 12 columns, let a hero image take 7 and text take 4, leaving a 1-column "dead zone" for breathing room.
*   **Embrace the Dark:** Allow large areas of `surface` to exist. It heightens the premium feel.
*   **Use the Orange Sparingly:** Like a game-winning shot, the `secondary` orange should only appear in <5% of the UI to maintain its impact.

### Don’t:
*   **Don't use `radius-full`:** Except for small status dots. High-end engineering is about precision angles; stick to `radius-sm` or `radius-none`.
*   **Don't use pure white text:** Use `on-surface` (#E4E2E1) or the brand's muted blue (#CAD7E0) to reduce eye strain against the dark background.
*   **Don't use Divider Lines:** If you feel the need to separate content, increase the `vertical-space` or change the background tone by one tier.

## 7. Basketball experience

The About page has an optional, user-triggered game-day state. Warm orange (`#ffc18e`) replaces cyan as the primary accent, alongside warm ink (`#171110`), deep brown (`#251a18`), cream text (`#fff1e3`) and muted warm text (`#e1c8b7`). The original professional portrait gives way to Ahmed's supplied action photograph, backed by his night-court and No. 44 jersey photographs. A fast orange basketball with a cyan energy trail sweeps a diagonal split across the entire viewport over 620 ms. Both versions of the page are visible along the moving edge where View Transitions are supported. A diagonal curtain provides the same directional effect in other browsers. Click or tap to keep the state active, and Escape to return to the professional view.

The site favicon uses an orange basketball against a dark tile with cyan motion marks. Mouse users see a cyan arrow with a small basketball and a basketball pointer over interactive controls. Native text and forced-color cursors retain their normal behavior.

The Play page inherits the warm court palette. Its original canvas illustration represents a side-view gym with a ball, hoop, backboard and court markings. A visible charge control, angle control, score and status give the visitor immediate feedback. A made shot earns a brief celebratory burst. Reduced motion removes decorative trails, bursts and page-transition movement.

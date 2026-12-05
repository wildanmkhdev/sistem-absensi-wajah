# PresenSI Design System Specification (`DESIGN.md`)

> **Aesthetic Direction:** Modular Editorial Bento Grid (Swiss Editorial Light + Obsidian Cyan Dark)
> **Visual References:**
> 1. Modern Bento Grid Data Dashboard (Obsidian canvas `#0A090B`, Matte Concrete `#E5E5E7`, Electric Cyan `#00D4FF`, Deep Graphite `#1A1D24`, Donut Ring, Outlined+Cyan Bar Chart, Pulse Waveform Badge, Step Pill Bar)
> 2. Swiss Editorial Bento Shell (Warm Stone canvas `#E6E6DF`, Pure White `1.25px` hairline-bordered tiles, Jet Black Hero `#0E0F12`, Solar Yellow `#FFE169`, Soft Sage `#DCE0C8`, Soft Lilac `#E0DCF4`, Segmented Pill Topbar, Uppercase Micro-Pill Eyebrows, Circular `↗` Action Buttons)
> **Scope:** Complete visual remake of `frontend/` preserving 100% of business logic, API contracts, face-recognition/GPS pipelines, and role-based state flows.

---

## 1. Visual Principles

1. **Flat Architectural Precision:** Zero blurry drop shadows or neo-brutalist offset blocks. Depth comes from crisp `1.25px` hairline borders, generous `22px` corner radii, and deliberate surface contrast across Bento tiles.
2. **Dual-Mode Bento Harmony:**
   - **Light Mode (Default):** Warm Stone canvas (`#E6E6DF`) framing pure white outlined tiles (`#FFFFFF`), a Jet Black hero tile (`#0E0F12`), Solar Yellow profile/primary tiles (`#FFE169`), Soft Sage metric tiles (`#DCE0C8`), Soft Lilac secondary tiles (`#E0DCF4`), and Electric Cyan (`#00D4FF`) live indicators.
   - **Dark Mode:** Deep Obsidian canvas (`#0A090B`) framing Dark Graphite tiles (`#1A1D24`), Electric Cyan (`#00D4FF`) hero/active highlights, and muted Sage/Lilac dark surfaces.
3. **Typography:** Geometric modern sans (**Plus Jakarta Sans**) paired with **JetBrains Mono** for uppercase eyebrow pills, NIMs, GPS coordinates, similarity scores, and timestamps. All metrics use `tabular-nums` and tight display tracking.
4. **Signature Micro-Patterns:**
   - `.bento-eyebrow`: Tiny uppercase outlined pill tag (`9.5px` mono, `rounded-full`).
   - `.bento-arrow-btn`: Circular `32px` action button with `ArrowUpRight` (`↗`).
   - `BentoDonut`, `BentoBarChart`, `BentoStepBar`, `BentoPulseBadge`: Lightweight inline SVG data-viz components in `frontend/src/components/BentoPrimitives.tsx`.

---

## 2. Strict Logic Preservation Invariant

Untouched files:
- `backend/**`
- `frontend/src/api.ts`, `frontend/src/auth.ts`, `frontend/src/config.ts`, `frontend/src/types.ts`, `frontend/src/utils/geo.ts`

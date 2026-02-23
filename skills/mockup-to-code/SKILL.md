---
name: mockup-to-code
description: Convert a UI mockup image to production-ready code. Full 9-step pipeline with VLM analysis, font matching, icon finding, and iterative screenshot refinement achieving 90%+ visual match.
argument-hint: <mockup_path> [framework]
disable-model-invocation: true
allowed-tools: Bash, Read, Write, Edit, Glob, Grep
---

# Mockup-to-Code Pipeline

Convert `$ARGUMENTS` to production-ready code.

Parse arguments: first arg is the mockup path, second (optional) is the framework (default: `html`).

## Pipeline Overview

```
Phase 1: Analysis    → Blueprint + design tokens
Phase 2: Assets      → Fonts + icons
Phase 3: Build       → Implement components
Phase 4: Validate    → Screenshot comparison loop
Phase 5: Refine      → Contradiction-safe fine-tuning
```

---

## Phase 1: Blueprint Generation

Use Nano Banana Pro to analyze the mockup in four passes. Run each as a separate analysis call.

**Pass 1 — Semantic structure:**
```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts/nano_banana.bundle.js \
  analyze <mockup_path> \
  "Identify all UI components and their semantic names (use specific names like ArticleListItem, HeroCard, not generic like Card). Mark repeated components with count. Describe the layer hierarchy: what's background, what's content, what's overlay."
```

**Pass 2 — Container inventory:**
```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts/nano_banana.bundle.js \
  analyze <mockup_path> \
  "For each container (card, pill, panel): does it have a background? border-radius? shadow? Is it full-width or constrained? What is its padding and margin? Output as JSON."
```

**Pass 3 — Design tokens:**
```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts/nano_banana.bundle.js \
  analyze <mockup_path> \
  "Extract all design tokens as JSON: colors (hex for every background, text, accent), typography (font-family, px sizes, weights, line-heights), spacing (padding, margin, gaps in px), effects (border-radius, shadows, opacity). MEASURE, do not guess."
```

**Pass 4 — Visual assets:**
```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts/nano_banana.bundle.js \
  analyze <mockup_path> \
  "List all images (hero backgrounds, thumbnails) with dimensions and aspect ratio. For each navigation/action icon, describe the shapes you SEE visually (topology: circles, lines, curves) — NOT the concept."
```

**After Phase 1:** Compile a `design-tokens.json` and present a verification summary to the user before proceeding.

---

## Phase 2: Font Matching

For each font identified, invoke `/ui-mockup:font-match` with the mockup path and font description.

---

## Phase 3: Icon Finding

For each icon identified in Pass 4, invoke `/ui-mockup:icon-find` with the topology description and button context.

---

## Phase 4: Implementation

Build using the extracted tokens. Follow this order:
1. Design tokens → CSS variables or Tailwind config
2. Import Google Fonts + icon library
3. Layout structure (outermost containers first)
4. Components (largest to smallest)
5. Micro-details (shadows, transitions, exact spacing)

**Critical rules:**
- NEVER use emoji for icons — always use SVG from Lucide/Heroicons/Feather
- Multi-pass build: validate each component before adding the next
- Match viewport size to original mockup dimensions

---

## Phase 5: Screenshot Validation Loop

Once a local dev server is running, invoke `/ui-mockup:screenshot-compare` to start the validation loop.

Target: **>90% visual match** before declaring done.

---

## Phase 6: Detail Refinement

When stuck at 80–90%, invoke `/ui-mockup:detail-refine` for contradiction-safe fine-tuning.

---

## Output Contract

Before starting implementation, provide the user with:
1. Component tree (semantic names, hierarchy)
2. Design tokens JSON
3. Font decisions (Google Fonts matches with confidence)
4. Icon decisions (library + component name for each)
5. Build order roadmap

**Wait for user approval** before writing code.

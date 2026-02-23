---
name: icon-find
description: Find SVG icons from Lucide/Heroicons/Feather for UI mockup icons using topology-aware VLM analysis. NEVER use emoji. Use when identifying or sourcing icons from a design.
argument-hint: <mockup_path>
allowed-tools: Bash
---

# Icon Finding

Find production SVG icons for the mockup in `$ARGUMENTS`.

**Golden Rule: NEVER use emoji for UI icons.** Always use SVG from an icon library.

---

## Step 1: VLM Topology Description

Ask Nano Banana Pro to describe what icons LOOK LIKE — not what they mean:

```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts/nano_banana.bundle.js \
  analyze <mockup_path> \
  "Look at every icon in this UI (navigation, action buttons, etc). For each icon, describe ONLY what shapes you see visually — NOT the concept or meaning. Example: 'A circle with a dot in the center' not 'a target icon'. List: icon location, visual topology description."
```

---

## Step 2: Semantic Mapping

For each icon:
1. What does this button/element **DO** in the app? (read labels, context)
2. Map topology → possible concepts
3. Semantic check: does the concept match the action?

| Topology | Wrong concept | Right concept |
|----------|--------------|---------------|
| 5 interconnected circles | Share/network | Explore (if button says Explore) |
| Open book | Book | Active reading |
| Vertical line with bars | Antenna | Microphone |

---

## Step 3: Search Icon Libraries

Search in this order:

**1. Lucide** (preferred) — https://lucide.dev/icons (~1400 icons, MIT)
**2. Heroicons** — https://heroicons.com (~300 icons, MIT)
**3. Feather** — https://feathericons.com (~280 icons, MIT)
**4. Font Awesome** (free tier only if nothing else works)

For each icon, verify:
- Topology matches VLM description?
- Semantic meaning matches button action?
- Style fits the design aesthetic?

---

## Step 4: Generate Only If No Library Match

If and ONLY IF no library icon fits, use Nano Banana Pro to generate a custom SVG icon:

```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts/nano_banana.bundle.js \
  generate icons/custom-icon.png \
  "A simple line-style icon showing: <topology description>. SVG-style, monochrome, 24x24 grid, clean minimal strokes, no fill."
```

---

## Output

For each icon found:
```
Icon: <location/label>
Topology: <VLM description>
Semantic: <what it does>
Library: lucide | heroicons | feather | custom
Component: <ComponentName>
Import: import { ComponentName } from 'lucide-react'
Usage: <ComponentName className="w-6 h-6" />
```

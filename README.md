# ui-mockup — Claude Code Plugin

Mockup-to-code pipeline achieving **90%+ visual match** through systematic VLM-guided processes.

Port of the [amplifier-bundle-ui-mockup](https://github.com/kenotron-ms/amplifier-bundle-ui-mockup) for Claude Code users.

## Install

```
/plugin marketplace add kenotron-ms/claude-code-ui-mockup
/plugin install ui-mockup@kenotron-ms-plugins
```

**Requires:** `GOOGLE_API_KEY` env var ([get one here](https://aistudio.google.com/apikey))

On first use, install the Node.js dependency:
```bash
npm install --prefix ~/.claude/plugins/cache/ui-mockup/skills/nano-banana-pro/scripts
```

## Skills

| Skill | Invocation | Description |
|-------|-----------|-------------|
| `mockup-to-code` | `/ui-mockup:mockup-to-code design.png react` | Full pipeline |
| `screenshot-compare` | `/ui-mockup:screenshot-compare design.png http://localhost:5173` | 3-stage visual comparison |
| `font-match` | `/ui-mockup:font-match design.png` | Systematic Google Fonts search |
| `icon-find` | `/ui-mockup:icon-find design.png` | Topology-aware icon selection |
| `vlm-iterate` | `/ui-mockup:vlm-iterate design.png http://localhost:5173` | Screenshot-fix convergence loop |
| `detail-refine` | `/ui-mockup:detail-refine design.png http://localhost:5173` | Contradiction-safe fine-tuning |
| `nano-banana-pro` | auto-invoked | Gemini VLM (analyze/compare/generate) |

## Quick Start

```
/ui-mockup:mockup-to-code mockups/design.png react
```

The pipeline will:
1. Analyze the mockup with Gemini VLM (4-pass extraction)
2. Find matching Google Fonts
3. Source icons from Lucide/Heroicons
4. Build the implementation
5. Run screenshot comparison loop until >90% match

## What's Inside

- **Nano Banana Pro** — Gemini-powered VLM for visual analysis, image comparison, and annotated diff generation (Node.js, `@google/genai`)
- **Font Matching** — Systematic search across 1,600+ Google Fonts using batch VLM comparison
- **Icon Finding** — Topology-aware icon selection, never emoji
- **Screenshot Compare** — 3-stage annotated comparison (ImageMagick + Gemini)
- **VLM Iterate** — Convergence loop with iteration history tracking
- **Detail Refine** — Contradiction detection prevents VLM regressions

## License

MIT

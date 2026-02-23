---
name: nano-banana-pro
description: Gemini VLM for visual analysis, image comparison, and image generation. Use for analyzing UI mockups, comparing screenshots to mockups, and generating annotated comparison images.
allowed-tools: Bash
---

# Nano Banana Pro

Gemini-powered VLM tool for visual analysis, comparison, and image generation.

## Setup (first use only)

```bash
npm install --prefix ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts
```

Requires `GOOGLE_API_KEY` env var. Get one at https://aistudio.google.com/apikey

## Operations

### Analyze — examine a single image

```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts/nano_banana.mjs \
  analyze <image_path> "<prompt>"
```

**Example prompts:**
- `"Identify all UI components and describe the layout hierarchy"`
- `"Extract all colors as hex codes"`
- `"Describe the typography: font families, weights, and sizes"`
- `"For each bottom nav icon, describe the shapes you see (topology only)"`

### Compare — analyze two images side by side

```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts/nano_banana.mjs \
  compare <image1_path> <image2_path> "<prompt>" "Original Mockup" "Implementation"
```

**Example prompts:**
- `"What is the visual match percentage? List the top 3 differences."`
- `"Does the hero card width match? Provide pixel measurements."`

### Generate — create or annotate images

```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts/nano_banana.mjs \
  generate <output_path> "<prompt>" [reference_image_path]
```

Use `reference_image_path` to take an existing image and add annotations to it.

**Example — annotate a comparison image:**
```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts/nano_banana.mjs \
  generate compare_annotated.png \
  "TAKE THIS IMAGE and ADD OVERLAY ANNOTATIONS: RED circles for differences, GREEN checkmarks for matches, YELLOW for close-but-not-exact. Add text labels explaining each issue." \
  compare_sxs.png
```

## Output

- `analyze` and `compare` print text to stdout — read it directly
- `generate` saves to the output path and prints `SAVED: <path>`

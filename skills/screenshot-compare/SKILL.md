---
name: screenshot-compare
description: Three-stage visual comparison of mockup vs implementation. Captures screenshot, generates annotated side-by-side with Nano Banana Pro, then analyzes and prioritizes fixes.
argument-hint: <mockup_path> <dev_url> [viewport_width] [viewport_height]
disable-model-invocation: true
allowed-tools: Bash
---

# Screenshot Comparison

Compare `$ARGUMENTS` (mockup vs live implementation) using three-stage visual analysis.

Parse arguments: `mockup_path`, `dev_url`, `viewport_width` (default: 390), `viewport_height` (default: 844).

---

## Stage 1: Capture Screenshot

Use Playwright MCP to capture the implementation at the exact viewport size of the original mockup:

1. Navigate to `<dev_url>`
2. Resize browser to `<viewport_width>` × `<viewport_height>`
3. Take a screenshot and save to `.claude/screenshots/iteration_N/screenshot.png`

Determine iteration number by counting existing `.claude/screenshots/iteration_*/` directories.

---

## Stage 2: Side-by-Side Comparison

Create a clean left-right comparison with ImageMagick:

```bash
mkdir -p .claude/screenshots/iteration_N

magick montage <mockup_path> .claude/screenshots/iteration_N/screenshot.png \
  -geometry +10+10 \
  -background white \
  .claude/screenshots/iteration_N/sxs.png
```

If ImageMagick is not available, fall back to Nano Banana Pro:
```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts/nano_banana.bundle.js \
  compare <mockup_path> .claude/screenshots/iteration_N/screenshot.png \
  "Create a side-by-side comparison showing both images." \
  "Original Mockup" "Current Implementation"
```

---

## Stage 3a: Generate Annotated Comparison

Use Nano Banana Pro to overlay visual markup on the side-by-side image:

```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts/nano_banana.bundle.js \
  generate .claude/screenshots/iteration_N/annotated.png \
  "TAKE THIS IMAGE showing side-by-side comparison (left=original, right=current) and ADD OVERLAY ANNOTATIONS:
- RED circles/arrows pointing to areas that DO NOT MATCH (with text labels explaining the issue)
- GREEN checkmarks on areas that DO MATCH well
- YELLOW warning markers for areas that are close but not exact
- Percentage indicators per region (e.g. 'Header: 90% match')
- Bold text with drop shadows for readability
Make annotations CLEARLY VISIBLE with bright saturated colors." \
  .claude/screenshots/iteration_N/sxs.png
```

---

## Stage 3b: Analyze Annotations

Use Nano Banana Pro to read the annotated image and extract findings:

```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts/nano_banana.bundle.js \
  analyze .claude/screenshots/iteration_N/annotated.png \
  "You are analyzing an ANNOTATED comparison image (left=original, right=implementation). RED=problems, GREEN=matches, YELLOW=warnings.

Read the visual annotations and output JSON:
{
  \"overall_match_percentage\": 0,
  \"red_marked_issues\": [\"list each RED-marked problem with its label\"],
  \"green_marked_matches\": [\"list each GREEN-marked match\"],
  \"yellow_warnings\": [\"list yellow warnings\"],
  \"top_3_priority_fixes\": [
    {
      \"priority\": 1,
      \"component\": \"name\",
      \"problem\": \"what the annotation shows\",
      \"original_state\": \"what the left side shows\",
      \"current_state\": \"what the right side shows\",
      \"fix_needed\": \"specific actionable CSS/code fix\",
      \"impact\": \"High|Medium|Low\"
    }
  ],
  \"progress_summary\": \"what is working and what needs most attention\"
}"
```

---

## Output

Report to user:
- Current match percentage
- Top 3 priority fixes with specific code guidance
- Path to annotated comparison: `.claude/screenshots/iteration_N/annotated.png`

**Fix ONE issue at a time** — pick Priority 1, apply it, then re-run `/ui-mockup:screenshot-compare` to validate.

---
name: font-match
description: Systematically find Google Fonts matches for fonts in a UI mockup. Searches 1600+ fonts using VLM batch comparison. Use when identifying or matching fonts from a design.
argument-hint: <mockup_path>
allowed-tools: Bash, Read, Write
---

# Font Matching

Find the closest Google Fonts match for fonts in `$ARGUMENTS`.

---

## Step 1: Identify the Font System

Most mockups use a two-font system. Use Nano Banana Pro to identify them:

```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts/nano_banana.bundle.js \
  analyze <mockup_path> \
  "Analyze the typography. How many distinct font families are used? For each:
1. Which text elements use it (titles, body, labels)?
2. Describe the VISUAL characteristics: serif or sans-serif? Stroke contrast (thick/thin variation)? Letter spacing? Geometric or humanist? Elegant, modern, classic?
Do NOT guess font names — describe what you SEE."
```

Identify: **display font** (titles/headers) and **body font** (text/labels).

---

## Step 2: Query Google Fonts

Fetch all fonts in the relevant category:

```bash
# Fetch font list (replace KEY with GOOGLE_FONTS_API_KEY or use public endpoint)
curl -s "https://www.googleapis.com/webfonts/v1/webfonts?sort=popularity&key=${GOOGLE_FONTS_API_KEY}" \
  | node -e "
    const data = JSON.parse(require('fs').readFileSync('/dev/stdin','utf8'));
    const serifs = data.items.filter(f => f.category === 'serif').map(f => f.family);
    const sans = data.items.filter(f => f.category === 'sans-serif').map(f => f.family);
    console.log('SERIF:', JSON.stringify(serifs));
    console.log('SANS:', JSON.stringify(sans));
  "
```

If no API key is available, use this curated list of top Google Fonts by category for batching.

---

## Step 3: Batch Comparison Pages

Create HTML pages showing 20 fonts at a time. For each batch, open in browser and screenshot, then use Nano Banana Pro to pick top 2.

**Generate a batch comparison page:**

```javascript
// Create batch_1.html showing 20 serif fonts rendering the title text
const titleText = "Meditations"; // replace with actual title text from mockup
const fonts = serifFonts.slice(0, 20);
const html = `<!DOCTYPE html><html><head>
<link href="https://fonts.googleapis.com/css2?${fonts.map(f=>`family=${f.replace(/ /,'+')}:wght@400;700`).join('&')}" rel="stylesheet">
</head><body style="background:#fff;padding:20px">
<img src="<mockup_path>" style="max-width:400px;margin-bottom:20px"><br>
${fonts.map(f=>`<div style="margin:12px 0"><span style="font-family:'${f}';font-size:36px;font-weight:700">${titleText}</span> <small>${f}</small></div>`).join('')}
</body></html>`;
```

**VLM batch ranking** (after screenshotting each batch page):

```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts/nano_banana.bundle.js \
  compare <mockup_title_crop> <batch_screenshot> \
  "Compare the original title font (left) to the 20 candidates (right). Pick the TOP 2 that best match: stroke contrast, letter proportions, serif style, overall elegance. Output only font names." \
  "Original" "Candidates"
```

Repeat for all batches → collect ~20 finalists.

---

## Step 4: Finals Comparison

Create one page with all finalists and do a final VLM ranking.

---

## Step 5: Verify Weights + Define Fallback

Check that the winning font has the weights needed (400, 600, 700, etc.).

Define fallback chain:
```css
/* Serif display */
font-family: 'Winning Font', Georgia, 'Times New Roman', serif;

/* Sans-serif body */
font-family: 'Winning Font', system-ui, -apple-system, Arial, sans-serif;
```

---

## Output

Report:
- Display font: `<Family>`, weights `[400, 600, 700]`, confidence `X%`
- Body font: `<Family>`, weights `[400, 500]`, confidence `X%`
- Complete CSS font stacks
- Google Fonts `<link>` tag ready to use

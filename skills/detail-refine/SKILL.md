---
name: detail-refine
description: Fine-tune implementation with contradiction-safe VLM verification. Verifies each suggested fix against the original mockup before applying. Use when at 80-90% match and need pixel-perfect refinement.
argument-hint: <mockup_path> <dev_url>
allowed-tools: Bash
---

# Detail Refinement with Contradiction Detection

Fine-tune `$ARGUMENTS` against the original mockup.

**Critical insight:** VLMs contradict themselves when doing comparative analysis. A checklist saying "make hero narrower" may be wrong — always verify against the original before applying.

---

## Step 1: Generate Comparative Checklist

Ask Nano Banana Pro to compare both images:

```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts/nano_banana.bundle.js \
  compare <mockup_path> <implementation_screenshot> \
  "Compare original (left) to implementation (right). List differences in:
1. Layout & spacing
2. Typography (sizes, weights, fonts)
3. Colors & backgrounds
4. Component sizing
5. Visual hierarchy

For each difference: what original shows, what implementation shows, specific fix needed." \
  "Original" "Implementation"
```

This produces a list of **potential** issues. Do not apply yet.

---

## Step 2: Verify Each Issue Against Original Only

For each issue in the checklist, verify by looking at the **original mockup alone**:

```bash
node ${CLAUDE_PLUGIN_ROOT}/skills/nano-banana-pro/scripts/nano_banana.bundle.js \
  analyze <mockup_path> \
  "Look at ONLY this mockup. Issue to verify: '<issue description>'. Measure the actual state. Provide specific pixel measurements. What is the ground truth?"
```

---

## Step 3: Contradiction Detection

Compare checklist suggestion with verification:

```
Checklist says: "Make hero card narrower"
Verification says: "Hero has 20px margins, list has 30px margins — hero is WIDER"
→ CONTRADICTION DETECTED
```

**If match:** Safe to apply the fix.

**If contradiction:** Flag it:
```
⚠️ VLM Contradiction Detected

Issue: Hero card width
Comparative analysis says: "Make hero narrower"
Original measurement says: "Hero has 20px margins — it IS wider than list cards"
Current implementation has: 16px margins

Options:
  A) Follow comparative analysis (make narrower)
  B) Follow original measurement (make wider — increase to 20px margins)
  C) Other approach

Which is correct?
```

Wait for user decision before applying.

---

## Step 4: Apply Verified Fixes

Apply fixes in this order:
1. Contradiction-free fixes → apply immediately
2. Contradiction fixes → apply only after user approval
3. After each fix: re-validate with `/ui-mockup:screenshot-compare`

---

## Principles

- **Original mockup = ground truth** — never trust comparative analysis alone
- **Measurements beat opinions** — "20px margin" not "looks narrower"
- **One fix at a time** — clear cause-effect
- **When in doubt, ask the user** — their eyes are the final validator

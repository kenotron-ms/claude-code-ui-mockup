---
name: vlm-iterate
description: Run the screenshot-compare-fix convergence loop until >95% visual match. Iterates: screenshot → annotated comparison → fix one issue → repeat.
argument-hint: <mockup_path> <dev_url> [target_match_pct]
disable-model-invocation: true
allowed-tools: Bash
---

# VLM Iteration Loop

Run convergence loop for `$ARGUMENTS`.

Parse: `mockup_path`, `dev_url`, `target_match_pct` (default: 95).

---

## The Pattern

```
Screenshot → Annotated Compare → Fix ONE issue → Repeat
```

**Why one fix at a time:**
- Clear cause-effect relationship
- Easy to validate
- Can revert if match goes down
- Faster convergence than batch changes

**Convergence curve:**
```
Match %
100% |                           ╱──
 95% |                       ╱───    ← Target
 85% |                   ╱───
 70% |              ╱────
 50% |─────────────────────────────→
     0   1   2   3   4   5   6  Iterations
```

---

## Iteration Loop

### Each iteration:

**1. Run screenshot comparison:**

Invoke `/ui-mockup:screenshot-compare <mockup_path> <dev_url>` to get the annotated comparison and priority fix list.

**2. Check convergence:**

If `match_percentage >= target_match_pct` or `iteration >= 10` → stop.

**3. Present Priority 1 fix to user:**

```
=== Iteration N — Match: X% ===

Priority 1 Fix:
  Component: <name>
  Problem: <description>
  Fix: <specific CSS/code change>

Apply this fix, then press Enter to continue...
```

**4. After user applies fix:**

Re-run `/ui-mockup:screenshot-compare` and compare new match percentage.

If match went DOWN → suggest reverting: "Match decreased from X% to Y%. Consider reverting this change."

**5. Track iteration history:**

Maintain a log:
```
Iteration 1: 60% → Fixed nav border-radius → 70%
Iteration 2: 70% → Fixed background color → 78%
Iteration 3: 78% → Fixed hero text z-index → 85%
```

---

## Stopping Criteria

Stop when ANY of these are true:
- Match percentage ≥ target (default 95%)
- 10 iterations reached (diminishing returns)
- User says they're satisfied

---

## Plateau Handling

If match is stuck at the same percentage for 2+ iterations:
1. Check if the fix was actually applied (inspect compiled CSS)
2. Try a different approach to the same issue
3. If at 85%+, ask user if current quality is acceptable
4. If structural issue, flag for deeper refactor

---

## On Completion

Report:
- Final match percentage
- Total iterations
- Issues fixed (history log)
- Files: `.claude/screenshots/` directory with full audit trail

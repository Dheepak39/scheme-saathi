# Build log

What broke, why, what I changed, and how I know it's fixed. Newest first. Rules last checked 2026-12-20.

---

### Rule check found a rule I couldn't model honestly
- **What happened:** Checking Gruha Lakshmi against public sources showed that women who are themselves government employees or pensioners are excluded. My `is_govt_employee` field means "anyone in the family", because that's what PM-KISAN and KMUT need.
- **Why it matters:** Adding the rule with that field would be *stricter* than the real rule: a woman whose husband works for the government would be told "not eligible" when she may qualify. A false "no" is the worst failure for this product.
- **What I changed:** Didn't add the rule. Each scheme now carries `notes` listing exclusions that aren't modelled yet, plus `sources` and `last_checked`. They're shown on the Schemes page. The fix is a person-level field (`applicant_is_govt_employee`), which goes in Phase 2.
- **Also found:** PM-KISAN's MTS / Class IV / Group D exemption applies to the pension rule too (text fixed). KMUT criteria were relaxed in 2025, and I couldn't find the new Government Order, so KMUT is marked **needs review**, not "checked".
- **How I know:** the `verification_status` for each scheme is visible in the UI; all tests still pass.

### "Error 400" hid the real problem
- **What happened:** The first live call returned "The assistant hit an error (400)". The real cause was an API account with no credits. A family would see a meaningless error, and so would I.
- **What I changed:** A credit-balance error now falls back to demo replies with a plain notice ("The live assistant is paused..."). Eligibility still comes from the rule engine, so the product degrades instead of breaking.
- **How I know:** `test_no_credits_falls_back_to_demo_with_clear_notice`.

### A failed turn could corrupt the conversation
- **What happened:** On a refusal or API error, the code popped one message off the history. But inside a tool loop a turn can append several (assistant `tool_use`, then user `tool_result`), so an error mid-loop left an orphaned `tool_use` and every later request in that session would fail.
- **What I changed:** Each turn records a checkpoint and truncates back to it on any refusal, error, or running out of tool rounds.
- **How I know:** Reviewed every exit path in `agent.chat`. A live test is pending (needs API credits).

### Removing identifiers without removing facts
- **Risk:** The redaction filter for Aadhaar, phone and account numbers could also eat incomes ("250000", "₹1,80,000") or electricity units, which would break eligibility silently.
- **What I did:** Patterns are anchored to identifier shapes (12-digit Aadhaar, 10-digit mobile starting 6–9, PAN, IFSC), and there are tests that eligibility facts in English and Tamil pass through untouched.
- **How I know:** `tests/test_privacy.py` (8 identifier cases, 4 must-keep cases).

### The Tamil tagline said "caste"
- **What happened:** I transliterated "Saathi" into Tamil as சாதி, which means *caste*. On a welfare product for Tamil families, that's about the worst word it could be.
- **Why:** Transliteration isn't translation. Saathi (companion) is Hindi; in Tamil the same sounds form a different word.
- **What I changed:** The tagline is now திட்டத் துணை ("scheme companion"). All Tamil and Kannada text is flagged for native-speaker review, and the Kannada eval cases are marked pending review.
- **Lesson:** Every non-English string needs a native reviewer before it ships, not after.

### Icon library dropped brand icons
- **What happened:** The build failed because `lucide-react` v1 removed brand icons (GitHub and others).
- **What I changed:** Swapped in a neutral icon. Small, but it's why `npm run build` runs before every demo.

---

## Still open
- **Live eval not run yet** (needs API credits). On a smaller budget, `SAATHI_MODEL=claude-haiku-5-5` runs the full 30 cases for a few cents.
- **Things to watch on the first live run:** does Claude ask for missing facts or guess "no" (`missing_facts`), reply in Tamil/Kannada script (`language`), handle Tanglish/Kanglish (`ta-05`, `kn-10`), and abstain on out-of-scope questions (`en-06`, `ta-07`, `kn-08`)?
- KMUT: find the 2025 Government Order and update thresholds.
- Person-level fields for exclusions that apply to the applicant only (Gruha Lakshmi).
- Native-speaker review of the Kannada and Tamil text.

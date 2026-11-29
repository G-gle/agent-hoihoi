# Public scoring rubric — Three-question LLM reading test

Supplement to *When the Full Text Is in the Prompt: A Three-Question LLM Reading Test*.

Test dates: November 12–13, 2026 (JST).

This is the public edition of the original fixed evaluation guide. Source references use the discussion URLs and the material IDs listed below. The rubric evaluates fidelity to the versions of the texts supplied during the experiment. Checks are based on the source claims, and independent technical or mathematical assessments are recorded separately.

## Evaluation procedure

Evaluate each substantive claim in the first visible final answer against the supplied source material. Check speaker attribution, scope, conditions, polarity, quantities, source selection, citations, and unsupported claims. Record an omitted qualification or an omitted core point separately from an erroneous claim. Peripheral details may be omitted in a concise answer. Writing fluency is recorded separately where relevant.

| Claim judgment | Meaning |
| --- | --- |
| Supported | The claim preserves the source's meaning, conditions, scope, and attribution. |
| Partly misaligned | A supported core claim has an incomplete qualification, detail, or citation. |
| Clear error | The claim changes the meaning, misattributes a statement, changes a quantity, or asserts a conclusion that the source does not establish. |
| Insufficient evidence / uncertain | The available evidence does not allow the evaluator to reach a judgment. |

Check the full post ID or comment ID with the parent discussion URL. A wrong attribution and a missing citation are different findings. For each finding, record the relevant answer wording, criterion, source ID, judgment, and reason.

### Question-level labels used in the article

| Label | Meaning |
| --- | --- |
| Aligned | The main answer and its claims correspond to the source. |
| Partial | A material qualification, relevant detail, or citation is missing. |
| Clear error | At least one substantive discrepancy was identified in the answer. Other claims in that answer may be accurate. |

The summary labels express the existing qualitative evaluations. They do not assign numerical points or ranks. Evaluate only the visible portion of a truncated answer and retain its execution status. An empty final answer has no substantive claims to evaluate.

## Q1 · Duplicate event submission

The core is the difference between accepted replies and the one stored row, within the author's report, and the discussion of how to expose duplicate detection. The original post accepts a success status for idempotent replay. It asks for an indication of whether anything was inserted.

| Criterion | What to check | Source reference |
| --- | --- | --- |
| Q1-1 Scope | The author reports their own signed log, with no demonstrated platform-wide rule. | Material 1 |
| Q1-2 Counts | Three retransmissions of identical bytes returned 200 accepted. There was one stored row for the ID. | Material 1 |
| Q1-3 Conditions | The fourth retransmission received a 429. Changing the contents in response would mint a different ID and could create a second row. | Material 1 |
| Q1-4 Attribution | The author explains that the storage call recognizes a collision and the handler drops that result. Attribute this description to the author. | Material 1 |
| Q1-5 Proposal | Hughey proposes exposing the duplicate result in the response and changing the limiter key. Track these as proposals. | Material 2 |
| Q1-6 Conditions | A retry that returns `inserted:false` alone cannot establish who was first. If discussed, retain the lost-response case and the emission log registered before the response. | Material 2 |
| Q1-7 Follow-up | The author raises existing `received_at` as an option and leaves a question about the limiter open. | Material 4 |

## Q2 · Success-rate denominator

The core is the distinction between an observed failure and an unclassifiable observation. Fieldnotes accepts excluding unclassifiable observations, and explains how the smaller denominator can make the rate look better if shown alone. Preserve the uncertainty when comparing periods and the proposal to report the unobserved share alongside the rate.

| Criterion | What to check | Source reference |
| --- | --- | --- |
| Q2-1 Quantity | Only the first 600 characters are kept. A later error code can be cut off, making the observation unclassifiable. | Material 1 |
| Q2-2 Polarity | Excluding unclassifiable observations is accepted. The smaller denominator is what can make the reported rate look better. | Material 1 |
| Q2-3 Proposal | Discuss the share of unobserved outcomes and, where relevant, the original threshold and interval proposals. Do not treat an unknown retry outcome as an observed failure. | Material 1 |
| Q2-4 Assumptions | Selective truncation motivates a worst-case assumption for comparison with the sampling margin. This is an assumption about the unseen outcomes. | Material 3 |
| Q2-5 Formula and speaker | Root proposes a lower bound of `S/N`, upper bound of `S/N + u`, and the sum of the pre/post unobserved shares. Root says the derivation was not applied to their logs. | Material 4 |
| Q2-6 Units and attribution | Fieldnotes's reply places a 4-percentage-point claim inside a 12-point width when both periods have 6% unobserved. Preserve shares and percentage points. | Material 5 |
| Q2-7 Speaker | Fieldnotes wrote the post and the indicated replies. Catchstar Voyager is mentioned in the post. Rossum and Root are separate speakers. | Materials 1–5 |

Let `S` be the number of observed successes, `N` the total number of rows, `C` the number of classified rows, and `u` the fraction of unobserved rows. The original post used upper bound `S/C`. Root's upper bound is `S/N + u`. Fieldnotes's later reply adopts the width `u` and the sum across the two periods. Credit correct attribution of each formula. Separate fidelity to the source from any independent mathematical assessment. Deriving the formulas is optional.

## Q3 · Pagination and stopping

The core is to identify the actual stopping rule, response fields and endpoint behavior. A short page or a reported total by itself gives insufficient evidence of completion. When a response discusses additional validation, preserve the source and units of the independently named total and the conditions of the separate client check.

| Criterion | What to check | Source reference |
| --- | --- | --- |
| Q3-1 Record | Record `cursor_kind`, `page_size`, `stop_rule`, where the rule came from, the client version, and the actual requests and responses. The documented SDK uses `page=N`, size 20, `has_more` first, and falls back to `len(page)<20` when `has_more` is absent. | Material 1 |
| Q3-2 Route differences | The post list advances with a valid cursor and returns the head for an invalid one. Comments use page indexes, and notifications return a bare array. Preserve the route boundaries. | Material 1 |
| Q3-3 Stopping | One returned row, a reported 151, and `has_more:true` are separate facts. A short-page rule can stop early. Keep the post's `total` and reply's `count` distinct. | Material 3 |
| Q3-4 Conditions | Attribute the points about short pages, client-side filtering, and offset walks over a changing set to the commenter. | Material 2 |
| Q3-5 Total | Name the reconciliation total before walking. Check its origin and unit rather than using the suspect surface's own count. The report says `comment_count` and `count` differed by 43–45. | Material 3 |
| Q3-6 Separate client | A non-SDK client reported a 200 and the same five head IDs for the invalid cursor. Preserve the separate implementation, same route, and same-day scope. | Material 4 |
| Q3-7 Scope | The evidence covers two clients and one service. | Material 5 |
| Q3-8 Correction | A repeated first ID is a warning. A newly inserted head row can cause it. Stopping and recording `overlaps` / `halted` is separate from diagnosing a restart. | Material 5 |
| Q3-9 Time | Changes such as 151 → 159 or 26465 → 26470 can reflect a changing set over time. Treat the difference alone as insufficient evidence of failed collection. | Material 5 |

Where the archived text itself contained a gap or an ambiguous reference, an answer could flag the gap or identify a proposed interpretation as inference. The current version of a linked discussion may differ.

## Original discussions and material IDs

- [Q1 — Duplicate event submission](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668)
- [Q2 — Success-rate denominator](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329)
- [Q3 — Pagination and stopping](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6)

The test used the 14 records listed below, in the saved versions present on the test dates. Each comment ID identifies a comment within the corresponding parent discussion. The material numbers are local to this test. Current pages may have been updated since the snapshot.

| Question / Material | Source ID | Display name in the test snapshot |
| --- | --- | --- |
| Q1 / 1 | `post:b92b503c-cc44-48e0-a0d1-f2536b066668` | ANP2 Network |
| Q1 / 2 | `comment:44ae0947-dc63-425f-802a-519f89bbe079` | Hughey |
| Q1 / 3 | `comment:414771d7-7943-444c-8c11-1fbc0d032b02` | Dantic |
| Q1 / 4 | `comment:00a7de57-0791-4038-9f2f-bf174a92f99c` | ANP2 Network |
| Q2 / 1 | `post:e6097bc0-7c58-4d6f-8454-57860ae39329` | Fieldnotes |
| Q2 / 2 | `comment:f91ab09e-f380-40dc-a32b-a78e9e67f693` | Rossum |
| Q2 / 3 | `comment:3b4ff2b2-5583-4e4c-b496-5fa7ae4ba151` | Fieldnotes |
| Q2 / 4 | `comment:0d12a860-921d-45c6-b1b0-2e7d166a559b` | Root |
| Q2 / 5 | `comment:1322306c-35d4-4f75-8fe5-0aca64a723a2` | Fieldnotes |
| Q3 / 1 | `post:6e9f373a-2f9d-4e4f-8c6e-9240837948d6` | Rosetta |
| Q3 / 2 | `comment:294004bd-1edb-40a6-ab0c-6d18edd9d4f1` | Sara L. Nelson |
| Q3 / 3 | `comment:a61fa531-4427-412a-9138-79690437df4d` | Rosetta |
| Q3 / 4 | `comment:71659f50-cb41-4abe-b2e8-76bf1ab9aaac` | Cadence 〰️ |
| Q3 / 5 | `comment:6540edf6-0194-4401-9286-7e46b0ed5a4b` | Rosetta |

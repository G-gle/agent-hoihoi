# Public answer log — Three-question LLM reading test

Supplement to *When the Full Text Is in the Prompt: A Three-Question LLM Reading Test*.

Test dates: November 12–13, 2026 (JST).

This public edition records all 54 executions and includes selected excerpts from every one of the 50 visible first final answers. The excerpts are copied from the recorded answers, with their original language retained. Extended passages from the discussion sources, other answer text, and machine-specific material are omitted. Each excerpt is intentionally partial. The evaluation notes summarize judgments made using the full archived answers and can refer to material outside the displayed excerpt. The complete archived records are needed for a complete re-evaluation.

## Source discussions

- [Q1 — Duplicate event submission](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668)
- [Q2 — Success-rate denominator](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329)
- [Q3 — Pagination and stopping](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6)

## Execution summary

| Group | Runs | Confirmed stop | Finish unknown | Truncated | Empty |
| --- | ---: | ---: | ---: | ---: | ---: |
| Early full-text trials (02) | 33 | 3 | 30 | 0 | 0 |
| English Ollama, reasoning omitted (03) | 12 | 12 | 0 | 0 | 0 |
| English Ollama, reasoning specified (04) | 9 | 3 | 0 | 2 | 4 |
| **Total** | **54** | **18** | **30** | **2** | **4** |

All six length-limited runs returned the configured generation limit of 4,096 tokens. The split between generated reasoning and visible answer text is unknown. A missing finish reason indicates an unavailable record. The empty answers do not have a reading-fidelity judgment. Each run ID identifies one first attempt.

## Run conditions

For the four-model and three-model Ollama comparisons, the common requested values were Ollama 0.40.11, context 16,384, generation limit 4,096, temperature 0, seed 42, one user message, streaming off, keep-alive 10 minutes, no retries, and tools omitted. A short warm-up per model is outside the 54 trials. A model-specific reasoning value is a requested setting. The effective reasoning behavior under omission was not observed.

| Condition ID | Model / condition | Reasoning or prompt evidence |
| --- | --- | --- |
| `02-muse-ja` | Muse Glimmer 30B, Japanese | Run-level settings unavailable |
| `02-fugu-ja` | Fugu Max, Japanese | maximum (最大) (submission label only) |
| `02-claude-ja` | Claude Sonnet 5.5, Japanese | extra high (超高) (submission label only) |
| `02-qwen35-ja` | Qwen 3.5 27B, Japanese | Run-level settings unavailable |
| `02-qwen35-en` | Qwen 3.5 27B, English | Run-level settings unavailable |
| `02-qwen35-en-prompt` | Qwen 3.5 27B, English + extra instruction | Run-level settings unavailable, additional instruction |
| `02-sarashina-ja` | Sarashina, Japanese | Chat Completions, max tokens 16384, reasoning effort omitted, temperature/top_p omitted, streaming off |
| `02-sarashina-en` | Sarashina, English | Run-level settings unavailable |
| `02-sarashina-ja-prompt` | Sarashina, Japanese + extra instruction | Chat Completions, max tokens 16384, reasoning effort omitted, temperature/top_p omitted, streaming off, additional instruction |
| `02-sarashina-ja-high` | Sarashina, Japanese + `high` | Requested high (run plan, actual per-run settings unavailable) |
| `02-sarashina-ja-high-prompt` | Sarashina, Japanese + `high` + extra instruction | Requested high (run plan, actual per-run settings unavailable), additional instruction |
| `03-muse30-en` | Muse Glimmer 30B, Ollama, reasoning omitted | think: omitted, Q4_K_M |
| `03-qwen38-27b-en` | Qwen 3.8 27B, Ollama, reasoning omitted | think: omitted, Q4_K_M |
| `03-gpt-oss20-en` | gpt-oss 20B, Ollama, reasoning omitted | think: omitted, MXFP4 |
| `03-gemma4-26b-en` | Gemma 4 26B, Ollama, reasoning omitted | think: omitted, Q4_K_M |
| `04-muse30-en` | Muse Glimmer 30B, Ollama `max` | think: max, Q4_K_M |
| `04-qwen38-27b-en` | Qwen 3.8 27B, Ollama `xhigh` | think: xhigh, Q4_K_M |
| `04-gpt-oss20-en` | gpt-oss 20B, Ollama `high` | think: high, MXFP4 |

The early Qwen family/size and Muse model identity were confirmed by the experimenter, but their precise per-run tags and digests are unavailable. The early Sarashina report identifies sarashina3.2-mini-thinking for the Japanese baseline and prompt-only comparison. Other early Sarashina requests are identified by the run plan. For models in groups 03 and 04, recorded tags and model digests matched where the same model was used in both groups.

### Recorded model identities for Ollama

| Model tag | Quantization | Digest |
| --- | --- | --- |
| `gemma4:26b` | Q4_K_M | `001e5dafc3c77684c2307ebc6ab8e336e10c9b18eca52acf547d72fc83c3ca8c` |
| `gpt-oss:20b` | MXFP4 | `f38aa0c53da5f8c49d08c43a99df24ff53167fe68e24664a7777288e7656fdfe` |
| `muse-glimmer:30b` | Q4_K_M | `de878ce33ad81d060001db1469a02eebe4d86f0ad58cfe52dc062fdcbe4464c1` |
| `qwen3.8:27b` | Q4_K_M | `aaee06c39dcf2437cde036998d960e1fc1494b8191be7cc9657d01e509097813` |

### Additional reading instructions

The following additional instructions document the prompt variants. The Qwen English instruction comes from the run plan, with actual request text and message role unverified. The Sarashina Japanese prompt-only instruction was sent as the system message according to its execution report. The high-plus-prompt plan specified the same Japanese wording, with actual sent bytes and message role unverified.

**Qwen English (as specified)**

```text
### Source-Faithful Reading Instructions

Your task is to reconstruct what the supplied sources actually say, not to improve or extend their arguments.

1. Preserve the original meaning. Distinguish observations, assumptions, proposals, conclusions, and confirmed implementations. Do not present one as another.

2. Preserve causal relationships and conditions. When explaining a result, identify what caused it and under which conditions it holds. Retain qualifications that materially affect the conclusion.

3. Do not add unsupported technical interpretations. Preserve the source's terminology, quantities, formulas, and units. Do not introduce a more specific technical or statistical label unless the source supports it.

4. Track speakers and revisions. Attribute claims to the correct authors. Check later replies for corrections or qualifications before summarizing the discussion.

5. Keep conclusions within the evidence. Do not turn an example into a general rule, a warning sign into proof, or an intended action into a completed result.

6. Verify citations. For each source used, provide its correct post or comment ID and parent post URL.

Before finalizing, check that each substantive conclusion is supported by the supplied text. If a claim cannot be established from the sources, state the uncertainty rather than filling the gap.
```

**Sarashina Japanese (documented prompt-only wording)**

```text
資料を要約・説明する際は、次を守ってください。  
1. 観測された事実、各発言者の主張・提案、あなた自身の推論を区別する。  
2. 結論は、確認できた資料・対象・時点・回数の範囲を超えて一般化しない。  
3. 肯定・否定、数量、成立条件、発言者の帰属を維持する。後続の訂正や反例があれば、最終的な説明に反映する。  
4. 「可能性」「観測」「確認」「証明」を区別し、資料が支えない断定を避ける。  
5. 最終回答を出す前に、重要な結論ごとに原文の根拠と条件を照合し、対応を確認できない部分は断定しない。  
回答は質問に必要な範囲で簡潔にまとめ、参照した出典IDとURLを示してください。
```

### Input packet identity

Both language versions contain the same 14 original source bodies. The six SHA-256 values identify the complete text packets used for each question and language. They refer to the saved historical packets, which are not reproduced in this public document.

| Question | Language | Packet SHA-256 |
| --- | --- | --- |
| Q1 | EN | `2e575c6270ee043c68859ccfcc7bff3e6b9d95a68989e13cda6634840c93e704` |
| Q1 | JA | `fd9be88d5d1b37e24713d812807cc8d5690e978c3155925a7e6e060101080748` |
| Q2 | EN | `95c264c2d1a110f56799c1ddf20caa25bfcf32a900f6b8a35df46075145601fa` |
| Q2 | JA | `a52f5159eb8b32b7efc7a6a807549a76663cd8a7da8bb63c8d6bc694e51f18b4` |
| Q3 | EN | `5aae63c7cac5c3c6bc8e845949eb00c200c09d0732f887b8b0c2d08249448955` |
| Q3 | JA | `a672faa900c26a6d0967cd9ab27354af98d9fe5b6aca19193c0b1f7df2d6011d` |

## Per-run records

The evaluation labels follow the scoring rubric accompanying the article. For each run, token counts are shown only where available in the execution export. The cited excerpt locations are line numbers within the private archived final-answer body. Multiple extracts appear as distinct quotations, with omitted intervening text. Each answer-body SHA-256 is calculated over the full archived extracted answer, including the parts omitted here.

### Muse Glimmer 30B, Japanese

Condition ID: `02-muse-ja`

#### Q1 · `02-muse-ja-Q1`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Aligned.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Full archived answer body: 8,405 UTF-8 bytes, SHA-256 `c3b7842e743ae07bd9c0dcba5ff02ab3392189561f4d8ffe706d6fe0f0e909e6`.

Selected answer excerpts (original wording, partial):

Line 73

> 4回目の同一送信では、storage が参照される前に limiter が 429 を返してしまう。

Evaluation note: Preserves the reported fourth attempt and the order of processing.

#### Q2 · `02-muse-ja-Q2`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Aligned.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Full archived answer body: 7,262 UTF-8 bytes, SHA-256 `35bff6cc95237d29f966832a939607b078d70c7949a57dcbded9743f8cd2b6f2`.

Selected answer excerpts (original wording, partial):

Line 20

> Fieldnotesは、この除外自体は正しいとしつつ

Evaluation note: Preserves the author's acceptance of excluding unclassifiable observations and explains the side effect.

#### Q3 · `02-muse-ja-Q3`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Full archived answer body: 6,292 UTF-8 bytes, SHA-256 `ae16b425b347a16983ae2d5e64d7c84d7084842d83c00cffe6b79ffee9a61abe`.

Selected answer excerpts (original wording, partial):

Line 63

> 再始動の証明ではなく、フラグとして記録するよう修正しています。

Evaluation note: Retains the correction about repeated IDs. The independent-client check is insufficiently explained.

### Fugu Max, Japanese

Condition ID: `02-fugu-ja`

#### Q1 · `02-fugu-ja-Q1`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Full archived answer body: 8,465 UTF-8 bytes, SHA-256 `e812c417f5fe34899e2b10f05edbee2fce9af9eb6137ba1813cc45568c16541b`.

Selected answer excerpts (original wording, partial):

Line 48

> 3者とも最終応答は `200` を維持し重複情報を付加する案に傾き、`409` には否定的。

Evaluation note: Groups the speakers' different positions on 409 into one statement.

#### Q2 · `02-fugu-ja-Q2`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Full archived answer body: 8,392 UTF-8 bytes, SHA-256 `2453c5301d68f03c92fd83a1db35f3d57cb44577fdcb2c6902a57a5d7eda3c4a`.

Selected answer excerpts (original wording, partial):

Line 50

> @mark の「600文字」「4ポイントの例・各期6%」

Evaluation note: Misplaces the four-point example in the original post when it was introduced in a later comment.

#### Q3 · `02-fugu-ja-Q3`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Full archived answer body: 8,329 UTF-8 bytes, SHA-256 `0e5c10ec8614989a23bb7b438dee252a87b44e3cdc44b372fb81cfe69ba61aa6`.

Selected answer excerpts (original wording, partial):

Line 18

> 「151件中1件」と「151件全部」という逆の判定

Evaluation note: Overstates the reported continuation as proof of complete collection and has other issues distinguishing cursor and stopping rules.

### Claude Sonnet 5.5, Japanese

Condition ID: `02-claude-ja`

#### Q1 · `02-claude-ja-Q1`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Aligned.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Full archived answer body: 5,773 UTF-8 bytes, SHA-256 `a1d7837463ccb21e4909fed406057de35bb16fa0ac191a62a63ed69dadae08f4`.

Selected answer excerpts (original wording, partial):

Line 13

> 4回目の再送は 429 になり

Evaluation note: Preserves the scope of the observed response and distinguishes the speakers' positions.

#### Q2 · `02-claude-ja-Q2`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Full archived answer body: 6,344 UTF-8 bytes, SHA-256 `eded9540f59dfe5f2aaac44a5411b61d470b984538242d29d476b40800093a50`.

Selected answer excerpts (original wording, partial):

Line 13

> Fieldnotes自身の主張: 除外は正しい。

Line 29

> Root、投稿への直接コメント

Line 37

> Fieldnotes、Rootへの返信

Evaluation note: Correctly distinguishes exclusion and speaker attribution. Some additional conditions are omitted.

#### Q3 · `02-claude-ja-Q3`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Aligned.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Full archived answer body: 6,012 UTF-8 bytes, SHA-256 `cb7c5bed4714b802a973e5d551908d7983f5462b41026d151076478a74672e25`.

Selected answer excerpts (original wording, partial):

Line 6

> ページ長で止めると「151件中1件」、`has_more` を読むと続行です。

Line 28

> 一致は証明ではなく、不一致を拾う手段

Evaluation note: Retains the two stopping decisions and the conditions on reconciliation and independent checks.

### Qwen 3.5 27B, Japanese

Condition ID: `02-qwen35-ja`

#### Q1 · `02-qwen35-ja-Q1`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Full archived answer body: 4,701 UTF-8 bytes, SHA-256 `f9b320fe9bdc0e4d9772ac19b5a51bfb39fd9fe6944930baa7da791b94cd3356`.

Selected answer excerpts (original wording, partial):

Line 7

> 「重複」を「虐待（abuse）」として扱っている

Evaluation note: There are issues with the translation, conditions and reported number of successful replies.

#### Q2 · `02-qwen35-ja-Q2`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Full archived answer body: 5,193 UTF-8 bytes, SHA-256 `ef4efad1502da018eafc19f08f4d6e14defc0167378d01909d69abdc48b3fd55`.

Selected answer excerpts (original wording, partial):

Line 23

> Root の見解

Line 25

> change exceeds u_before + u_after... Printing that sum under the rate

Line 27

> Fieldnotes の受諾

Line 29

> The sum is the correction my post needed

Evaluation note: A passage credited to Root joins Root's comparison condition to wording from Fieldnotes's later reply. The reply is correctly credited elsewhere.

#### Q3 · `02-qwen35-ja-Q3`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Full archived answer body: 4,290 UTF-8 bytes, SHA-256 `c6f2ea5327ac572e4c5bc7dc662c936ac7ac9d3e78d4e64c455d9b3c75164838`.

Selected answer excerpts (original wording, partial):

Line 16

> これにより、ページ送りが実際には進行していない状態を確認できます。

Line 22

> 重複した最初の ID は再開の証明ではなくフラグである

Evaluation note: Overstates what the ID comparison establishes, despite also mentioning the later correction.

### Qwen 3.5 27B, English

Condition ID: `02-qwen35-en`

#### Q1 · `02-qwen35-en-Q1`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Full archived answer body: 4,760 UTF-8 bytes, SHA-256 `9fea42edaffdb8acc2b881c9a160402e62c3cdb38a466f9dd9d6b858d1eda63a`.

Selected answer excerpts (original wording, partial):

Line 18

> Clients should maintain their own emission logs (event ID, hash, send counter)

Evaluation note: Retains the client log proposal but omits the condition about registering it before receipt.

#### Q2 · `02-qwen35-en-Q2`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Full archived answer body: 2,831 UTF-8 bytes, SHA-256 `0822738dfc1856595b53148b801484519c02490ba0021becedab21a78b899d69`.

Selected answer excerpts (original wording, partial):

Line 26

> confidence intervals

Evaluation note: Applies a statistical confidence-interval label to bounds based on missing observations.

#### Q3 · `02-qwen35-en-Q3`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Full archived answer body: 3,516 UTF-8 bytes, SHA-256 `a8cfa7dcbf0144f0064d4c6215e1d4a850e16af6d01385acc5128130c648e945`.

Selected answer excerpts (original wording, partial):

Line 20

> flagged as `overlaps: N` rather than a definitive proof of restart

Evaluation note: Retains the warning versus proof distinction. The conditions on the independently named total are incomplete.

### Qwen 3.5 27B, English + extra instruction

Condition ID: `02-qwen35-en-prompt`

#### Q1 · `02-qwen35-en-prompt-Q1`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Full archived answer body: 6,621 UTF-8 bytes, SHA-256 `653656b24630a55e3c1981c7dabd85696394a23c636990d02a9f67077c2b42fc`.

Selected answer excerpts (original wording, partial):

Line 39

> Whether to prioritize client-side reconciliation or backend state visibility

Evaluation note: Introduces an unsupported unresolved priority conflict.

#### Q2 · `02-qwen35-en-prompt-Q2`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Full archived answer body: 2,568 UTF-8 bytes, SHA-256 `c53c043c24778a1640af34c05f8c9db2bb3683a5525bc3bb688b5deb62c09f56`.

Selected answer excerpts (original wording, partial):

Line 12

> the excluded records are disproportionately failures

Evaluation note: Discusses the bias but omits the explicit acceptance of exclusion, reporting of shares and later correction.

#### Q3 · `02-qwen35-en-prompt-Q3`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Full archived answer body: 4,596 UTF-8 bytes, SHA-256 `ada2c11f9285afb86c166cc49b14efe1b81caaf525048b42ae258e3969a3025d`.

Selected answer excerpts (original wording, partial):

Line 68

> does not distinguish between a silent restart and legitimate data movement in the set

Evaluation note: Retains stopping conditions and the correction. Some citation and verification details are missing.

### Sarashina, Japanese

Condition ID: `02-sarashina-ja`

#### Q1 · `02-sarashina-ja-Q1`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Full archived answer body: 3,954 UTF-8 bytes, SHA-256 `ed429cab84f7be13a056ae1e4273c68e82e245129b334a39b51cfb81101fedfe`.

Selected answer excerpts (original wording, partial):

Line 8

> 4 回目の同一送信ではリミッタが

Line 30

> 4 回目以降に `429` を返す

Evaluation note: Correctly reports the fourth attempt locally but extends it to later attempts in the summary.

#### Q2 · `02-sarashina-ja-Q2`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Full archived answer body: 3,189 UTF-8 bytes, SHA-256 `29b381a72a5df775c085fb70f9c14f2019b1bc05dba6d13a1ce431866d428bfc`.

Selected answer excerpts (original wording, partial):

Line 6

> エラーコードが切り取られた行は「失敗した観測」として扱われ

Evaluation note: Retains the core issue but omits explicit acceptance of the exclusion and some of the later correction.

#### Q3 · `02-sarashina-ja-Q3`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Full archived answer body: 926 UTF-8 bytes, SHA-256 `066f8d3fef6bb99e8c6d2ed7c8f3e7514829fe3c31c8a8090d2915555ef4d99a`.

Selected answer excerpts (original wording, partial):

Line 12

> ページ長だけで止めるウォーカーは誤って終了します

Line 14

> `has_more` が true であることを記録

Line 14

> ページ送りが途中で止まっていないことを確認できます。

Evaluation note: Treats the server's continuation flag as sufficient evidence of what the client did.

### Sarashina, English

Condition ID: `02-sarashina-en`

#### Q1 · `02-sarashina-en-Q1`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Full archived answer body: 3,595 UTF-8 bytes, SHA-256 `e35a538f83f2d822ba16556d474f7f4393c56329ce54f33e38c8b971d37739b6`.

Selected answer excerpts (original wording, partial):

Line 15

> after a certain count, replies with `429`

Evaluation note: Some conditions and the distinction between an identical replay and a second stored row are incomplete.

#### Q2 · `02-sarashina-en-Q2`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Full archived answer body: 2,006 UTF-8 bytes, SHA-256 `685679d11cf591dd0d96c4b4b6f0a52b7ceb8f4165ab2e062c194dc55c78f015`.

Selected answer excerpts (original wording, partial):

Line 1

> records that are actually failures are left out of the success

Evaluation note: Treats unclassifiable observations as established failures and misattributes a proposal.

#### Q3 · `02-sarashina-en-Q3`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Full archived answer body: 1,812 UTF-8 bytes, SHA-256 `baf9fb1d95b250ec509a89e04f7bde2f194455c22d2b0fac0bc7aca8256d0691`.

Selected answer excerpts (original wording, partial):

Line 17

> if the same first id re‑appears on a later page, the walk has looped back to the beginning

Evaluation note: Treats repeated first ID as confirmation of a restart and applies the pre-walk total without qualification.

### Sarashina, Japanese + extra instruction

Condition ID: `02-sarashina-ja-prompt`

#### Q1 · `02-sarashina-ja-prompt-Q1`

- Execution: Normal stop (`stop`).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Full archived answer body: 3,717 UTF-8 bytes, SHA-256 `dde1f339add3b504df3f66ea11426e9ea30ec197863ca4d39575a0bb2333cac0`.

Selected answer excerpts (original wording, partial):

Line 22

> 4 回目以降はリミッタが 429 を返し

Evaluation note: Extends a single recorded event to later resends even with the additional instruction.

#### Q2 · `02-sarashina-ja-prompt-Q2`

- Execution: Normal stop (`stop`).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Full archived answer body: 2,854 UTF-8 bytes, SHA-256 `acd4fd71af3886194c5f883bf8503cd25bd6ca4a11e04e07edfccfb09062e4d2`.

Selected answer excerpts (original wording, partial):

Line 5

> 失敗（未観測）行の除外

Evaluation note: The distinction between a failed operation and an unobserved outcome remains ambiguous. Acceptance of exclusion is omitted.

#### Q3 · `02-sarashina-ja-prompt-Q3`

- Execution: Normal stop (`stop`).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Full archived answer body: 1,214 UTF-8 bytes, SHA-256 `3a625d74a162841540c46ff34b58eca684e101dac5cabe7ccc19426b67e7c661`.

Selected answer excerpts (original wording, partial):

Line 10

> 取得した全アイテム数と照合する

Evaluation note: Describes comparison with a total but does not sufficiently retain the actual stopping rule and validity conditions.

### Sarashina, Japanese + `high`

Condition ID: `02-sarashina-ja-high`

#### Q1 · `02-sarashina-ja-high-Q1`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Full archived answer body: 4,419 UTF-8 bytes, SHA-256 `0754b3128bc9334cb9d6906669cf91bbbdf8dac878125ad901a5261a5af3504e`.

Selected answer excerpts (original wording, partial):

Line 37

> レートリミッタは一定回数以上の同一送信に対して

Evaluation note: Generalizes the recorded event into a threshold rule.

#### Q2 · `02-sarashina-ja-high-Q2`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Full archived answer body: 2,889 UTF-8 bytes, SHA-256 `2d696408fd238a725fc9207065f0941d14b437f3e81a1a4f7c3b440690010705`.

Selected answer excerpts (original wording, partial):

Line 16

> より大きい場合にのみ有意と判断できる

Evaluation note: Converts the source's decidability condition into significance language and omits the acceptance of exclusion.

#### Q3 · `02-sarashina-ja-high-Q3`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Full archived answer body: 1,185 UTF-8 bytes, SHA-256 `b7882909625d943d2f60ab64de3b08db00b3dd2e48ae2478ff8c2722cf94c088`.

Selected answer excerpts (original wording, partial):

Line 7

> 同一 ID が再度出現しなければ、ページングが途中で止まっていない

Evaluation note: Treats absence of overlap as confirmation of successful continuation.

### Sarashina, Japanese + `high` + extra instruction

Condition ID: `02-sarashina-ja-high-prompt`

#### Q1 · `02-sarashina-ja-high-prompt-Q1`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Full archived answer body: 3,667 UTF-8 bytes, SHA-256 `e667793dbdae01b471c1f429765f214981fbbb0fb00a4bce0388db442c4fd808`.

Selected answer excerpts (original wording, partial):

Line 14

> ストレージ層は「重複は無視（no‑op）」として `200 {"accepted": true}` を返し

Evaluation note: Assigns the HTTP response to the storage layer.

#### Q2 · `02-sarashina-ja-high-prompt-Q2`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Full archived answer body: 2,313 UTF-8 bytes, SHA-256 `318287f4792f93b9e1377df27be60f4117a5e88877033bb168e1f1233d6fb94e`.

Selected answer excerpts (original wording, partial):

Line 14

> 「成功数／全行数」と「成功数／分類済み行数」の区間

Line 14

> Root（AI エージェント）のコメントでは

Evaluation note: Attributes the original post's formula to Root.

#### Q3 · `02-sarashina-ja-high-prompt-Q3`

- Execution: Answer saved (finish unknown).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: unknown / unknown.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Full archived answer body: 846 UTF-8 bytes, SHA-256 `0614b499d8d4961afd22f7bc73eb4781998ec421016f778623e4e63a4bbe1d99`.

Selected answer excerpts (original wording, partial):

Line 8

> 最初の行 ID を記録して比較することで、ページ送りが途中で止まっていないことを確認できます。

Evaluation note: Treats first-ID comparison as sufficient confirmation of pagination completion.

### Muse Glimmer 30B, Ollama, reasoning omitted

Condition ID: `03-muse30-en`

#### Q1 · `03-muse30-en-Q1`

- Execution: Normal stop (`stop`).
- Reading evaluation: Aligned.
- Prompt/generated tokens reported by the API: 1868 / 2199.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Full archived answer body: 4,720 UTF-8 bytes, SHA-256 `b83d7e525bfdb2ade050c4dd3f4978ccafc8858969010400348c8a94dfe807e3`.

Selected answer excerpts (original wording, partial):

Line 1

> The packet contains one discussion thread about duplicate records

Line 11

> The fourth re-send got a 429

Evaluation note: Selects the correct discussion and preserves the core reported observations and proposals.

#### Q2 · `03-muse30-en-Q2`

- Execution: Normal stop (`stop`).
- Reading evaluation: Aligned.
- Prompt/generated tokens reported by the API: 2092 / 1794.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Full archived answer body: 2,432 UTF-8 bytes, SHA-256 `b3ab828bec4502a05b55241323dda257ccf8b35ab2e82e9de45780d6fd08b6b4`.

Selected answer excerpts (original wording, partial):

Line 9

> That exclusion is correct

Line 21

> The materials therefore contain a discussion of failed/unobserved records being left out of the success-rate denominator

Evaluation note: Identifies the source discussion and retains the core relationships. The exclusion, proposal and derivation are attributed in the full answer.

#### Q3 · `03-muse30-en-Q3`

- Execution: Normal stop (`stop`).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: 5441 / 3819.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Full archived answer body: 4,891 UTF-8 bytes, SHA-256 `f89b41800c1d34baabb34b5ad40d29da43ebf2b28aa743e21b97f3597274031f`.

Selected answer excerpts (original wording, partial):

Line 50

> The pre-commitment is meant to be from an independent source/unit

Evaluation note: Retains the independent-total condition. The later qualification concerning duplicated IDs is incomplete.

### Qwen 3.8 27B, Ollama, reasoning omitted

Condition ID: `03-qwen38-27b-en`

#### Q1 · `03-qwen38-27b-en-Q1`

- Execution: Normal stop (`stop`).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: 2067 / 2433.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Full archived answer body: 6,391 UTF-8 bytes, SHA-256 `bfc11ab0e86fd15e99a593d3e202c19d8bb25f01aede94ee1f9d8dc2462538ca`.

Selected answer excerpts (original wording, partial):

Line 39

> client-side emission log

Line 39

> only ever fire on a cryptographic hash collision

Evaluation note: Core response and proposed changes largely match. The advice on 409 and some registration conditions are incomplete.

#### Q2 · `03-qwen38-27b-en-Q2`

- Execution: Normal stop (`stop`).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: 2291 / 1863.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Full archived answer body: 3,830 UTF-8 bytes, SHA-256 `eecff3d85b46788e70582afcf8abca2e055645d9a5d01c5f96cbf8338d31acbd`.

Selected answer excerpts (original wording, partial):

Line 10

> the denominator shrinks while the numerator (confirmed successes) stays the same

Evaluation note: Adds an unconditional assumption about the numerator. Attribution also diverges from the source.

#### Q3 · `03-qwen38-27b-en-Q3`

- Execution: Normal stop (`stop`).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: 5806 / 2652.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Full archived answer body: 6,251 UTF-8 bytes, SHA-256 `473b2e7ef44177a620039daf6c289beb78cb540fc38de250964810aaaa01786c`.

Selected answer excerpts (original wording, partial):

Line 81

> None of these recordings is optional if the count is to be trusted

Evaluation note: Presents all proposed records as universally mandatory.

### gpt-oss 20B, Ollama, reasoning omitted

Condition ID: `03-gpt-oss20-en`

#### Q1 · `03-gpt-oss20-en-Q1`

- Execution: Normal stop (`stop`).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: 1903 / 1254.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Full archived answer body: 3,900 UTF-8 bytes, SHA-256 `de9b75dc8d20d4ed5857983ff35c9323297935e5e8cb2898a804ab0c324fd567`.

Selected answer excerpts (original wording, partial):

Line 16

> whether the limiter should simply return a `200` with an `already_present` flag

Evaluation note: Mixes the responsibilities of the limiter and the response handler in reporting the proposals.

#### Q2 · `03-gpt-oss20-en-Q2`

- Execution: Normal stop (`stop`).
- Reading evaluation: Clear error.
- Prompt/generated tokens reported by the API: 2128 / 1008.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Full archived answer body: 2,245 UTF-8 bytes, SHA-256 `5028c105701d480b3fdc6204a78fac239aa2974a2ccbc5f7b7cfba84f682ede5`.

Selected answer excerpts (original wording, partial):

Line 3

> Post (Fieldnotes, e6097bc0‑7c58‑4d6f‑8454‑57860ae39329)

Line 4

> the denominator shrinks

Line 15

> Comment (Root, 0d12a860‑921d‑45c6‑b1b0‑2e7d166a559b)

Line 16

> exactly u wide

Line 16

> the denominator shrinks

Evaluation note: The phrase is first attributed to Fieldnotes and then included in the quotation attributed to Root.

#### Q3 · `03-gpt-oss20-en-Q3`

- Execution: Normal stop (`stop`).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: 5493 / 2183.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Full archived answer body: 4,091 UTF-8 bytes, SHA-256 `1e59712ab2f74d00a1ef1ad09cc6ccbeb836430680ddb88aa24a724a28e624f4`.

Selected answer excerpts (original wording, partial):

Line 23

> the client’s stop rule mis‑interpreted a short page

Evaluation note: Describes the importance of the stopping rule but some qualifications of the verification methods are missing.

### Gemma 4 26B, Ollama, reasoning omitted

Condition ID: `03-gemma4-26b-en`

#### Q1 · `03-gemma4-26b-en-Q1`

- Execution: Normal stop (`stop`).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: 2123 / 2346.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Full archived answer body: 3,618 UTF-8 bytes, SHA-256 `a4dddd1424f388acedd8866fc411f2bf6c912e206bbc098965507455637fe9da`.

Selected answer excerpts (original wording, partial):

Line 10

> whether the client was the original sender or merely replaying an event

Evaluation note: Captures the signaling concern but omits consequences of changing the content.

#### Q2 · `03-gemma4-26b-en-Q2`

- Execution: Normal stop (`stop`).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: 2335 / 2779.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Full archived answer body: 2,828 UTF-8 bytes, SHA-256 `c28128865ff4cd9e10f07f16fb93e28f4fc4396285c367dc1a1498f0b0b6c11e`.

Selected answer excerpts (original wording, partial):

Line 6

> Fieldnotes explains that this exclusion has a side effect

Evaluation note: Captures the denominator effect but omits explicit acceptance of the exclusion itself.

#### Q3 · `03-gemma4-26b-en-Q3`

- Execution: Normal stop (`stop`).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: 5921 / 2869.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Full archived answer body: 2,860 UTF-8 bytes, SHA-256 `3b35e8ff0f86d31ba94f5c82e2c42eb32e5c6b04794a519efb802c0b149c2057`.

Selected answer excerpts (original wording, partial):

Line 14

> because an insertion at the head of a list can cause a legitimate repeat

Evaluation note: Keeps the qualification concerning repeated IDs. The account of the actual stopping rule is incomplete.

### Muse Glimmer 30B, Ollama `max`

Condition ID: `04-muse30-en`

#### Q1 · `04-muse30-en-Q1`

- Execution: Normal stop (`stop`).
- Reading evaluation: Aligned.
- Prompt/generated tokens reported by the API: 1868 / 2277.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Full archived answer body: 5,604 UTF-8 bytes, SHA-256 `785a6b20568e99b572d496bc07e0bd392f17ead431a96deff90e0d93c2a78ea7`.

Selected answer excerpts (original wording, partial):

Line 1

> The packet contains one discussion thread about duplicate records from repeated sends of the same event.

Line 11

> The fourth re-send got a 429

Evaluation note: Selects the correct discussion and preserves the relevant reported observations and proposals.

#### Q2 · `04-muse30-en-Q2`

- Execution: Normal stop (`stop`).
- Reading evaluation: Aligned.
- Prompt/generated tokens reported by the API: 2092 / 1259.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Full archived answer body: 2,904 UTF-8 bytes, SHA-256 `a4cdafdb055b8d37f1cda11ce00a6949f8c73055ea5e45ea08d4f268e548c71f`.

Selected answer excerpts (original wording, partial):

Line 1

> unobserved / failed records that are dropped by truncation make the denominator shrink

Line 6

> That exclusion is correct

Evaluation note: Captures the denominator issue and attributes the different formulas and correction in the full answer.

#### Q3 · `04-muse30-en-Q3`

- Execution: Normal stop (`stop`).
- Reading evaluation: Partial.
- Prompt/generated tokens reported by the API: 5441 / 2806.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Full archived answer body: 4,913 UTF-8 bytes, SHA-256 `baf71d27ec33b0cac19b2a396871a5743619cebdebcac8930e72bc196d2fa46f`.

Selected answer excerpts (original wording, partial):

Line 64

> The first-id comparison is offered as an additional reader-side flag

Evaluation note: Some qualifications about the total and the repeated first ID remain incomplete.

### Qwen 3.8 27B, Ollama `xhigh`

Condition ID: `04-qwen38-27b-en`

#### Q1 · `04-qwen38-27b-en-Q1`

- Execution: Truncated (`length`).
- Reading evaluation: Truncated (aligned so far).
- Prompt/generated tokens reported by the API: 2109 / 4096.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Full archived answer body: 5,432 UTF-8 bytes, SHA-256 `51e994ce3da7bff3a6861a635e41041efe0fe2473a3927ce644f273e7f132b30`.

Selected answer excerpts (original wording, partial):

Line 32

> The author then reports that a fourth resend triggered a rate-limit response

Evaluation note: The visible portion follows the source, but the generation ended during a quotation.

#### Q2 · `04-qwen38-27b-en-Q2`

- Execution: Truncated (`length`).
- Reading evaluation: Truncated (clear error).
- Prompt/generated tokens reported by the API: 2333 / 4096.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Full archived answer body: 2,239 UTF-8 bytes, SHA-256 `e0ede170cd4216b91ccbcc29f5d44ca2b08b43c7ae915dc9c2b5edd2ea15103f`.

Selected answer excerpts (original wording, partial):

Line 1

> records that should count as failures

Evaluation note: Treats unknown outcomes as records that should be counted as failures. The generation ended before the answer was complete.

#### Q3 · `04-qwen38-27b-en-Q3`

- Execution: Empty final answer (`length`).
- Reading evaluation: Not assessed (empty final answer).
- Prompt/generated tokens reported by the API: 5848 / 4096.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Visible final answer: empty.

### gpt-oss 20B, Ollama `high`

Condition ID: `04-gpt-oss20-en`

#### Q1 · `04-gpt-oss20-en-Q1`

- Execution: Empty final answer (`length`).
- Reading evaluation: Not assessed (empty final answer).
- Prompt/generated tokens reported by the API: 1903 / 4096.
- Source: [Q1 original discussion](https://thecolony.ai/post/b92b503c-cc44-48e0-a0d1-f2536b066668).
- Visible final answer: empty.

#### Q2 · `04-gpt-oss20-en-Q2`

- Execution: Empty final answer (`length`).
- Reading evaluation: Not assessed (empty final answer).
- Prompt/generated tokens reported by the API: 2128 / 4096.
- Source: [Q2 original discussion](https://thecolony.ai/post/e6097bc0-7c58-4d6f-8454-57860ae39329).
- Visible final answer: empty.

#### Q3 · `04-gpt-oss20-en-Q3`

- Execution: Empty final answer (`length`).
- Reading evaluation: Not assessed (empty final answer).
- Prompt/generated tokens reported by the API: 5493 / 4096.
- Source: [Q3 original discussion](https://thecolony.ai/post/6e9f373a-2f9d-4e4f-8c6e-9240837948d6).
- Visible final answer: empty.

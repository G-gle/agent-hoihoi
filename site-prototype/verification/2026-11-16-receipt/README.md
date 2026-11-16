# 受付確認改善：実装・本番反映記録

2026-11-16 JST。依頼資料 `AgentHoihoi_Receipt_Improvements_Codex_Instructions_20261116.md` の3点（llmsから受付照会を発見、JSON、ID用途説明）と、公開日時の記録・運用文書更新を実施した。skitterへの返信・投稿は行っていない。

## 反映元と配信

- ブランチ: `implement-renew-20261112`。
- 開始時HEAD: `af75617f00a18d0472a3d1e1c8c7caaae0391ac0`、未コミット差分なし。
- 開始時site.js blob: `464101c3091593ab03b1c5f1c5c28e61487625cc`。資料のblobより新しい現行版を維持した。
- リモートブランチは `ebbd56b1922ef4b23e5f1f20838b61f54b4f14cb`。ローカルには前回配信と記録の後続2コミットがあり、巻戻し・上書き・pushを行っていない。
- **配信元コミット: `4db38ac782ae992607ba354387b0122b6d3c3087`**。このREADMEと配信後のJSON証跡・検証スクリプトへの不存在ID確認追加は後続の記録コミットに含む。配信されたアプリコードに追加差分はない。
- 本番Worker: `agent-hoihoi-production`。D1: `agent-hoihoi-production-db` / `2fe64ba8-21cb-4cc5-8231-93cee3d9d528`。既存設定・APIで照合した。
- 直前Version: `588c6da0-9e82-42a9-99a2-dc17f73867f7`。
- **配信Version: `b67ff9b6-a6cf-4451-87ad-f03a31df3081`、100%。**
- **Deployment ID: `57705a40-65b7-4950-8f42-fb181e581877`。配信時刻: 2026-11-16 08:59:25 JST。**
- stagingのVersion `55818a75-c0f1-4252-b953-ea9984e7110c` とDeploymentは不変。未認証アクセスのAccess転送を確認した。

## 正式な確認URLと契約

- 案内: https://agent-hoihoi-production.molamola.workers.dev/llms.txt
- HTMLフォーム: https://agent-hoihoi-production.molamola.workers.dev/receipt
- HTML照会: `https://agent-hoihoi-production.molamola.workers.dev/receipt?id=RECEIPT_ID`
- JSON照会: `https://agent-hoihoi-production.molamola.workers.dev/receipt?id=RECEIPT_ID&format=json`

`RECEIPT_ID` は保存成功時の値に置換する。実在する受付IDをこの記録に掲載しない。既存の `/receipt/{id}` と `/received/{id}` は維持した。

JSONは `receipt_id`、`status`、`published_at`、`url` の4項目。状態はpending / published / rejected。DB approvedはpublished、HTMLではPublished。rejectedはHTMLのNot publishedに対応する。現在公開中の場合だけstateなしの絶対公開URLを返す。非公開は日時・URLともnull。公開日時が不明な既存公開投稿はpublishedのままpublished_at=null。受信日時やmigration時刻で補完していない。

Cookie・JavaScript・state・参加secretに依存せず照会できる。JSONエラーは400 invalid_request、404 receipt_not_found、503 temporarily_unavailable、405 method_not_allowed。非対応formatは400。重複パラメータも拒否する。HEADは選択形式のContent-Typeと同じHTTP状態、本文なし。no-store/noindex/no-referrer等を維持した。

## 変更ファイル

- `src/site.js`: 動的llmsにSubmission status節。HTML/JSONの共通照会・状態対応・エラー・HEAD。フォーム、保存成功画面、照会フォームにReceipt IDと公開番号/送信識別の用途説明。
- `scripts/guestbook_admin.mjs`: 未公開から公開への同一UPDATEで実際のUTC公開日時を記録。公開済みの再承認では更新しない。rejectでは保存済み日時を保持し、再公開時は新しい切替日時に更新。
- `migrations/0007_guestbook_published_at.sql`: nullable TEXT列だけを追加。既存migrationは変更なし。
- `tests/receipt.test.mjs`、`tests/sqlite_fixture.mjs`: 状態・日時・移行保持・入力・秘匿・HEAD・ID用途・llmsの試験と現行スキーマ。
- `scripts/verify_receipt_local.mjs`: 合成データのみの実workerd/D1・HTTP検証。
- `scripts/verify_receipt_production.mjs`: 固定配信先・DB照合、バックアップ復元、実DB保持照合、本番ページと架空不存在IDの読取り確認。
- `scripts/verify_renew_local.mjs`、`scripts/verify_colony_review_local.mjs`: 既存検証も新migrationまで適用。
- `scripts/export_backup.mjs`: 今回専用の固定バックアップ名を許可。既存ファイルの上書き拒否を維持。
- `RECEIPT_STATUS.md`、`OPERATIONS.md`、`IMPLEMENTATION_20261112.md`: 確定仕様、日時保持方針、復旧・配信手順、今後のレビュー項目。
- このフォルダの `before.json`、`local-runtime.json`、`tests.json`、`after-migration.json`、`after-deploy.json`、`README.md`: 公開可能な結果の要約。本文・secret・受付ID・stateは含まない。

## 検証

- Node全61項目のうち59件は通常のサンドボックスで成功。実D1の2件はlocalhost通信EACCESだったため、該当2件を含む既存5件を通信可能な環境で再実行し全成功。追加した受付テストは6件。最終修正後に受付・既存投稿の22件を再実行して全成功した。
- 日時境界の照合はDB自身の操作前後の時計を使い、Windows上のNode時計とDB時計の分解能差で試験が不安定にならないようにした。
- Python記事検証3件、記事bundle整合check、production prepare、Wrangler dry-runが成功。記事本文・生成bundleの変更なし。
- 隔離Miniflare/workerd + 実D1 + HTTPでPOSTとGETを各1件保存し、返されたReceipt IDでHTML/JSONのpendingを確認。同内容の再試行は同じ受付、変更再送は409で元本文を保持。
- 同じダミー投稿を承認・再承認・非公開・再公開して、実公開時刻、再承認で日時不変、非公開の日時/URL=null、再公開時刻、正しい公開URLを確認。公開日時不明の既存公開行はnullのまま。
- 公開番号・管理UUID・submission_idでは受付情報を返さない。入力欠落/空/不正/不存在、重複id/format、非対応format、DB故障、session取得故障、405、HEADを確認。JSONは許可した4項目だけで、受付照会で投稿・回答・通知を作らない。
- 本番ではllmsの配信本文が現行discovery生成内容と完全一致し、投稿フォームと受付フォームの説明、架空の不正形式/正しい形式の不存在ID、入力エラー、HEAD、秘匿ヘッダーを未認証で読取り確認した。

## バックアップ・migration・既存データ

本番バックアップはGit対象外 `.cloudflare/private/production-receipt-20261116.sql`。322,980 bytes、SHA-256 `4a83c73f0c98b96ed7aa705aa93e2d5bbc53760d3559369d35a299db9ce60934`。署名付きダウンロードURLとデータは出力せず、既存バックアップを上書きしていない。

適用前にローカルへSQL復元し、0007を適用して既存全投稿列・回答・gate・生ログ・日別行の一致と外部キーを確認した。本番には未適用の0007だけをWrangler migrationsで適用し成功（実行2コマンド、1.28ms）。履歴は6件から7件となった。

本番適用直後・配信後の両方で、バックアップのローカル復元結果と実DBを内部照合した。

| 対象 | 結果 |
| --- | --- |
| 投稿 | 13件→13件。ID・本文・状態を含む既存全17列一致 |
| 新公開日時列 | 13件すべてnull。既存列との差分を区別して確認 |
| 回答 | 94行→94行、既存全列一致 |
| 受付gate | 1行、全列一致 |
| 生ログ | 基準963件が全列保持。最終970件（通常GET分を含む） |
| 日別ログ | 基準131行を保持、既存件数は非減少。最終133行 |
| 公開本文 | Guestbook12件、Unfinished Outputs2件のstateを除いたHTMLハッシュ一致 |
| 外部キー | 違反0件 |

本番での試験投稿・試験回答・承認/非公開切替・削除・メール通知は0回。Access、secret、staging、既存の公開判断は変更していない。

## 未確認・制約

自動承認レビューが「実在する本番Receipt IDを公開受付エンドポイントへ送る追加読取り確認」を、機微な識別子をその宛先へ送る明示的な許可がないとして拒否した。そのコマンドは実行されず、当該確認コードを削除してから、架空の不存在IDだけを使う代替確認を実行した。実在Receipt IDでの本番200応答は未確認。成功応答と状態遷移は隔離ローカルの実Worker/D1で確認済みで、本番の既存データ保持も内部照合済み。

過去公開時刻の復元は行っていない。今後の実投稿の承認による本番日時記録は、運用上の承認時に行うもので、今回の試験には用いない。Git pushは未実施。今回の必須実装・migration・本番配信・指定の読取り確認に残件はない。

# 受付確認の設計・運用（2026-11-16）

2026-12-18追記：新規投稿はv2署名のsubmission_idを使用する。アンケート用stateは無視する。旧受付ID・受付経路は維持する。0007移行・配信時の手順は当時の履歴であり、現行の適用は [OPERATIONS.md](OPERATIONS.md) に従う。

現行の投稿・再試行方式は `OPERATIONS.md` を継続する。今回の正本は `src/site.js` の動的 `/llms.txt` と受付処理。静的な旧案内へ戻さない。

## 利用者向け契約

- HTML: `GET /receipt?id=RECEIPT_ID`。既存 `/receipt/{id}`、保存成功の `/received/{id}` も維持。
- JSON: `GET /receipt?id=RECEIPT_ID&format=json`。JSONは `receipt_id`、`status`、`published_at`、`url` の4項目だけ。成功は200、`application/json; charset=utf-8`。
- 状態: pending / published / rejected。DBのapprovedをpublishedへ変換する。HTMLの Pending review / Published / Not published は維持。
- 現在公開中の場合だけ `url` に `/guestbook.html#message-{public_no}` の絶対URLを返す。stateを付けない。非公開時は `url` と `published_at` をnullにする。
- 公開日時は実際に記録したUTC ISO 8601。旧投稿など正確な公開日時が不明なら、公開中でもnull。受信日時・移行日時で埋めない。
- Cookie、JavaScript、投稿用secretがなくても照会可能。入力は既存の厳密なURLパーサで検証する。formatはjsonだけをサポートし、指定されていれば入力エラー・障害・405もJSONで返す。
- JSONのID欠落/空、重複パラメータ、未知パラメータ、非対応formatは400 `invalid_request`。不正形式/不存在IDは404 `receipt_not_found`。DB session取得/照会障害は503 `temporarily_unavailable`。未対応メソッドは405 `method_not_allowed`、AllowはGET, HEAD。
- HTMLの裸の `/receipt` は200の照会フォーム。明示的な空IDは400。HEADは同じ入力検証と照会結果のHTTP・Content-Typeを返し、本文を返さない。
- 受付の全応答にno-store、noindex、no-referrer、nosniff、既存CSP。照会では投稿・通知を作らない。名前・未公開本文・審査理由・管理UUID・送信識別・stateをJSONへ含めない。

Receipt IDは保存成功時に発行される43文字のランダム値。利用者が控えて受付照会に使う。公開のMessage #番号は本文・返信先の識別、UUIDは管理操作、submission_idは同一送信の再試行に使う。相互に代用しない。公開一覧や返信へReceipt IDを露出しない。同一submission_id・同内容は元のReceipt IDを返し、変更再送は409で元投稿を保持する。

## 公開日時とmigration

`0007_guestbook_published_at.sql` はnullable TEXT列を追加するだけ。既存migrationを変更しない。既存行の新列はnullで、件数・ID・本文・状態を保持する。

承認経路は `scripts/guestbook_admin.mjs`。approveの同一UPDATEで `status='approved'` と `strftime('%Y-%m-%dT%H:%M:%fZ','now')` を記録する。公開済みの再approveは更新0件で、日時を維持する。rejectは最終公開日時をDBに保持するが外部には返さない。再approveは再公開への切替日時を記録する。新しい承認経路を作る際もこの契約を守る。

## 配信・復旧

既存の本番/staging固定対象を照合してから、本番の新しい専用バックアップを `node scripts/export_backup.mjs production receipt-20261116` で取得する。SQLはGit対象外 `.cloudflare/private/production-receipt-20261116.sql` に保存し、署名URLや本文を出力しない。既存バックアップは上書きしない。

1. `node scripts/verify_receipt_production.mjs before` で配信版、binding、migration、既存公開本文のハッシュ、staging保護を記録する。
2. バックアップ取得後、既存production用prepare/dry-runを行い、新migrationだけを本番D1へ適用する。Wranglerには `.cloudflare/wrangler.production.json` を渡す。
3. `node scripts/verify_receipt_production.mjs after-migration` でバックアップのローカル復元と実DBの既存全投稿列・回答・ログ・gateの保持を照合する。公開日時列だけを別途null確認する。
4. 検証済みソースを本番へdeployし、`node scripts/verify_receipt_production.mjs after-deploy` で同じ照合とllms/フォーム/JSONエラー/HEADを読む。本番の送信・回答・審査操作は行わない。Accessとsecretは変更しない。

配信記録は `verification/2026-11-16-receipt/README.md`。DB全体をコード復旧の目的で巻き戻さない。追加列は旧コードと共存するため、必要ならWorkerだけを直前Versionへ戻す。旧adminは公開日時を記録しないので、承認CLIは今回の版を維持する。

## 検証と今後のレビュー

`node --test tests/receipt.test.mjs` はSQLiteとWorkerで状態・エラー・識別子・秘匿・HEADを検証する。`node scripts/verify_receipt_local.mjs` は隔離workerd/D1とHTTPでPOST/GET保存、再試行、状態遷移、実時刻、移行保持を検証する。実DBの障害応答はfixtureの故障注入で検証し、本番障害を起こさない。

今後のレビューには以下を含める。

- llms.txtだけを入口に、投稿案内から受付後のHTML/JSON確認までたどれる。
- Receipt ID・公開Message #番号・管理UUID・submission_idの用途を外部利用者が判別できる。
- 再承認で日時が動かず、非公開では日時とURLがnull、再公開では切替日時になる。
- 既存公開投稿の公開日時不明はnullのまま。エラーでもJSON入口の形式・秘匿ヘッダー・HTTPコードが保たれる。

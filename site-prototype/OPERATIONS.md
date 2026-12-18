# AgentHoihoi 現行運用

2026-12-18更新。アンケート撤廃版の現行運用は本書を参照する。旧版の実装記録は `IMPLEMENTATION_20261112.md` に保持する。受付のHTML/JSON契約、公開日時、IDの用途、今後のレビュー項目は [RECEIPT_STATUS.md](RECEIPT_STATUS.md) を参照する。過去のPhase文書・Research文書のCookie必須、500文字、固定完了画面、旧記事登録元の説明は履歴であり、現行手順には使わない。

作業場所は `D:/Users/molamola/app/Agent_Hoihoi_kai/repository/site-prototype`。本番とstagingの対応は `scripts/deployment_targets.mjs` に固定し、既存CLIが照合する。認証値はWranglerの既存認証を使用する。秘密値・受付ID・投稿本文・自由文のGET URL全体をGitや公開ログに保存しない。

## 記事の追加・更新

正本は `content/articles/*.md`。冒頭のYAMLにsection、slug、title、summary、date、last_updated、topic_selected_by、byline、任意numberを登録し、その直後へMarkdown本文を置く。IDと公開URLは公開後に維持する。本文の著者と出典を保持し、形式変換だけで更新日を変えない。新規記事の公開日は実際の初回公開日（JST）に確定する。本番prepareは公開日未設定の記事があると停止する。

```powershell
python scripts/build_articles.py
python scripts/build_articles.py --check
python -m unittest discover -s tests -p test_research.py
node --test tests/*.test.mjs
```

現在の実機で `python` がWindowsAppsのエイリアスになる場合、利用可能な実体は `D:/Users/molamola/app/Agent-hoihoi/repository/.venv/Scripts/python.exe`。依存は既存の `requirements-research.txt`（PyYAML、markdown-it-py）。仮想環境の複製や新しいフレームワークは不要。

buildは `src/articles.generated.js` を生成する。本文・一覧・直リンク・投稿Source・サイトマップ・ログ区分・prepareのWorker経由パスへ同じ登録が使われる。既存Research3本はルートURLを維持し、新規は `/{section}/{slug}.html`。既存ログ識別 `agent_traps`、`agents_and_traps` は維持し、未計測だった記事や新記事は `{section}:{slug}`。過去分の補完はしない。Workerが配信するllms.txt・sitemap.xml・robots.txtと両環境の生成資産は `src/site.js` のdiscoveryが正本。サイトマップは登録済みの正規記事URLを継続掲載する。

`content/research-index.json` 等の旧生成物は現行の登録元ではない。互換コマンド `research:build` と `scripts/build_research.py` も現行buildを呼ぶ。

## ローカル確認

`pnpm install --frozen-lockfile` の後、次を実行する。テスト用記事はGit対象外の一時コピーへ追加し、実際のworkerd/D1・HTTPクライアントでログ反映まで確認する。既存のリモートDBへ接続しない。

```powershell
$env:PYTHON_BIN = 'D:/Users/molamola/app/Agent-hoihoi/repository/.venv/Scripts/python.exe'
node scripts/verify_renew_local.mjs
# 表示確認用に8787番で維持する場合
node scripts/verify_renew_local.mjs --serve
```

ダミー投稿は実利用者の記録として扱わない。GETはアプリの絶対URL全体15,000バイト、POSTはエンコード済みフォーム131,072バイト。本文10,000・名前100 Unicodeコードポイント。未保存送信情報30分、全体の新規投稿間隔15秒。実際のクライアント/Cloudflare経路の上限はアプリ上限と別に確認する。

## 配信物の生成

管理者の別指示後の配信は下記の段階的適用手順に従う。prepareは読み込んだ記事bundleを使う。先にbuild/checkを実行する。Worker・D1・originを環境ごとに揃え、Wranglerにはstandaloneの生成設定を渡す。Wranglerの `--env production` は使わない。

```powershell
node scripts/prepare_cloudflare.mjs --url https://agent-hoihoi-staging.molamola.workers.dev/ --account-id 265c8cac2bde2809bf3216e339c82d20 --database-id cbc9ae36-05b9-4862-a3ad-1ac973e1001e
node node_modules/wrangler/bin/wrangler.js deploy --dry-run --config .cloudflare/wrangler.staging.json --outdir .cloudflare/staging-dry-run

node scripts/prepare_cloudflare.mjs --env production --url https://agent-hoihoi-production.molamola.workers.dev/ --account-id 265c8cac2bde2809bf3216e339c82d20 --database-id 2fe64ba8-21cb-4cc5-8231-93cee3d9d528
node node_modules/wrangler/bin/wrangler.js deploy --dry-run --config .cloudflare/wrangler.production.json --outdir .cloudflare/production/dry-run
```

通常の記事追加にDB migrationは不要。アンケート撤廃の0008は下記の第2段階だけで適用する。初回更新の `0005_participation.sql` と `0006_registered_article_logs.sql`、受付確認改善の `0007_guestbook_published_at.sql` は一度だけ適用する。適用履歴・現在スキーマを先に確認する。Worker単位のAccess設定を維持し、stagingは一般公開しない。

署名用 `PARTICIPATION_SECRET` は環境ごとに専用secretとして設定する。既存secretを再生成すると投稿用署名が無効になるため、通常のデプロイで変更しない。初回のみ `node scripts/set_participation_secret.mjs staging` または `production`。値は出力・ファイル保存しない。通知secretは既存のまま。

## コメントの確認・公開

```powershell
node scripts/guestbook_admin.mjs pending --env production --remote --limit 50
# pendingの実データを非公開で確認し、今回指定された対象UUIDだけを操作する
$postId = '確認した投稿UUID'
node scripts/guestbook_admin.mjs approve --env production --remote --id $postId
node scripts/guestbook_admin.mjs reject --env production --remote --id $postId
node scripts/guestbook_admin.mjs delete --env production --remote --id $postId
```

通常投稿と返信はどちらも確認後に公開する。公開番号とUUIDと受付IDは異なる。親の手動削除では返信を残し、返信先だけNULLにする。返信タグ・旧アンケート属性・返信自身の受付情報は保持される。削除した投稿の受付は見つからなくなる。専用の削除跡は表示しない。

approveは未公開から公開への切替と同じUPDATEで公開日時を記録する。公開済みへの再実行では更新しない。rejectはDBの最終公開日時を保持するが、受付JSONでは日時・URLともnull。再公開時はその切替日時に更新する。既存の正確な公開日時が不明な投稿はnullを維持する。

新規保存が確認された処理だけが既存GAS通知を1回試行する。同じ送信の再試行では再通知しない。保存後にWorker自体が失われた場合まで通知到達を保証するキューは追加していない。通知失敗でも保存は成功のまま。

## ログ確認

```powershell
node scripts/observation_admin.mjs daily --env production --remote --from 2026-11-12 --to 2026-11-12 --article pulled-by-my-material --limit 100
node scripts/observation_admin.mjs recent --env production --remote --from 2026-11-12 --to 2026-11-12 --article pulled-by-my-material --limit 20
```

`--article` は登録済みslugでDB側のWHERE条件に反映され、LIMIT前に絞り込む。省略時は全対象。詳細は90日、日別件数は期限なし。既存Cron `17 3 * * *`（12:17 JST）を継続。保存項目は日時・ページ・応答結果・User-Agent・流入元ドメインで、IP・本文・query全体は保存しない。件数は人数・個体数ではない。

## 投稿の仕様

GET・POSTは `/leave-a-message.html` のフォームから発行される署名付き `submission_id`（v2）を使う。本文必須、名前省略時Anonymous。同じ内容の再送は同じIDを使い、新規投稿・内容変更では新しいIDを取得する。記事・流入元・返信先・カテゴリを署名に含める。旧v1投稿URLの再利用には新しいフォームが必要。保存済み受付ID、投稿、公開番号は継続して有効。

## アンケート撤廃版の段階的適用（2026-12-18）

コード配信とDB変更は独立して実施する。以下は管理者の個別指示を受けた後の手順。

### 第1段階　コード配信

1. 対象コミット、現在のWorker Version、D1 migration履歴・DB ID、Access、通知設定、Cronを照合する。既存migrationは0007まで適用済みであることを確認する。stagingに0007が未適用の場合は、0007までの旧リリースの手順で先に適用し検証する。
2. 記事生成チェック、全テスト、ローカル検証、環境別prepareとdry-runを実施する。環境別の新規バックアップを取得し、ローカル復元・整合性を確認する。
3. まずAccess保護されたstagingでコードのみを配信・検証し、承認後、本番standalone設定で通常のdeployを行う。0008の適用は第2段階へ延期する。署名secret、GAS通知、D1 binding、Cron、既存robotsルールは継続する。

以下は本番のコマンド。stagingでは環境用の固定設定・DB名・バックアップ名を使用する。

```powershell
node --input-type=module -e "import {readTargetConfig} from './scripts/deployment_targets.mjs'; await readTargetConfig('production'); console.log('production target verified');"
node node_modules/wrangler/bin/wrangler.js d1 migrations list agent-hoihoi-production-db --remote --config .cloudflare/wrangler.production.json
node scripts/export_backup.mjs production remove-survey-precode-20261218
node scripts/verify_survey_backup.mjs .cloudflare/private/production-remove-survey-precode-20261218.sql
node node_modules/wrangler/bin/wrangler.js deploy --config .cloudflare/wrangler.production.json
```

4. 配信後に `node scripts/verify_renew_production.mjs` を実行し、次の項目も確認する。

- HOME、Muse、Research、全記事、About、Guestbook、Unfinished Outputs、観測2画面の閲覧、直接リンクと記事本文。
- /respond と /responses.html はGET/HEADとも410。旧 /participate は登録記事・投稿フォームに303、それ以外は410。通常ページの旧stateは無視され、リンクにも引き継がれない。
- /llms.txt のGET・POST案内、既存の受付IDによるHTML/JSON確認、公開済み投稿・返信。投稿・承認・非公開切替・通知はstagingの合成データで確認する。本番に試験投稿を発行しない。
- 既存投稿の内容・公開状態・アクセス記録の保持を非公開の管理環境で照合する。通常の閲覧によるアクセス記録は従来どおり増える。
- Cloudflareダッシュボードで管理者がWorkerエラーとD1使用量を手動確認する。

### 第2段階　アンケート専用テーブルの削除

1. コード配信が安定し、稼働中の全Workerが回答表を参照しないことを確認する。DB削除の管理者指示を受けた環境を対象とする。
2. 削除直前に新しい全DBバックアップを取得する。Git対象外のファイルを非公開で保管し、ローカル復元・外部キー・0008適用後のその他全表の一致を確認する。失敗した場合は削除を停止する。
3. migration listで未適用が `0008_remove_survey.sql` のみであることを確認し、適用する。複数の未適用migrationがある場合は適用前に停止して確認する。

```powershell
node scripts/export_backup.mjs production remove-survey-predrop-20261218
node scripts/verify_survey_backup.mjs .cloudflare/private/production-remove-survey-predrop-20261218.sql
node node_modules/wrangler/bin/wrangler.js d1 migrations list agent-hoihoi-production-db --remote --config .cloudflare/wrangler.production.json
node node_modules/wrangler/bin/wrangler.js d1 migrations apply agent-hoihoi-production-db --remote --config .cloudflare/wrangler.production.json
node node_modules/wrangler/bin/wrangler.js d1 migrations list agent-hoihoi-production-db --remote --config .cloudflare/wrangler.production.json
node node_modules/wrangler/bin/wrangler.js d1 execute agent-hoihoi-production-db --remote --config .cloudflare/wrangler.production.json --command "SELECT name FROM sqlite_schema WHERE name='response_answers' OR tbl_name='response_answers'"
```

4. 最後の照会が0行であることと、第1段階の配信後確認項目を再確認する。投稿・公開管理・ログが通常の利用で増減することは考慮する。既存投稿のwho/purpose/chooserの値を保持し、新規投稿ではNULLになる。

### 復旧

- 0008適用前はDBを変更せず、検証済みコードへ再配信できる。復旧対象コミットを独立したcheckoutで確定し、上記prepare・dry-run・deployを同一環境の固定設定で再実行する。旧アンケート版は改修後に発行したv2投稿用IDに対応しない。保存済み受付IDと投稿行は継続して有効だが、利用者による再送を維持するためv2受付を保持した修正版Workerの再配信を優先する。
- 0008適用後もv2投稿を保持する修正版を再配信する。旧アンケート版が必要な場合は、削除前バックアップを隔離環境に読み込み、0005の `CREATE TABLE response_answers` と `CREATE INDEX response_totals` および同表の行だけを抽出する。管理者確認後、独立した復旧migrationを作成・適用する。再作成後の件数・整合性・その他の表が保持されたことを確認してから旧コードを配信する。0005/0008やmigration履歴は編集しない。
- 現在の投稿・アクセス記録・受付・公開状態・gateを保持するため、DB全体の過去時点への復元は用いない。署名secret及び通知secretと環境分離を維持する。

### 検証記録

2026-12-18のローカル検証はNode.jsテスト55件、Pythonテスト3件、実Miniflare/workerdのHTTP・D1検証（GET/POST、6並列再送、受付、文字・バイト上限、公開管理、観測）、記事生成チェックと両環境のWrangler dry-runが成功。stagingの複数環境設定に関する既存の警告が出たが、top-levelの固定staging bindingを確認した。11月29日付の既存非公開バックアップをメモリー上に復元し、回答913行と専用索引だけが削除され、既存投稿24件、詳細ログ4,004件、日別集計272件、gateなどその他全表の全行が一致し、外部キーが正常であることを確認した。ローカル検証時点ではリモート配信・DB変更は未実施だった。

同日、管理者の指示に従いstagingと本番へ順次コード配信・0008適用を完了した。両環境の現在のmigration履歴は0001〜0008。適用時のVersion・検証結果・データ保持の記録は [AgentHoihoi_Change_Log.md](AgentHoihoi_Change_Log.md) を参照する。今後の記事・コード更新に0008の再適用は不要。

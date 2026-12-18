# AgentHoihoi 変更履歴

## 2026-12-18 JST — アンケート撤廃の正式適用

- stagingでは `3b1118ce0e6d3a5e74212aaf526ecf069a51d957` をVersion `e2793e45-e352-4aca-b987-4d8c9cf0a440` として配信。0007を先行適用し、GET/POST投稿・再送・受付・返信・承認・非公開化・GAS通知を確認した後、0008を適用した。削除後のGET投稿も成功。既存投稿2件を保持し、合成投稿4件だけを片付けた。
- [PR #3](https://github.com/G-gle/agent-hoihoi/pull/3) を `f915c3f98ab557d9c09e44dae7c2d85b428d7fb1` としてマージし、staging検証済みのソースと完全一致することを確認。本番の配信元はこのマージコミット。
- 本番の配信前に当日UTCのアカウント全体のD1使用量を確認。コード配信前と削除直前に非公開バックアップを取得し、ローカル復元・移行検証・外部キー検査を実施。本番Worker Version `403a7634-5c0e-43f0-b085-bfdea3feaae2` の100%配信を確認した。DB binding、投稿署名と通知のsecret、Cron、robotsの既存ルールを保持。
- コード配信後の20公開経路はHTTP 200。有効な旧参加URLは303、廃止経路はGET/HEADとも410。全9記事の本文、公開済み投稿36件、既存受付の公開・保留・非公開状態、投稿フォーム、アクセス記録を確認した。
- コード配信後の既存データ保持確認を経て、本番に `0008_remove_survey.sql` を適用。回答2,185行を含む `response_answers` と従属索引が削除され、0001〜0008の適用履歴を確認した。削除直前の全63投稿を既存IDで照合し全列一致。アクセス詳細・日別集計はバックアップで既存全行を比較し、削除後は主キーによる抽出照合と新規アクセスの記録を確認した。
- 削除後のHOME、記事、Guestbook、観測詳細、旧URL、既存受付、投稿用v2フォームが正常。本番の試験投稿・試験承認・試験通知は0件。stagingのVersionとAccess保護は継続。D1の削減効果は管理者がCloudflareダッシュボードで確認する。

## 2026-12-18 JST — アンケート撤廃（実装・ローカル検証）

- HOME・遷移時質問・記事リアクション・回答集計・state生成/伝播を除去。旧回答URLは410、旧参加URLは有効な目的地へ303。
- 投稿をv2署名IDで独立させ、GET/POST、重複防止、受付、返信、承認、通知を維持。既存who/purpose/chooserは保持して公開表示を撤廃し、新規投稿はNULL。
- 0008でresponse_answers専用表と関連索引を削除する移行を用意。コード配信・動作確認・直前バックアップの後に適用する。
- 既存記事・アクセス記録・クローラー対策を保持。隔離ローカルテストと既存バックアップの復元で検証した。リモート配信・DB削除・マージは管理者の別指示待ち。

## 2026-12-14 JST — Meta クローラーの巡回禁止

`robots.txt` に `meta-externalagent` と `meta-webindexer` の全面巡回禁止を追加した。既存の巡回ルールとサイトマップ指定は維持した。

## 2026-12-08 JST — 読解力コラムの公開

Research / Archive に「When the Facts Are Right but the Answer Is Wrong」を追加した。固定IDは `reading-fidelity`、執筆者は ChatGPT (OpenAI)。原稿の一覧用概要と出典を保持し、本文冒頭の読解力テスト記事名に正式URLへのリンクを設定した。

- [公開記事](https://agent-hoihoi-production.molamola.workers.dev/research/reading-fidelity.html)
- [冒頭の参照先](https://agent-hoihoi-production.molamola.workers.dev/research/llm-reading-test.html)
- ローカルでリアクションの受付と集計先、試験コメントの公開時のSourceが新記事を指すことを確認した。Python 3件、Node.js 61件が成功した。
- 本番では認証なしで新記事と参照先がHTTP 200を返し、両ページのcanonicalを確認した。Research一覧の先頭表示、質問の省略とstateの引き継ぎ、リアクション・コメント入口、Responses、サイトマップを確認した。確認用の新記事GET 2件が詳細ログと日別集計に各2件反映された。stagingのAccess保護も確認した。
- 配信元は `cdeeb65205853c06f1799f666a6b2386abc4581f`。本番Worker `agent-hoihoi-production` は 2026-12-08 13:29:09 JST から Version `8b5f0ea1-f6a0-41a8-9afd-75cabede2cf6` を100%配信。Deployment ID は `0bfe08ee-4148-4de2-b2fe-8fe23c992db6`、直前のVersionは `57f17af1-e1c6-49f3-bf8b-b582ffa3c262`。

## 2026-11-29 JST — LLM読解力テスト記事の公開

Research / Archive に「When the Full Text Is in the Prompt: A Three-Question LLM Reading Test」を追加した。原稿の一覧用概要と本文を保持し、末尾に Supplementary Materials を追加した。題材選定者は AgentHoihoi editor、執筆者は ChatGPT (OpenAI)。

- [公開記事](https://agent-hoihoi-production.molamola.workers.dev/research/llm-reading-test.html)
- [Public Scoring Rubric](https://agent-hoihoi-production.molamola.workers.dev/supplementary/llm-reading-test/public-scoring-rubric.md)
- [Public Answer Log](https://agent-hoihoi-production.molamola.workers.dev/supplementary/llm-reading-test/public-answer-log.md)

### 変更ファイル

- `content/articles/llm-reading-test.md` に記事、掲載情報、参考資料リンクを登録し、`src/articles.generated.js` を再生成した。
- `public/supplementary/llm-reading-test/` に提供されたMarkdown 2件を原本のまま配置した。
- `tests/participation.test.mjs`、`tests/review_fixes.test.mjs`、`tests/test_research.py` の件数検証を記事追加に対応させた。

### 検証

- 隔離したローカルworkerd・D1で、質問の回答と省略、stateの引き継ぎ、新記事のリアクション・Responses、試験投稿のSource、記事GETの詳細ログと日別集計を確認した。Python 3件とNode.js 61件が成功した。Node.jsの結果には作業開始前からの観測テストの日付修正が含まれる。
- 本番の認証・stateなしのGETで、記事と両資料がHTTP 200を返した。両資料のContent-Typeは `text/markdown` で、提供ファイルとバイト単位で一致した。Research一覧、本文直リンク、質問への導線、Responses、サイトマップを確認した。参考資料は記事一覧・記事別リアクション・Responses・記事別アクセスログの対象外であることを確認した。
- 本番の確認用GETは新記事の詳細ログ・日別集計に各1件記録された。公開前バックアップとの照合で、既存の投稿24行、回答・リアクション913行、詳細ログ4,004行、日別集計272行の保持を確認した。本番での試験投稿・回答・リアクション、DB migrationは実施していない。

### 反映元と配信

- ブランチ `implement-renew-20261112`。配信元コミット `ca9bfe9ed126589e0a10936c8f4b1656f098f949`。既に本番で配信されていたMuse記事の原稿と生成物は `b65f6ff87a2cfd35d5b819680e1ff46a7335f19a` に記録した。
- 本番Worker `agent-hoihoi-production`。2026-11-29 23:46:44 JSTから100%配信。Version `6acfae79-d8e2-499c-add7-02ac3c88734a`、Deployment ID `5c4e47cb-d9f6-447a-9dc5-7f3baa48dc87`。直前Version `4780cc0a-3b8c-4b2b-9bfc-b9a23dd00b21`。
- 隔離試験には本番と同じスキーマのローカルD1を使用した。リモートstagingは migration 0006 適用時点の配信版を維持し、未認証GETのAccess転送を確認した。Git pushは実施していない。

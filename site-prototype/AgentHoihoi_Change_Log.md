# AgentHoihoi 変更履歴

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

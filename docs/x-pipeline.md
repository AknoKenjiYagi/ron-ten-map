# X Pipeline

## 目的

- X上で急増しているテーマを継続収集する
- 投稿本体と返信群を stance ごとに整理する
- 3〜5論点へクラスタリングし、web 側へ準リアルタイム反映する
- API未接続でも mock mode でデモ可能にする

## アーキテクチャ

- `web`: Next.js App Router
- `pipeline`: FastAPI
- `db`: PostgreSQL
- `redis`: queue / status 用の差し込み口
- `polling`: web は `20〜30秒` 間隔で `/api/live/issues` と `/api/live/issues/[id]` を取得

主な adapter:

- `XDataProvider`
- `TopicSeedProvider`
- `StanceAnalyzer`
- `ClusteringProvider`
- `MetricScorer`
- `PersistenceAdapter`
- `BudgetGuard`

## mock mode

`X_API_USE_MOCK=true` の場合:

- 3 topic 以上の deterministic seed を生成
- 各 topic で 20 件以上の投稿を返す
- rule-based fallback で stance を付与する
- `/replay-demo` で即座に issue payload を更新できる

確認手順:

1. `docker compose -f infra/docker-compose.yml up`
2. `http://localhost:8001/health`
3. `http://localhost:8001/status`
4. `POST http://localhost:8001/replay-demo`
5. web 側で `/api/pipeline/status` と `/api/live/issues` を確認

## live mode

`X_API_USE_MOCK=false` かつ `X_API_BEARER_TOKEN` を設定すると、`XApiClient` が有効になります。
現段階では `counts` の薄い実装のみで、full search / replies / stream は skeleton です。

## コスト抑制策

- いきなり full search しない
- 先に `count_recent_posts` で急増確認
- `hot` topic のみ recent search
- `since_id` / dedupe state を保持する前提のモデルを用意
- soft limit 超過時は deep reply fetch を止める
- hard limit 超過時は新規収集を止める

## 本番化手順

1. `PersistenceAdapter` を Postgres 実装へ差し替える
2. `XApiClient.search_recent_posts` / `search_replies_by_conversation` を実装する
3. `OpenAIAnalyzer` と cluster summarization を live provider 化する
4. Redis queue / retry / dead-letter を追加する
5. web 側 polling を SSE へ段階的に切り替える

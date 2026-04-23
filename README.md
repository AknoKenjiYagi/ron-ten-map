# 炎上中 / ron-ten-map

ニュースと X の話題を収集し、論点ごとの stance に整理して読むための公開メディア + コミュニティ MVP です。  
既存の Next.js アプリに加えて、`services/x-pipeline` として X 話題収集・分類・クラスタリングの準リアルタイム pipeline を追加しています。

## 採用前提

- Web は `Next.js App Router + TypeScript`
- 既存の issue / comment / research 画面は維持
- `services/x-pipeline` は `FastAPI + Pydantic v2 + httpx + asyncio` ベース
- `Adapter` 分離を優先
- X API / OpenAI 未設定でも `mock mode` で最後までデモ可能
- 準リアルタイム反映はまず `20〜30秒 polling`
- 将来の SSE / queue / retry / DB 本実装に差し替えやすい構成を優先

## アーキテクチャ

```text
web (Next.js)
  ├─ 公開トップ / issue 詳細 / research 画面
  ├─ /api/live/issues
  ├─ /api/live/issues/[id]
  ├─ /api/pipeline/status
  └─ mock repository fallback

services/x-pipeline (FastAPI)
  ├─ TopicSeedProvider
  ├─ XDataProvider
  ├─ StanceAnalyzer
  ├─ ClusteringProvider
  ├─ MetricScorer
  ├─ PersistenceAdapter
  └─ BudgetGuard

db (PostgreSQL)
redis
```

## 実装済みページ

- `/`
- `/issues`
- `/issues/[id]`
- `/login`
- `/mypage`
- `/me/insights`
- `/search`
- `/submit`
- `/admin/import`
- `/admin/research`

## 追加した live / pipeline endpoint

- `/api/health`
- `/api/live/issues`
- `/api/live/issues/[id]`
- `/api/pipeline/health`
- `/api/pipeline/status`
- `/api/pipeline/runs`
- `/api/pipeline/replay-demo`

## ディレクトリ構成

```text
prisma/
  schema.prisma
  seed.ts
src/
  app/
    api/
      health/
      live/issues/
      pipeline/
    issues/
    ...
  components/
    live/
    issues/
    public/
    research/
    ui/
  lib/
    adapters/
    data/
    discovery/
    live/
    ranking/
    share/
services/
  x-pipeline/
    app/
      main.py
      config.py
      contracts.py
      providers/
      services/
      jobs/
      tests/
infra/
  docker-compose.yml
docs/
  x-pipeline.md
```

## セットアップ

1. 依存インストール

```bash
npm install
```

2. 環境変数作成

```bash
cp .env.example .env.local
```

3. Prisma client 生成

```bash
npm run prisma:generate
```

4. Web を起動

```bash
npm run dev
```

5. ブラウザで確認

```text
http://localhost:3000/
```

## Docker でまとめて起動

```bash
docker compose -f infra/docker-compose.yml up
```

起動対象:

- `web`
- `db`
- `redis`
- `pipeline`

## mock mode の確認方法

以下が未設定でも動作します。

- `X_API_BEARER_TOKEN`
- `X_API_CLIENT_ID`
- `X_API_CLIENT_SECRET`
- `OPENAI_API_KEY`

このとき:

- 認証は `MockAuthProvider` fallback
- X 収集は `MockXClient`
- stance 要約は `MockAnalyzer`
- `POST /api/pipeline/replay-demo` でデモ用更新が走る
- トップページは `LiveUpdatesBar`
- issue 詳細は `LiveIssuePanel`
- admin research は `PipelineStatusCard`

### デモ手順

1. `/` を開く
2. 上部の `更新中の話題` バーを確認
3. `/issues/ai-voice-rights-controversy` を開く
4. `ライブ更新` カードで `最終更新` と `why now` を確認
5. 管理者で `/admin/research`
6. `mock replay` を押す
7. トップと issue 詳細を再表示して数値更新を確認

## live mode の有効化方法

`.env.local` で以下を設定します。

```bash
X_API_USE_MOCK="false"
X_API_BEARER_TOKEN="..."
OPENAI_API_KEY="..."
OPENAI_ANALYZER_MODEL="gpt-4.1-mini"
```

現段階では `XApiClient` は counts 入口の skeleton が中心で、full search / replies / stream は今後の本番化手順に含めています。

## 環境変数

### web / pipeline 共通

- `DATABASE_URL`
- `REDIS_URL`
- `APP_URL`
- `OPENAI_API_KEY`
- `OPENAI_ANALYZER_MODEL`
- `X_API_BEARER_TOKEN`
- `X_API_CLIENT_ID`
- `X_API_CLIENT_SECRET`
- `X_API_USE_MOCK`

### auth / web

- `NEXTAUTH_URL`
- `NEXTAUTH_SECRET`
- `X_CLIENT_ID`
- `X_CLIENT_SECRET`
- `LINE_CLIENT_ID`
- `LINE_CLIENT_SECRET`
- `MOCK_AUTH_ENABLED`
- `MOCK_AUTH_DEFAULT_ROLE`
- `ADMIN_EMAILS`

### pipeline

- `PIPELINE_ENABLE_COUNTS`
- `PIPELINE_ENABLE_SEARCH`
- `PIPELINE_ENABLE_STREAM`
- `PIPELINE_POLL_SECONDS`
- `PIPELINE_MAX_TOPICS`
- `PIPELINE_MAX_POSTS_PER_TOPIC`
- `PIPELINE_REPLY_DEPTH_LIMIT`
- `PIPELINE_BUDGET_SOFT_LIMIT`
- `PIPELINE_BUDGET_HARD_LIMIT`
- `PIPELINE_URL`

## コスト抑制策

- いきなり post 本体を大量取得しない
- 先に recent counts で急増を確認
- 閾値超過 topic だけ recent search に進む
- 返信取得は hot topic のみ
- `since_id` / dedupe state 用のモデルを用意
- soft limit 超過で deep reply fetch 停止
- hard limit 超過で新規収集停止

## 追加した主な data model

- `TopicSeed`
- `CandidateTopic`
- `TopicQueryState`
- `RawPost`
- `PostThread`
- `ThreadEdge`
- `PostAuthorSnapshot`
- `StanceAssignment`
- `CollectionRun`
- `BudgetUsageSnapshot`

既存の `IssueMetricSnapshot` / `IssueDiscoveryLog` / `SourceQueryLog` と併用します。

## Web 反映

- `/api/live/issues` でトップ向け live summary を返す
- `/api/live/issues/[id]` で issue detail の live metrics を返す
- `/api/pipeline/status` で current mode / budget / candidate topic を返す
- UI は `25秒 polling`
- pipeline 未起動時は web 側 repository の mock live fallback を返す

## リサーチ連携

- `AnswerEvent.signalType` に `x_topic_reaction` を追加
- `IssueMetricSnapshot` を live / research 両方で共有
- `/me/insights`, `/admin/research` の既存注記と少数セグメント閾値は維持

## テスト

実行:

```bash
npm test
npm run lint
npm run build
```

含まれるもの:

- scoring unit tests
- mock analyzer fallback tests
- dedupe / since_id / budget guard tests
- web live endpoint tests

Python 側は skeleton test を `services/x-pipeline/app/tests` に追加しています。

## X API 未接続時の挙動

- Web 側は既存 mock repository を使う
- live endpoint は mock live data を返す
- pipeline 側は `MockXClient` / `MockAnalyzer` を使う
- `replay-demo` で deterministic update が入る

## 今後の本番化手順

1. `XApiClient.search_recent_posts` / `search_replies_by_conversation` を本実装
2. `PersistenceAdapter` を Postgres 実装へ差し替え
3. Redis queue / retry / dead-letter を導入
4. OpenAI cluster summarization を live 化
5. filtered stream / SSE / advanced ranking を段階追加

詳しくは [docs/x-pipeline.md](/Users/yagikenji/projects/ron-ten-map/docs/x-pipeline.md) を参照してください。

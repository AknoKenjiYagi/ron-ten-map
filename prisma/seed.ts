import { PrismaClient, CommentStatus, ImportStatus, SourceKind, UserRole } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: "admin@example.com" },
    update: {},
    create: {
      email: "admin@example.com",
      name: "Demo Admin",
      role: UserRole.ADMIN,
      xHandle: "demo_admin",
    },
  });

  const user = await prisma.user.upsert({
    where: { email: "user@example.com" },
    update: {},
    create: {
      email: "user@example.com",
      name: "Demo User",
      role: UserRole.USER,
      xHandle: "demo_user",
    },
  });

  const topic = await prisma.topic.upsert({
    where: { slug: "ai-voice-rights" },
    update: {},
    create: {
      slug: "ai-voice-rights",
      name: "AI音声無断生成問題",
      description: "生成AIで著名人に似た音声を公開することの是非を巡る論争",
    },
  });

  const sources = await Promise.all([
    prisma.sourceItem.upsert({
      where: { url: "https://example.com/news/voice-rights-1" },
      update: {},
      create: {
        kind: SourceKind.NEWS,
        title: "著名人そっくり音声の拡散が波紋",
        publisher: "Demo News",
        url: "https://example.com/news/voice-rights-1",
        excerpt: "生成AIを使った著名人そっくりの音声動画が拡散し、法整備の遅れが議論になっている。",
        content: "著名人そっくりの音声動画が急拡散し、法整備やプラットフォーム規制の必要性が議論されている。",
        tags: ["AI", "表現", "権利"],
      },
    }),
    prisma.sourceItem.upsert({
      where: { url: "https://x.com/demo/status/1001" },
      update: {},
      create: {
        kind: SourceKind.X_POST,
        title: "クリエイターの怒り",
        publisher: "X",
        url: "https://x.com/demo/status/1001",
        excerpt: "本人の同意なく声をコピーして広告に使うのは明確に越えている。",
        content: "本人の同意なく声をコピーして広告に使うのは明確に越えている。便利さでは正当化できない。",
        tags: ["AI", "権利侵害"],
      },
    }),
    prisma.sourceItem.upsert({
      where: { url: "https://x.com/demo/status/1002" },
      update: {},
      create: {
        kind: SourceKind.X_POST,
        title: "オープン技術擁護",
        publisher: "X",
        url: "https://x.com/demo/status/1002",
        excerpt: "禁止よりも、出典表示と用途制限を明示する仕組みづくりが現実的だと思う。",
        content: "禁止よりも、出典表示と用途制限を明示する仕組みづくりが現実的だと思う。技術研究を止めるべきではない。",
        tags: ["AI", "オープンソース"],
      },
    }),
  ]);

  const issue = await prisma.issue.upsert({
    where: { slug: "ai-voice-rights-controversy" },
    update: {},
    create: {
      topicId: topic.id,
      slug: "ai-voice-rights-controversy",
      title: "AIで著名人そっくり音声を作るのはどこまで許されるか",
      summary: "権利保護、表現の自由、プラットフォーム責任の3軸で意見が割れている。",
      backgroundSummary:
        "生成AIで本人に似た音声を低コストに再現できるようになり、ファン創作から広告利用まで用途が急拡大した。一方で、本人同意のない利用や誤情報拡散の懸念が強まり、法規制・自主ルール・技術対策のどれを優先すべきかが争点になっている。",
      tags: ["AI", "SNS炎上", "表現の自由", "著作隣接権"],
      controversyScore: 82,
      keyQuestions: [
        "声質や話し方はどこまで権利として保護されるべきか",
        "研究・創作利用と商用利用の線引きは可能か",
        "拡散責任は作成者とプラットフォームのどちらが重いか",
      ],
      riskFlags: ["誤情報拡散", "なりすまし広告", "炎上長期化"],
      confidence: 0.84,
      sourceCount: 3,
      commentCount: 2,
      sharePotential: 72,
    },
  });

  await prisma.issueSource.createMany({
    data: sources.map((source) => ({
      issueId: issue.id,
      sourceItemId: source.id,
    })),
    skipDuplicates: true,
  });

  await prisma.stance.createMany({
    data: [
      {
        issueId: issue.id,
        name: "本人の同意と権利保護を優先",
        summary: "声の模倣は人格的価値に直結し、無断利用は厳しく制限すべきという立場。",
        direction: "反対",
        arguments: [
          "本人の信用やブランド価値を直接毀損しうる",
          "広告や政治利用では被害が大きい",
          "事後削除では拡散被害を止めにくい",
        ],
        representativeSourceIds: [sources[0].id, sources[1].id],
        interestScore: 91,
        relatedTags: ["権利保護", "肖像/声", "広告"],
      },
      {
        issueId: issue.id,
        name: "表現と研究の自由を残すべき",
        summary: "全面禁止ではなく、非商用利用や研究目的を守りながらルール整備すべきという立場。",
        direction: "賛成",
        arguments: [
          "技術研究や創作活動の萎縮を避ける必要がある",
          "禁止より用途別ルールが現実的",
          "出典表示や透かしでリスクを下げられる",
        ],
        representativeSourceIds: [sources[0].id, sources[2].id],
        interestScore: 74,
        relatedTags: ["研究", "表現の自由", "オープンソース"],
      },
      {
        issueId: issue.id,
        name: "プラットフォーム責任を強めるべき",
        summary: "作成者だけでなく、拡散を加速させる配信面の対策が鍵だとする立場。",
        direction: "中立",
        arguments: [
          "検知・ラベル付け・削除フローの改善が必要",
          "拡散設計が炎上を増幅している",
          "本人申告だけに頼らない審査体制が必要",
        ],
        representativeSourceIds: [sources[0].id, sources[1].id, sources[2].id],
        interestScore: 83,
        relatedTags: ["プラットフォーム責任", "モデレーション", "拡散"],
      },
    ],
  });

  await prisma.interestAngle.createMany({
    data: [
      { issueId: issue.id, name: "AI", score: 95 },
      { issueId: issue.id, name: "SNS炎上", score: 88 },
      { issueId: issue.id, name: "エンタメ", score: 62 },
      { issueId: issue.id, name: "法規制", score: 77 },
    ],
  });

  await prisma.userPreference.createMany({
    data: [
      { userId: user.id, category: "AI", weight: 3 },
      { userId: user.id, category: "SNS炎上", weight: 2 },
      { userId: admin.id, category: "政治", weight: 1 },
      { userId: admin.id, category: "AI", weight: 2 },
    ],
    skipDuplicates: true,
  });

  await prisma.comment.createMany({
    data: [
      {
        issueId: issue.id,
        userId: user.id,
        anonymousHandle: "匿名A12F",
        content: "商用利用は事前同意必須にして、ファン創作は別ルールに分けるのが現実的だと思う。",
        status: CommentStatus.VISIBLE,
      },
      {
        issueId: issue.id,
        userId: admin.id,
        anonymousHandle: "匿名B93K",
        content: "生成物にウォーターマークを入れても転載で剥がれるので、配信面の検知強化が要る。",
        status: CommentStatus.VISIBLE,
      },
    ],
  });

  await prisma.bookmark.create({
    data: {
      userId: user.id,
      issueId: issue.id,
    },
  }).catch(() => undefined);

  await prisma.viewHistory.createMany({
    data: [
      { userId: user.id, issueId: issue.id, dwellScore: 4 },
      { userId: admin.id, issueId: issue.id, dwellScore: 2 },
    ],
    skipDuplicates: true,
  });

  await prisma.importJob.create({
    data: {
      userId: admin.id,
      issueId: issue.id,
      status: ImportStatus.SUCCEEDED,
      sourceUrl: "https://example.com/news/voice-rights-1",
      sourceType: "manual_url",
      tags: ["AI", "SNS炎上"],
      provider: "seed",
      resultSummary: "Seed data imported successfully",
    },
  }).catch(() => undefined);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });

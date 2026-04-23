import type {
  BookmarkRecord,
  BudgetUsageSnapshotRecord,
  CandidateTopicRecord,
  CollectionRunRecord,
  CommentRecord,
  ComparisonInsightRecord,
  DebateReplyRecord,
  ImportJobRecord,
  IssueRecord,
  PipelineStatusRecord,
  PostAuthorSnapshotRecord,
  PostThreadRecord,
  RawPostRecord,
  ResearchConsentRecord,
  ResearchExportJobRecord,
  SegmentDefinitionRecord,
  SegmentSnapshotRecord,
  StanceAssignmentRecord,
  StanceVoteRecord,
  ThreadEdgeRecord,
  TopicQueryStateRecord,
  TopicSeedRecord,
  TopicRecord,
  UserOpinionFingerprintRecord,
  UserProfileAttributeRecord,
  UserPreferenceRecord,
  UserRecord,
  ViewHistoryRecord,
  AnswerEventRecord,
} from "@/lib/types";

const now = new Date();

export const CATEGORIES = [
  "政治",
  "経済",
  "テック",
  "エンタメ",
  "SNS炎上",
  "AI",
  "自治体",
  "教育",
] as const;

export const mockTopics: TopicRecord[] = [
  {
    id: "topic-ai-voice",
    slug: "ai-voice-rights",
    name: "AI音声無断生成問題",
    description: "AIと権利保護の交差点",
  },
  {
    id: "topic-platform-safety",
    slug: "platform-safety",
    name: "プラットフォーム安全設計",
    description: "SNS設計が炎上に与える影響",
  },
];

export const mockUsers: UserRecord[] = [
  {
    id: "user-demo",
    name: "Demo User",
    email: "user@example.com",
    role: "USER",
    xHandle: "demo_user",
  },
  {
    id: "admin-demo",
    name: "Demo Admin",
    email: "admin@example.com",
    role: "ADMIN",
    xHandle: "demo_admin",
  },
];

export const mockPreferences: UserPreferenceRecord[] = [
  { id: "pref-1", userId: "user-demo", category: "AI", weight: 3 },
  { id: "pref-2", userId: "user-demo", category: "SNS炎上", weight: 2 },
  { id: "pref-3", userId: "user-demo", category: "テック", weight: 1 },
];

export const mockIssues: IssueRecord[] = [
  {
    id: "issue-ai-voice",
    slug: "ai-voice-rights-controversy",
    topicId: "topic-ai-voice",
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
    stances: [
      {
        id: "stance-voice-rights-1",
        name: "本人の同意と権利保護を優先",
        summary: "声の模倣は人格的価値に直結し、無断利用は厳しく制限すべきという立場。",
        arguments: [
          "本人の信用やブランド価値を直接毀損しうる",
          "広告や政治利用では被害が大きい",
          "事後削除では拡散被害を止めにくい",
        ],
        representativeSourceIds: ["source-news-1", "source-x-1"],
        interestScore: 91,
        direction: "反対",
        relatedTags: ["権利保護", "広告", "なりすまし"],
        counterStanceIds: ["stance-voice-rights-2", "stance-voice-rights-3"],
      },
      {
        id: "stance-voice-rights-2",
        name: "表現と研究の自由を残すべき",
        summary: "全面禁止ではなく、非商用利用や研究目的を守りながらルール整備すべきという立場。",
        arguments: [
          "技術研究や創作活動の萎縮を避ける必要がある",
          "禁止より用途別ルールが現実的",
          "出典表示や透かしでリスクを下げられる",
        ],
        representativeSourceIds: ["source-news-1", "source-x-2"],
        interestScore: 74,
        direction: "賛成",
        relatedTags: ["研究", "表現の自由", "オープンソース"],
        counterStanceIds: ["stance-voice-rights-1", "stance-voice-rights-3"],
      },
      {
        id: "stance-voice-rights-3",
        name: "プラットフォーム責任を強めるべき",
        summary: "作成者だけでなく、拡散を加速させる配信面の対策が鍵だとする立場。",
        arguments: [
          "検知・ラベル付け・削除フローの改善が必要",
          "拡散設計が炎上を増幅している",
          "本人申告だけに頼らない審査体制が必要",
        ],
        representativeSourceIds: ["source-news-1", "source-x-1", "source-x-2"],
        interestScore: 83,
        direction: "中立",
        relatedTags: ["プラットフォーム責任", "モデレーション", "拡散"],
        counterStanceIds: ["stance-voice-rights-1", "stance-voice-rights-2"],
      },
    ],
    interestAngles: [
      { name: "AI", score: 95 },
      { name: "SNS炎上", score: 88 },
      { name: "法規制", score: 77 },
      { name: "エンタメ", score: 62 },
    ],
    riskFlags: ["誤情報拡散", "なりすまし広告", "炎上長期化"],
    confidence: 0.84,
    sources: [
      {
        id: "source-news-1",
        kind: "NEWS",
        title: "著名人そっくり音声の拡散が波紋",
        publisher: "Demo News",
        url: "https://example.com/news/voice-rights-1",
        excerpt: "生成AIを使った著名人そっくりの音声動画が拡散し、法整備の遅れが議論になっている。",
        content:
          "著名人そっくりの音声動画が急拡散し、法整備やプラットフォーム規制の必要性が議論されている。",
        tags: ["AI", "表現", "権利"],
        sourceDate: new Date(now.getTime() - 1000 * 60 * 60 * 12).toISOString(),
      },
      {
        id: "source-x-1",
        kind: "X_POST",
        title: "クリエイターの怒り",
        publisher: "X",
        url: "https://x.com/demo/status/1001",
        excerpt: "本人の同意なく声をコピーして広告に使うのは明確に越えている。",
        content:
          "本人の同意なく声をコピーして広告に使うのは明確に越えている。便利さでは正当化できない。",
        tags: ["AI", "権利侵害"],
        sourceDate: new Date(now.getTime() - 1000 * 60 * 60 * 6).toISOString(),
      },
      {
        id: "source-x-2",
        kind: "X_POST",
        title: "オープン技術擁護",
        publisher: "X",
        url: "https://x.com/demo/status/1002",
        excerpt: "禁止よりも、出典表示と用途制限を明示する仕組みづくりが現実的だと思う。",
        content:
          "禁止よりも、出典表示と用途制限を明示する仕組みづくりが現実的だと思う。技術研究を止めるべきではない。",
        tags: ["AI", "オープンソース"],
        sourceDate: new Date(now.getTime() - 1000 * 60 * 60 * 3).toISOString(),
      },
    ],
    commentCount: 2,
    sourceCount: 3,
    sharePotential: 72,
    trend24h: 87,
    metrics: {
      id: "metric-1",
      issueId: "issue-ai-voice",
      xPostCount24h: 164,
      newsArticleCount: 7,
      replyThreadCount: 22,
      uniqueAuthors: 94,
      pageViewsOrSearchInterest: 76,
      stanceEntropy: 82,
      replyDepth: 69,
      sentimentVariance: 74,
      quoteShareRatio: 58,
      crossStanceReplyCount: 61,
      recencySpike: 84,
      emotionSwing: 78,
      attentionScore: 81,
      debateScore: 70,
      hotIssueScore: 76,
      scoreBreakdown: [
        { label: "xPostCount", value: 164 },
        { label: "newsArticleCount", value: 7 },
        { label: "stanceEntropy", value: 82 },
        { label: "sentimentVariance", value: 74 },
      ],
      representativeKeywords: ["AI音声", "著名人", "権利保護", "なりすまし", "広告"],
      generatedQueries: ["AI音声 OR 著名人 OR 広告", "AI音声 論点", "著名人 音声 controversy"],
      sourceOrigins: ["https://example.com/news/voice-rights-1", "https://x.com/demo/status/1001"],
      updatedAt: new Date(now.getTime() - 1000 * 60 * 30).toISOString(),
    },
    discoveryLogs: [
      {
        id: "discover-1",
        issueId: "issue-ai-voice",
        query: "AI音声 OR 著名人 OR 広告",
        sourceType: "x-search",
        resultCount: 164,
        notes: "rss見出しと手動投入URLから抽出",
        createdAt: new Date(now.getTime() - 1000 * 60 * 50).toISOString(),
      },
    ],
    lastActivityAt: new Date(now.getTime() - 1000 * 60 * 45).toISOString(),
    createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 18).toISOString(),
    updatedAt: new Date(now.getTime() - 1000 * 60 * 45).toISOString(),
  },
  {
    id: "issue-school-ai",
    slug: "school-ai-homework",
    topicId: "topic-platform-safety",
    title: "学校は生成AI宿題利用をどう扱うべきか",
    summary: "禁止ではなく、利用申告制と評価方法の再設計を求める声が優勢。",
    backgroundSummary:
      "教育現場で生成AIの利用が急速に広がる中、宿題やレポートへの活用を一律禁止するか、利用申告制やプロセス評価に切り替えるかが議論されている。",
    tags: ["教育", "AI", "テック"],
    controversyScore: 61,
    keyQuestions: ["どこまでを補助利用とみなすか", "教師の評価負担は増えないか"],
    stances: [
      {
        id: "stance-school-1",
        name: "一律禁止は現実的でない",
        summary: "利用前提で透明化すべきという立場。",
        arguments: ["実務で使う技術を学校で隠すのは逆効果", "プロセス評価に移すべき"],
        representativeSourceIds: ["source-school-1"],
        interestScore: 72,
        direction: "賛成",
        relatedTags: ["教育改革", "AIリテラシー"],
        counterStanceIds: ["stance-school-2"],
      },
      {
        id: "stance-school-2",
        name: "基礎力低下を防ぐべき",
        summary: "初期段階では制限が必要という立場。",
        arguments: ["基礎読解・記述の訓練を置き換えるべきでない"],
        representativeSourceIds: ["source-school-1"],
        interestScore: 64,
        direction: "反対",
        relatedTags: ["基礎学力"],
        counterStanceIds: ["stance-school-1"],
      },
    ],
    interestAngles: [
      { name: "教育", score: 90 },
      { name: "AI", score: 66 },
    ],
    riskFlags: ["評価不公平"],
    confidence: 0.71,
    sources: [
      {
        id: "source-school-1",
        kind: "NEWS",
        title: "生成AI時代の学校評価を問う",
        publisher: "Education Watch",
        url: "https://example.com/news/school-ai",
        excerpt: "教育現場では一律禁止よりも、利用申告制や口頭試問の導入が現実的との声が広がる。",
        content: "教育現場では一律禁止よりも、利用申告制や口頭試問の導入が現実的との声が広がる。",
        tags: ["教育", "AI"],
        sourceDate: new Date(now.getTime() - 1000 * 60 * 60 * 30).toISOString(),
      },
    ],
    commentCount: 0,
    sourceCount: 1,
    sharePotential: 51,
    trend24h: 44,
    metrics: {
      id: "metric-2",
      issueId: "issue-school-ai",
      xPostCount24h: 42,
      newsArticleCount: 4,
      replyThreadCount: 8,
      uniqueAuthors: 25,
      pageViewsOrSearchInterest: 44,
      stanceEntropy: 57,
      replyDepth: 36,
      sentimentVariance: 45,
      quoteShareRatio: 34,
      crossStanceReplyCount: 28,
      recencySpike: 31,
      emotionSwing: 47,
      attentionScore: 40,
      debateScore: 42,
      hotIssueScore: 41,
      scoreBreakdown: [
        { label: "xPostCount", value: 42 },
        { label: "newsArticleCount", value: 4 },
        { label: "stanceEntropy", value: 57 },
        { label: "replyDepth", value: 36 },
      ],
      representativeKeywords: ["学校", "生成AI", "宿題", "評価"],
      generatedQueries: ["学校 生成AI 宿題", "生成AI 教育 論点"],
      sourceOrigins: ["https://example.com/news/school-ai"],
      updatedAt: new Date(now.getTime() - 1000 * 60 * 60 * 8).toISOString(),
    },
    discoveryLogs: [
      {
        id: "discover-2",
        issueId: "issue-school-ai",
        query: "学校 生成AI 宿題",
        sourceType: "x-search",
        resultCount: 42,
        notes: "教育カテゴリのRSS見出し起点",
        createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 10).toISOString(),
      },
    ],
    lastActivityAt: new Date(now.getTime() - 1000 * 60 * 60 * 10).toISOString(),
    createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 30).toISOString(),
    updatedAt: new Date(now.getTime() - 1000 * 60 * 60 * 10).toISOString(),
  },
  {
    id: "issue-local-festival",
    slug: "festival-policy-backlash",
    topicId: "topic-platform-safety",
    title: "自治体の祭り運営見直しは安全対策か、過剰規制か",
    summary: "安全対策支持と地域文化保護の間で地元議論が拡大している。",
    backgroundSummary:
      "自治体が祭りの夜間運営や屋台数を削減する方針を打ち出し、安全確保のためと説明したが、地域文化の萎縮や観光への悪影響を懸念する声も強い。",
    tags: ["自治体", "地域", "SNS炎上"],
    controversyScore: 68,
    keyQuestions: ["安全対策の必要性は妥当か", "地域文化との両立は可能か"],
    stances: [
      {
        id: "stance-festival-1",
        name: "安全対策を優先すべき",
        summary: "事故リスクを考えると縮小はやむを得ないという立場。",
        arguments: ["運営人員不足が現実問題", "事故時の責任が重い"],
        representativeSourceIds: ["festival-news-1"],
        interestScore: 70,
        direction: "賛成",
        relatedTags: ["安全", "自治体"],
        counterStanceIds: ["stance-festival-2", "stance-festival-3"],
      },
      {
        id: "stance-festival-2",
        name: "文化を守る代替策を探るべき",
        summary: "縮小ではなく運営改善で残すべきという立場。",
        arguments: ["警備導線や予約制など別解がある", "観光収益への影響が大きい"],
        representativeSourceIds: ["festival-news-1", "festival-x-1"],
        interestScore: 75,
        direction: "反対",
        relatedTags: ["文化", "観光"],
        counterStanceIds: ["stance-festival-1", "stance-festival-3"],
      },
      {
        id: "stance-festival-3",
        name: "住民参加の合意形成が足りない",
        summary: "決定プロセスの不透明さが火種という立場。",
        arguments: ["方針決定が急だった", "地域説明会が不足していた"],
        representativeSourceIds: ["festival-x-1"],
        interestScore: 63,
        direction: "別視点",
        relatedTags: ["合意形成"],
        counterStanceIds: ["stance-festival-1", "stance-festival-2"],
      },
    ],
    interestAngles: [
      { name: "自治体", score: 83 },
      { name: "地域", score: 72 },
      { name: "SNS炎上", score: 66 },
    ],
    riskFlags: ["地域分断"],
    confidence: 0.74,
    sources: [
      {
        id: "festival-news-1",
        kind: "NEWS",
        title: "祭り運営見直しに賛否",
        publisher: "Local Press",
        url: "https://example.com/news/festival-policy",
        excerpt: "自治体の安全対策方針に対し、地元商店街から反発も出ている。",
        content: "自治体の安全対策方針に対し、地元商店街から反発も出ている。",
        tags: ["自治体", "地域"],
        sourceDate: new Date(now.getTime() - 1000 * 60 * 60 * 18).toISOString(),
      },
      {
        id: "festival-x-1",
        kind: "X_POST",
        title: "地元住民の声",
        publisher: "X",
        url: "https://x.com/demo/status/2001",
        excerpt: "縮小ありきで話が進んでいて、地元への説明が足りない。",
        content: "縮小ありきで話が進んでいて、地元への説明が足りない。",
        tags: ["自治体", "説明責任"],
        sourceDate: new Date(now.getTime() - 1000 * 60 * 60 * 5).toISOString(),
      },
    ],
    commentCount: 0,
    sourceCount: 2,
    sharePotential: 58,
    trend24h: 62,
    metrics: {
      id: "metric-3",
      issueId: "issue-local-festival",
      xPostCount24h: 87,
      newsArticleCount: 5,
      replyThreadCount: 11,
      uniqueAuthors: 43,
      pageViewsOrSearchInterest: 55,
      stanceEntropy: 66,
      replyDepth: 48,
      sentimentVariance: 59,
      quoteShareRatio: 42,
      crossStanceReplyCount: 33,
      recencySpike: 67,
      emotionSwing: 60,
      attentionScore: 58,
      debateScore: 52,
      hotIssueScore: 55,
      scoreBreakdown: [
        { label: "xPostCount", value: 87 },
        { label: "newsArticleCount", value: 5 },
        { label: "stanceEntropy", value: 66 },
      ],
      representativeKeywords: ["祭り", "自治体", "安全対策", "観光"],
      generatedQueries: ["祭り 自治体 安全対策", "祭り 縮小 論点"],
      sourceOrigins: ["https://example.com/news/festival-policy"],
      updatedAt: new Date(now.getTime() - 1000 * 60 * 60 * 2).toISOString(),
    },
    discoveryLogs: [
      {
        id: "discover-3",
        issueId: "issue-local-festival",
        query: "祭り 自治体 安全対策",
        sourceType: "rss + x-search",
        resultCount: 87,
        notes: "地域系キーワードから自動生成",
        createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 3).toISOString(),
      },
    ],
    lastActivityAt: new Date(now.getTime() - 1000 * 60 * 60 * 2).toISOString(),
    createdAt: new Date(now.getTime() - 1000 * 60 * 60 * 20).toISOString(),
    updatedAt: new Date(now.getTime() - 1000 * 60 * 60 * 2).toISOString(),
  },
];

export const mockComments: CommentRecord[] = [
  {
    id: "comment-1",
    issueId: "issue-ai-voice",
    userId: "user-demo",
    anonymousHandle: "匿名A12F",
    content: "商用利用は事前同意必須にして、ファン創作は別ルールに分けるのが現実的だと思う。",
    status: "VISIBLE",
    reportCount: 0,
    createdAt: new Date(now.getTime() - 1000 * 60 * 40).toISOString(),
  },
  {
    id: "comment-2",
    issueId: "issue-ai-voice",
    userId: "admin-demo",
    anonymousHandle: "匿名B93K",
    content: "生成物にウォーターマークを入れても転載で剥がれるので、配信面の検知強化が要る。",
    status: "VISIBLE",
    reportCount: 0,
    createdAt: new Date(now.getTime() - 1000 * 60 * 22).toISOString(),
  },
];

export const mockReplies: DebateReplyRecord[] = [
  {
    id: "reply-1",
    commentId: "comment-1",
    userId: "admin-demo",
    anonymousHandle: "匿名C44M",
    content: "商用と非商用の切り分けだけでは、誤情報拡散の論点は残りますね。",
    createdAt: new Date(now.getTime() - 1000 * 60 * 14).toISOString(),
  },
];

export const mockStanceVotes: StanceVoteRecord[] = [
  {
    id: "vote-1",
    issueId: "issue-ai-voice",
    stanceId: "stance-voice-rights-3",
    userId: "user-demo",
    value: 1,
    createdAt: new Date(now.getTime() - 1000 * 60 * 12).toISOString(),
  },
];

export const mockResearchConsents: ResearchConsentRecord[] = [
  {
    id: "research-consent-user",
    userId: "user-demo",
    optedIn: true,
    agreedAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 7).toISOString(),
    version: "2026-04-mvp",
  },
  {
    id: "research-consent-admin",
    userId: "admin-demo",
    optedIn: true,
    agreedAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 10).toISOString(),
    version: "2026-04-mvp",
  },
];

export const mockUserProfileAttributes: UserProfileAttributeRecord[] = [
  { id: "attr-1", userId: "user-demo", key: "age_band", value: "25-34", researchOnly: true },
  { id: "attr-2", userId: "user-demo", key: "occupation", value: "会社員", researchOnly: true },
  { id: "attr-3", userId: "user-demo", key: "region", value: "関東", researchOnly: true },
  { id: "attr-4", userId: "admin-demo", key: "age_band", value: "35-44", researchOnly: true },
  { id: "attr-5", userId: "admin-demo", key: "occupation", value: "企画", researchOnly: true },
];

export const mockAnswerEvents: AnswerEventRecord[] = [
  {
    id: "answer-1",
    userId: "user-demo",
    issueId: "issue-ai-voice",
    stanceId: "stance-voice-rights-3",
    category: "AI",
    signalType: "stance_vote",
    value: 1,
    answeredAt: new Date(now.getTime() - 1000 * 60 * 60 * 24 * 2).toISOString(),
    researchOnly: true,
  },
  {
    id: "answer-2",
    userId: "user-demo",
    issueId: "issue-school-ai",
    stanceId: "stance-school-1",
    category: "教育",
    signalType: "stance_vote",
    value: 0.8,
    answeredAt: new Date(now.getTime() - 1000 * 60 * 60 * 24).toISOString(),
    researchOnly: true,
  },
  {
    id: "answer-3",
    userId: "user-demo",
    issueId: "issue-local-festival",
    stanceId: "stance-festival-2",
    category: "自治体",
    signalType: "comment",
    value: 0.6,
    answeredAt: new Date(now.getTime() - 1000 * 60 * 60 * 6).toISOString(),
    researchOnly: true,
  },
];

export const mockFingerprints: UserOpinionFingerprintRecord[] = [
  {
    id: "fingerprint-user",
    userId: "user-demo",
    dna: [
      { axis: "自由志向", score: 72 },
      { axis: "安全配慮", score: 64 },
      { axis: "制度重視", score: 58 },
      { axis: "地域配慮", score: 49 },
    ],
    topCategories: ["AI", "SNS炎上", "教育"],
    updatedAt: new Date(now.getTime() - 1000 * 60 * 50).toISOString(),
  },
];

export const mockComparisonInsights: ComparisonInsightRecord[] = [
  {
    id: "compare-1",
    userId: "user-demo",
    label: "規制より設計改善を選ぶ傾向",
    userScore: 74,
    benchmarkScore: 59,
    delta: 15,
  },
  {
    id: "compare-2",
    userId: "user-demo",
    label: "AIカテゴリへの反応度",
    userScore: 81,
    benchmarkScore: 52,
    delta: 29,
  },
];

export const mockSegmentDefinitions: SegmentDefinitionRecord[] = [
  {
    id: "segment-1",
    name: "25-34 会社員",
    description: "年齢帯 25-34 かつ会社員",
    attributeFilters: [
      { key: "age_band", values: ["25-34"] },
      { key: "occupation", values: ["会社員"] },
    ],
    minimumSampleSize: 5,
  },
  {
    id: "segment-2",
    name: "関東 AI関心層",
    description: "関東在住かつ AI に強く反応する層",
    attributeFilters: [
      { key: "region", values: ["関東"] },
      { key: "interest", values: ["AI"] },
    ],
    minimumSampleSize: 5,
  },
];

export const mockSegmentSnapshots: SegmentSnapshotRecord[] = [
  {
    id: "snapshot-1",
    segmentId: "segment-1",
    segmentName: "25-34 会社員",
    sampleSize: 18,
    stanceDistribution: [
      { stanceId: "stance-voice-rights-3", label: "プラットフォーム責任", score: 41 },
      { stanceId: "stance-voice-rights-1", label: "権利保護", score: 34 },
      { stanceId: "stance-voice-rights-2", label: "研究の自由", score: 25 },
    ],
    topCategories: ["AI", "SNS炎上", "テック"],
    generatedAt: new Date(now.getTime() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: "snapshot-2",
    segmentId: "segment-2",
    segmentName: "関東 AI関心層",
    sampleSize: 12,
    stanceDistribution: [
      { stanceId: "stance-school-1", label: "利用前提で設計", score: 52 },
      { stanceId: "stance-school-2", label: "基礎力保護", score: 48 },
    ],
    topCategories: ["AI", "教育", "自治体"],
    generatedAt: new Date(now.getTime() - 1000 * 60 * 90).toISOString(),
  },
  {
    id: "snapshot-3",
    segmentId: "segment-small",
    segmentName: "少数サンプル層",
    sampleSize: 3,
    stanceDistribution: [{ stanceId: "stance-festival-1", label: "安全対策優先", score: 100 }],
    topCategories: ["自治体"],
    generatedAt: new Date(now.getTime() - 1000 * 60 * 90).toISOString(),
  },
];

export const mockResearchExportJobs: ResearchExportJobRecord[] = [
  {
    id: "export-1",
    requestedByUserId: "admin-demo",
    scope: "segment_snapshot_summary",
    status: "SUCCEEDED",
    format: "csv",
    createdAt: new Date(now.getTime() - 1000 * 60 * 30).toISOString(),
  },
];

export const mockBookmarks: BookmarkRecord[] = [
  {
    id: "bookmark-1",
    userId: "user-demo",
    issueId: "issue-ai-voice",
    createdAt: new Date(now.getTime() - 1000 * 60 * 90).toISOString(),
  },
];

export const mockViewHistory: ViewHistoryRecord[] = [
  {
    id: "view-1",
    userId: "user-demo",
    issueId: "issue-ai-voice",
    viewedAt: new Date(now.getTime() - 1000 * 60 * 50).toISOString(),
    dwellScore: 4,
  },
  {
    id: "view-2",
    userId: "user-demo",
    issueId: "issue-school-ai",
    viewedAt: new Date(now.getTime() - 1000 * 60 * 60 * 20).toISOString(),
    dwellScore: 2,
  },
];

export const mockImportJobs: ImportJobRecord[] = [
  {
    id: "import-1",
    userId: "admin-demo",
    issueId: "issue-ai-voice",
    status: "SUCCEEDED",
    sourceUrl: "https://example.com/news/voice-rights-1",
    sourceType: "manual_url",
    tags: ["AI", "SNS炎上"],
    provider: "mock",
    resultSummary: "Sample issue imported",
    createdAt: new Date(now.getTime() - 1000 * 60 * 120).toISOString(),
    updatedAt: new Date(now.getTime() - 1000 * 60 * 118).toISOString(),
  },
];

export const mockTopicSeeds: TopicSeedRecord[] = [
  {
    id: "seed-1",
    keyword: "AI音声 著名人",
    sourceType: "mock",
    seedConfidence: 0.92,
    categoryTags: ["AI", "SNS炎上"],
    createdAt: new Date(now.getTime() - 1000 * 60 * 25).toISOString(),
  },
  {
    id: "seed-2",
    keyword: "生成AI 宿題",
    sourceType: "rss",
    seedConfidence: 0.81,
    categoryTags: ["教育", "AI"],
    createdAt: new Date(now.getTime() - 1000 * 60 * 40).toISOString(),
  },
  {
    id: "seed-3",
    keyword: "自治体 祭り 中止",
    sourceType: "x_trend",
    seedConfidence: 0.75,
    categoryTags: ["自治体", "SNS炎上"],
    createdAt: new Date(now.getTime() - 1000 * 60 * 55).toISOString(),
  },
];

export const mockCandidateTopics: CandidateTopicRecord[] = [
  {
    id: "candidate-1",
    query: "AI音声 著名人 OR 無断生成",
    normalizedLabel: "AI音声無断生成問題",
    seedSource: "mock",
    category: "AI",
    observedAt: new Date(now.getTime() - 1000 * 60 * 10).toISOString(),
    count1h: 184,
    count24h: 1180,
    growthRate: 2.8,
    trendScore: 88,
    status: "hot",
  },
  {
    id: "candidate-2",
    query: "生成AI 宿題 学校",
    normalizedLabel: "学校の生成AI宿題利用",
    seedSource: "rss",
    category: "教育",
    observedAt: new Date(now.getTime() - 1000 * 60 * 12).toISOString(),
    count1h: 92,
    count24h: 620,
    growthRate: 1.9,
    trendScore: 71,
    status: "collected",
  },
  {
    id: "candidate-3",
    query: "祭り 中止 自治体 炎上",
    normalizedLabel: "地域イベント中止判断",
    seedSource: "x_trend",
    category: "自治体",
    observedAt: new Date(now.getTime() - 1000 * 60 * 18).toISOString(),
    count1h: 58,
    count24h: 310,
    growthRate: 1.4,
    trendScore: 54,
    status: "pending",
  },
];

export const mockTopicQueryStates: TopicQueryStateRecord[] = [
  {
    id: "query-state-1",
    query: "AI音声 著名人 OR 無断生成",
    lastSinceId: "1800010020",
    lastPolledAt: new Date(now.getTime() - 1000 * 60 * 4).toISOString(),
    dedupeWindowUntil: new Date(now.getTime() + 1000 * 60 * 3).toISOString(),
  },
];

export const mockRawPosts: RawPostRecord[] = Array.from({ length: 24 }).map((_, index) => ({
  id: `raw-post-ai-${index + 1}`,
  topicId: "candidate-1",
  externalId: `18000100${index + 1}`,
  conversationId: index < 8 ? "conv-ai-1" : index < 16 ? "conv-ai-2" : "conv-ai-3",
  authorId: `author-${(index % 9) + 1}`,
  authorHandle: `debater_${(index % 9) + 1}`,
  body:
    index % 6 === 0
      ? "本人の同意なく音声を広告に使うのは危険すぎる。"
      : index % 6 === 1
        ? "全面禁止ではなく出典表示と利用制限で運用すべき。"
        : index % 6 === 2
          ? "プラットフォームが検知とラベルを強化しないと止まらない。"
          : index % 6 === 3
            ? "その投稿、事実関係が混ざっているので一次ソース確認が必要。"
            : index % 6 === 4
              ? "この論争そのものを煽る設計が拡散を生んでいる。"
              : "感想だけでなく、商用と非商用を分けて話したい。",
  url: `https://x.com/demo/status/${18000100 + index + 1}`,
  inReplyToPostId: index % 5 === 0 ? undefined : `raw-post-ai-${Math.max(1, index)}`,
  quotedPostId: index % 4 === 0 ? `raw-post-ai-${Math.max(1, index)}` : undefined,
  createdAt: new Date(now.getTime() - 1000 * 60 * (index + 2)).toISOString(),
  likeCount: 10 + index,
  replyCount: 2 + (index % 5),
  repostCount: 3 + (index % 4),
  quoteCount: 1 + (index % 3),
  lang: "ja",
}));

export const mockPostThreads: PostThreadRecord[] = [
  {
    id: "thread-1",
    topicId: "candidate-1",
    conversationId: "conv-ai-1",
    originPostId: "raw-post-ai-1",
    replyCount: 9,
    quoteCount: 3,
    depth: 4,
    lastPostAt: new Date(now.getTime() - 1000 * 60 * 5).toISOString(),
  },
  {
    id: "thread-2",
    topicId: "candidate-1",
    conversationId: "conv-ai-2",
    originPostId: "raw-post-ai-9",
    replyCount: 7,
    quoteCount: 2,
    depth: 3,
    lastPostAt: new Date(now.getTime() - 1000 * 60 * 7).toISOString(),
  },
];

export const mockThreadEdges: ThreadEdgeRecord[] = [
  { id: "edge-1", threadId: "thread-1", fromPostId: "raw-post-ai-1", toPostId: "raw-post-ai-2", relation: "reply" },
  { id: "edge-2", threadId: "thread-1", fromPostId: "raw-post-ai-2", toPostId: "raw-post-ai-3", relation: "reply" },
  { id: "edge-3", threadId: "thread-2", fromPostId: "raw-post-ai-9", toPostId: "raw-post-ai-10", relation: "quote" },
];

export const mockPostAuthors: PostAuthorSnapshotRecord[] = Array.from({ length: 9 }).map((_, index) => ({
  id: `author-snapshot-${index + 1}`,
  authorId: `author-${index + 1}`,
  handle: `debater_${index + 1}`,
  displayName: `Debater ${index + 1}`,
  followerCount: 300 + index * 120,
  verified: index % 4 === 0,
  capturedAt: new Date(now.getTime() - 1000 * 60 * 15).toISOString(),
}));

export const mockStanceAssignments: StanceAssignmentRecord[] = mockRawPosts.slice(0, 18).map((post, index) => ({
  id: `assignment-${index + 1}`,
  issueId: "issue-ai-voice",
  postId: post.id,
  stanceLabel:
    index % 6 === 0
      ? "oppose"
      : index % 6 === 1
        ? "support"
        : index % 6 === 2
          ? "neutral"
          : index % 6 === 3
            ? "fact_check"
            : index % 6 === 4
              ? "meta"
              : "noise",
  confidence: 0.62 + (index % 3) * 0.1,
  reasoning: "mock heuristic classification",
  createdAt: new Date(now.getTime() - 1000 * 60 * 12).toISOString(),
}));

export const mockCollectionRuns: CollectionRunRecord[] = [
  {
    id: "run-1",
    mode: "mock",
    source: "scheduled-poll",
    status: "succeeded",
    startedAt: new Date(now.getTime() - 1000 * 60 * 6).toISOString(),
    finishedAt: new Date(now.getTime() - 1000 * 60 * 5).toISOString(),
    topicsScanned: 3,
    postsCollected: 24,
    issuesUpdated: 2,
    notes: "mock replay completed",
  },
];

export const mockBudgetUsageSnapshots: BudgetUsageSnapshotRecord[] = [
  {
    id: "budget-1",
    provider: "x-api",
    mode: "mock",
    softLimit: 700,
    hardLimit: 1000,
    currentUsage: 124,
    remainingBudget: 876,
    softLimited: false,
    hardLimited: false,
    capturedAt: new Date(now.getTime() - 1000 * 60 * 4).toISOString(),
  },
];

export const mockPipelineStatus: PipelineStatusRecord = {
  mode: "mock",
  pipelineEnabled: true,
  countsEnabled: true,
  searchEnabled: true,
  streamEnabled: false,
  pollSeconds: 25,
  lastRunAt: new Date(now.getTime() - 1000 * 60 * 5).toISOString(),
  lastSuccessfulRunAt: new Date(now.getTime() - 1000 * 60 * 5).toISOString(),
  currentRun: mockCollectionRuns[0],
  recentRuns: mockCollectionRuns,
  usage: mockBudgetUsageSnapshots[0],
  candidateTopics: mockCandidateTopics,
};

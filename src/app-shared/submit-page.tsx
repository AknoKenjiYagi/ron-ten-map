import { SubmitForm } from "@/components/forms/submit-form";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export default function SubmitPage() {
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr]">
      <SubmitForm />
      <Card>
        <CardHeader>
          <CardTitle>投入後の流れ</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm leading-7 text-slate-700">
          <p>1. RSS記事や手動投入URLからキーワード抽出</p>
          <p>2. X検索クエリ生成</p>
          <p>3. 関連投稿・会話スレッド取得</p>
          <p>4. stance clustering で 3〜5 論点へ整理</p>
          <p>5. Attention / Debate / HotIssue を算出して issue 化</p>
        </CardContent>
      </Card>
    </div>
  );
}

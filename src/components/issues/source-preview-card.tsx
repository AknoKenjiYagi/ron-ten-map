import Image from "next/image";
import Link from "next/link";
import { ExternalLink } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import type { IssueRecord, SourceItem } from "@/lib/types";

export function SourcePreviewCard({ issue, source }: { issue: IssueRecord; source: SourceItem }) {
  const previewUrl = `/issues/${issue.slug}/sources/${source.id}/opengraph-image`;

  return (
    <a
      href={source.url}
      target="_blank"
      rel="noreferrer"
      className="block overflow-hidden rounded-[24px] border border-slate-200 bg-white hover:border-teal-700"
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-100">
        <Image src={previewUrl} alt={source.title || source.url} fill className="object-cover" unoptimized />
      </div>
      <div className="p-4">
        <div className="mb-2 flex items-center justify-between text-xs text-slate-500">
          <span>{source.publisher || source.kind}</span>
          <ExternalLink className="h-4 w-4" />
        </div>
        <p className="font-medium text-slate-900">{source.title}</p>
        <p className="mt-2 text-sm leading-6 text-slate-600">{source.excerpt}</p>
        <div className="mt-3 flex flex-wrap gap-2">
          {source.tags.map((tag) => (
            <Badge key={tag} tone="muted">
              {tag}
            </Badge>
          ))}
        </div>
        <div className="mt-3 text-xs text-slate-500">
          <Link href={`/issues/${issue.slug}`} className="hover:text-slate-900">
            論点ページに戻る
          </Link>
        </div>
      </div>
    </a>
  );
}

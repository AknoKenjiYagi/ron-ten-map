import { ImageResponse } from "next/og";

import { getIssueBySlug } from "@/lib/data/repository";

export const size = {
  width: 1200,
  height: 675,
};

export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ id: string; sourceId: string }>;
}) {
  const { id, sourceId } = await params;
  const issue = await getIssueBySlug(id);
  const source = issue?.sources.find((item) => item.id === sourceId);

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: "linear-gradient(135deg, #111827 0%, #1f2937 55%, #0f766e 100%)",
          color: "#f8fafc",
          padding: 36,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: "100%",
            borderRadius: 28,
            padding: 34,
            background: "rgba(255,255,255,0.06)",
            border: "1px solid rgba(255,255,255,0.12)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 20, letterSpacing: 4, textTransform: "uppercase", color: "#cbd5e1" }}>source card</div>
            <div style={{ padding: "8px 14px", borderRadius: 999, background: "rgba(15,118,110,0.24)", fontSize: 22 }}>
              {source?.publisher || source?.kind || "source"}
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div style={{ fontSize: 48, lineHeight: 1.15, fontWeight: 700 }}>{source?.title || issue?.title || "Source"}</div>
            <div style={{ fontSize: 26, lineHeight: 1.45, color: "#e2e8f0" }}>{source?.excerpt || issue?.summary || ""}</div>
          </div>
          <div style={{ display: "flex", gap: 18 }}>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                flex: 1,
                padding: 18,
                borderRadius: 22,
                background: "rgba(255,255,255,0.08)",
              }}
            >
              <div style={{ fontSize: 18, color: "#cbd5e1" }}>Issue</div>
              <div style={{ fontSize: 28, lineHeight: 1.3 }}>{issue?.title || ""}</div>
            </div>
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                width: 280,
                padding: 18,
                borderRadius: 22,
                background: "rgba(249,115,22,0.18)",
              }}
            >
              <div style={{ fontSize: 18, color: "#fed7aa" }}>いま伸びてる</div>
              <div style={{ fontSize: 42, fontWeight: 700 }}>{issue?.trend24h || 0}%</div>
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}

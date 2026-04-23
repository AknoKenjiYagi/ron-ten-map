import { ImageResponse } from "next/og";

import { getIssueBySlug } from "@/lib/data/repository";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const issue = await getIssueBySlug(id);

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background:
            "linear-gradient(135deg, #0f172a 0%, #1e293b 42%, #7c2d12 100%)",
          color: "#f8fafc",
          padding: 48,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            border: "1px solid rgba(255,255,255,0.14)",
            borderRadius: 32,
            padding: 40,
            background: "rgba(15,23,42,0.34)",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ fontSize: 24, letterSpacing: 4, textTransform: "uppercase", color: "#cbd5e1" }}>いま伸びてる</div>
            <div style={{ display: "flex", gap: 12 }}>
              <div style={{ padding: "8px 14px", borderRadius: 999, background: "rgba(249,115,22,0.22)", fontSize: 24 }}>
                議論 {issue?.controversyScore ?? 0}
              </div>
            </div>
          </div>
          <div style={{ marginTop: 28, fontSize: 58, lineHeight: 1.18, fontWeight: 700 }}>{issue?.title ?? "Issue not found"}</div>
          <div style={{ marginTop: 20, fontSize: 28, lineHeight: 1.45, color: "#e2e8f0" }}>{issue?.summary ?? ""}</div>
          <div style={{ display: "flex", marginTop: 28, gap: 18 }}>
            {(issue?.stances ?? []).slice(0, 3).map((stance, index) => (
              <div
                key={stance.id || stance.name}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  flex: 1,
                  padding: 18,
                  borderRadius: 22,
                  background: "rgba(255,255,255,0.09)",
                }}
              >
                <div style={{ fontSize: 16, letterSpacing: 2, textTransform: "uppercase", color: "#cbd5e1" }}>論点 {index + 1}</div>
                <div style={{ marginTop: 8, fontSize: 24, fontWeight: 700 }}>{stance.name}</div>
                <div style={{ marginTop: 8, fontSize: 18, color: "#e2e8f0" }}>{stance.summary}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", marginTop: 28, gap: 24 }}>
            <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
              <div style={{ fontSize: 18, color: "#cbd5e1" }}>賛否分布</div>
              <div style={{ display: "flex", marginTop: 10, gap: 8, height: 18 }}>
                {(issue?.stances ?? []).slice(0, 3).map((stance) => (
                  <div
                    key={stance.id || stance.name}
                    style={{
                      width: `${Math.max(18, stance.interestScore)}%`,
                      borderRadius: 999,
                      background: stance.direction === "反対" ? "#f97316" : stance.direction === "賛成" ? "#14b8a6" : "#64748b",
                    }}
                  />
                ))}
              </div>
            </div>
            <div style={{ display: "flex", flexDirection: "column", width: 380 }}>
              <div style={{ fontSize: 18, color: "#cbd5e1" }}>代表引用</div>
              <div style={{ marginTop: 10, fontSize: 22, lineHeight: 1.45 }}>
                {issue?.sources?.[0]?.excerpt ?? ""}
              </div>
            </div>
          </div>
        </div>
      </div>
    ),
    size,
  );
}

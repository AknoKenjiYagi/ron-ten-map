import { ImageResponse } from "next/og";

import { getIssueBySlug } from "@/lib/data/repository";

export const size = {
  width: 1200,
  height: 630,
};

export const contentType = "image/png";

export default async function Image({
  params,
}: {
  params: Promise<{ id: string; stanceId: string }>;
}) {
  const { id, stanceId } = await params;
  const issue = await getIssueBySlug(id);
  const stance = issue?.stances.find((item) => (item.id || item.name) === stanceId);

  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: "linear-gradient(135deg, #111827 0%, #0f766e 45%, #7c2d12 100%)",
          color: "#f8fafc",
          padding: 52,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "100%",
            borderRadius: 32,
            padding: 40,
            background: "rgba(15,23,42,0.32)",
            border: "1px solid rgba(255,255,255,0.14)",
          }}
        >
          <div style={{ fontSize: 22, letterSpacing: 4, textTransform: "uppercase", color: "#cbd5e1" }}>stance unit</div>
          <div style={{ marginTop: 18, fontSize: 58, lineHeight: 1.15, fontWeight: 700 }}>{stance?.name ?? "Stance"}</div>
          <div style={{ marginTop: 14, fontSize: 26, lineHeight: 1.42 }}>{stance?.summary ?? issue?.summary ?? ""}</div>
          <div style={{ display: "flex", marginTop: 24, gap: 18 }}>
            <div style={{ flex: 1, padding: 18, borderRadius: 22, background: "rgba(255,255,255,0.1)" }}>
              <div style={{ fontSize: 18, color: "#cbd5e1" }}>支持率</div>
              <div style={{ marginTop: 10, fontSize: 40, fontWeight: 700 }}>{stance?.interestScore ?? 0}</div>
            </div>
            <div style={{ flex: 1, padding: 18, borderRadius: 22, background: "rgba(255,255,255,0.1)" }}>
              <div style={{ fontSize: 18, color: "#cbd5e1" }}>反対スタンス</div>
              <div style={{ marginTop: 10, fontSize: 28, lineHeight: 1.3 }}>
                {issue?.stances.find((item) => stance?.counterStanceIds?.includes(item.id || ""))?.name ?? "別視点"}
              </div>
            </div>
          </div>
          <div style={{ marginTop: 26, padding: 20, borderRadius: 24, background: "rgba(255,255,255,0.1)", fontSize: 24, lineHeight: 1.5 }}>
            {issue?.sources.find((source) => stance?.representativeSourceIds.includes(source.id))?.excerpt ?? ""}
          </div>
        </div>
      </div>
    ),
    size,
  );
}

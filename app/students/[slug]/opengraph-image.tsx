import { ImageResponse } from "next/og";
import { publicProfile } from "../../../lib/db";

export const dynamic = "force-dynamic";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export default async function Image({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const profile = await publicProfile(slug);
  if (!profile) return new Response(null, { status: 404, headers: { "Cache-Control": "no-store" } });
  return new ImageResponse(<div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 24, padding: 85, width: "100%", height: "100%", background: "#F4F2FF", color: "#252829" }}>
    <div style={{ fontSize: 30, color: "#5C1FD0" }}>Buildemics Student Directory</div>
    <div style={{ fontSize: 76, fontWeight: 700 }}>{profile.name}</div>
    <div style={{ fontSize: 36 }}>{profile.headline}</div>
    {profile.sample && <div style={{ fontSize: 22 }}>Fictional sample</div>}
  </div>, { ...size, headers: { "Cache-Control": "no-store" } });
}

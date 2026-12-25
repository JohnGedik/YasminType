import { ImageResponse } from "next/og";

const size = { width: 1200, height: 630 };

export function GET() {
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", flexDirection: "column", justifyContent: "center", padding: 90, background: "#f6f7f2", color: "#176b4c" }}>
      <div style={{ display: "flex", fontSize: 92, fontWeight: 700 }}>YasminType</div>
      <div style={{ display: "flex", fontSize: 36, marginTop: 28, color: "#1b2a24" }}>Calm, confident touch typing</div>
      <div style={{ display: "flex", fontSize: 24, marginTop: 40, color: "#8a691f" }}>English · Türkçe · Azərbaycanca · Español · Indonesia · Melayu · Filipino</div>
    </div>,
    size,
  );
}

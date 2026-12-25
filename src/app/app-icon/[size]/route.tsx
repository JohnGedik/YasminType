import { ImageResponse } from "next/og";

export function generateStaticParams() {
  return [{ size: "192" }, { size: "512" }];
}

export async function GET(_request: Request, { params }: { params: Promise<{ size: string }> }) {
  const { size } = await params;
  if (size !== "192" && size !== "512") return new Response("Not found", { status: 404 });
  const dimension = Number(size);
  return new ImageResponse(
    <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", background: "#176b4c" }}>
      <svg width="70%" height="70%" viewBox="0 0 40 40">
        <path d="M20 19C13 15 13 7 20 4c7 3 7 11 0 15Z" fill="#ffffff" />
        <path d="M21 20c4-7 12-7 15 0-3 7-11 7-15 0Z" fill="#ffffff" />
        <path d="M20 21c7 4 7 12 0 15-7-3-7-11 0-15Z" fill="#ffffff" />
        <path d="M19 20c-4 7-12 7-15 0 3-7 11-7 15 0Z" fill="#ffffff" />
        <circle cx="20" cy="20" r="4.2" fill="#D9AC52" />
      </svg>
    </div>,
    { width: dimension, height: dimension },
  );
}

import { ImageResponse } from "next/og";
export const dynamic = "force-static";
export function GET() {
  return new ImageResponse(
    (
      <div
        style={{
          display: "flex",
          width: "100%",
          height: "100%",
          background: "#b50920",
          color: "#fff",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 202,
          fontWeight: 700,
          letterSpacing: "-12px",
        }}
      >
        LB
      </div>
    ),
    { width: 512, height: 512 },
  );
}

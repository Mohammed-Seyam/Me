import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/site";

export const alt = siteConfig.title;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  const layers = ["API", "APPLICATION", "TRANSACTION ENGINE", "DATA LAYER"];
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          justifyContent: "space-between",
          padding: 72,
          background: "#111315",
          color: "#E8ECE8",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
          <div style={{ fontSize: 22, letterSpacing: 4, color: "#929B96" }}>BACKEND ENGINEER · EGYPT</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 76, lineHeight: 1.05, letterSpacing: -2 }}>Building systems.</div>
            <div style={{ fontSize: 76, lineHeight: 1.05, letterSpacing: -2, color: "#929B96" }}>
              Thinking beyond code.
            </div>
          </div>
          <div style={{ fontSize: 30 }}>{siteConfig.name}</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", justifyContent: "center", gap: 22 }}>
          {layers.map((l, i) => (
            <div
              key={l}
              style={{
                display: "flex",
                alignItems: "center",
                width: 300,
                height: 64,
                paddingLeft: 24,
                border: `1px solid ${i === 2 ? "#A3D977" : "#303735"}`,
                borderRadius: 8,
                background: "#1B2022",
                fontSize: 18,
                letterSpacing: 3,
                color: i === 2 ? "#A3D977" : "#929B96",
              }}
            >
              {l}
            </div>
          ))}
        </div>
      </div>
    ),
    size,
  );
}

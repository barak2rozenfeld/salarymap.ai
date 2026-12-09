import { ImageResponse } from "next/og";

export const alt = "SalaryCompare.ai: Visualizing the World's Salaries";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Dynamically generated Open Graph / Twitter card image.
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "radial-gradient(1000px 500px at 85% 0%, #0f2a24 0%, #070b10 55%)",
          padding: "72px",
          color: "#eafff8",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <div
            style={{
              width: 56,
              height: 56,
              borderRadius: 16,
              background: "#0b1016",
              border: "2px solid #34e3b0",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 30,
              color: "#34e3b0",
            }}
          >
            ↗
          </div>
          <div style={{ display: "flex", fontSize: 34, fontWeight: 700 }}>
            SalaryCompare<span style={{ color: "#34e3b0" }}>.ai</span>
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "0 18px",
              fontSize: 72,
              fontWeight: 800,
              lineHeight: 1.05,
              maxWidth: 940,
            }}
          >
            <span>Where in the world is your job</span>
            <span style={{ color: "#34e3b0" }}>worth the most?</span>
          </div>
          <div style={{ fontSize: 30, color: "#9fb0bd", maxWidth: 900 }}>
            Salaries vs. quality of life across 107 countries, built from World
            Bank, UNDP and US BLS data.
          </div>
        </div>

        <div style={{ display: "flex", gap: 14, fontSize: 24, color: "#6f8494" }}>
          <span>World Bank</span>
          <span>·</span>
          <span>UNDP HDI</span>
          <span>·</span>
          <span>US BLS</span>
        </div>
      </div>
    ),
    { ...size },
  );
}

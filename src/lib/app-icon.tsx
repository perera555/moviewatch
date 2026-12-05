import { ImageResponse } from "next/og";

/** Renders the CINEFLIX app icon at any size (used by PWA, Apple and favicon routes). */
export function renderAppIcon(size: number, { maskable = false } = {}) {
  const pad = maskable ? size * 0.2 : 0;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(circle at 70% 20%, #3a2a0b, #07070a 70%)",
          borderRadius: maskable ? 0 : size * 0.22,
          padding: pad,
        }}
      >
        <div
          style={{
            display: "flex",
            fontSize: size * (maskable ? 0.42 : 0.6),
            fontWeight: 900,
            color: "#d4a24c",
            letterSpacing: -size * 0.02,
            lineHeight: 1,
          }}
        >
          C
          <span style={{ color: "#ffffff", marginLeft: -size * 0.04 }}>F</span>
        </div>
      </div>
    ),
    { width: size, height: size },
  );
}

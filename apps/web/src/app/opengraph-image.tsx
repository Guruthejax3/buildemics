import { ImageResponse } from "next/og";

export const alt = "Buildemics Student Research Directory";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", padding: "66px 76px", color: "white", background: "linear-gradient(112deg, #b887f0 0%, #752bda 42%, #3416a2 100%)", fontFamily: "Arial, sans-serif", position: "relative", overflow: "hidden" }}>
      <div style={{ position: "absolute", right: -70, top: -150, width: 790, height: 570, border: "2px solid rgba(255,255,255,.2)", borderRadius: "50%" }} />
      <div style={{ position: "absolute", right: -100, top: -96, width: 800, height: 570, border: "2px solid rgba(255,255,255,.15)", borderRadius: "50%" }} />
      <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 31, fontWeight: 700, letterSpacing: -1 }}><span style={{ display: "flex", width: 48, height: 48, border: "1px solid rgba(255,255,255,.55)", borderRadius: 13, alignItems: "center", justifyContent: "center", fontSize: 30 }}>b</span>buildemics.</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
        <div style={{ fontSize: 17, letterSpacing: 3, color: "#e5d6ff" }}>THE STUDENT RESEARCH DIRECTORY</div>
        <div style={{ display: "flex", flexDirection: "column", maxWidth: 900, fontSize: 66, fontWeight: 700, lineHeight: 1.06, letterSpacing: -3 }}>Young Minds.<br />Real Research.<br />Lasting Impact.</div>
        <div style={{ fontSize: 24, color: "#f1eaff" }}>One to one with PhD researchers, grades 6 to 12.</div>
      </div>
    </div>,
    size,
  );
}

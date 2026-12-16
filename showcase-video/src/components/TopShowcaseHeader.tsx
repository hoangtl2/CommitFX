import React from "react";

export type PresetPillItem = {
  readonly id: string;
  readonly label: string;
  readonly dotColor: string;
};

export const TopShowcaseHeader: React.FC<{
  readonly season: "noel" | "tet";
  readonly activeId: string;
  readonly accentHex: string;
  readonly borderColor: string;
  readonly items: readonly PresetPillItem[];
}> = ({ season, activeId, accentHex, borderColor, items }) => {
  const isTet = season === "tet";

  return (
    <div
      style={{
        width: 1520,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        marginBottom: 22,
      }}
    >
      {/* Left Brand Mark + Edition Pill */}
      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 13,
            background: isTet
              ? "linear-gradient(135deg, #dc2626 0%, #991b1b 55%, #f59e0b 100%)"
              : "linear-gradient(135deg, #0d9488 0%, #0284c7 60%, #34d399 100%)",
            border: `1.5px solid ${borderColor}`,
            boxShadow: `0 8px 24px ${accentHex}44`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {isTet ? (
            <svg width={26} height={26} viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="6.2" r="3.6" fill="#fef08a" />
              <circle cx="17.5" cy="10.2" r="3.6" fill="#fde047" />
              <circle cx="15.4" cy="16.6" r="3.6" fill="#fef08a" />
              <circle cx="8.6" cy="16.6" r="3.6" fill="#fde047" />
              <circle cx="6.5" cy="10.2" r="3.6" fill="#fef08a" />
              <circle cx="12" cy="11.8" r="2.6" fill="#dc2626" />
              <circle cx="12" cy="11.8" r="1.2" fill="#ffffff" />
            </svg>
          ) : (
            <svg width={26} height={26} viewBox="0 0 24 24" fill="none">
              <path
                d="M12 2.5V21.5M3.8 7.2L20.2 16.8M20.2 7.2L3.8 16.8"
                stroke="#ffffff"
                strokeWidth="2.1"
                strokeLinecap="round"
              />
              <circle cx="12" cy="12" r="3" fill="#fde047" />
            </svg>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span
              style={{
                fontSize: 26,
                fontWeight: 800,
                color: "#ffffff",
                letterSpacing: "-0.025em",
                lineHeight: 1,
              }}
            >
              CommitFX
            </span>
            <span
              style={{
                fontSize: 12,
                fontWeight: 800,
                letterSpacing: "0.14em",
                color: isTet ? "#fef08a" : "#e0f2fe",
                background: isTet
                  ? "linear-gradient(90deg, rgba(185,28,28,0.85), rgba(217,119,6,0.75))"
                  : "linear-gradient(90deg, rgba(13,148,136,0.75), rgba(2,132,199,0.75))",
                border: `1px solid ${borderColor}`,
                padding: "4px 12px",
                borderRadius: 99,
              }}
            >
              {isTet ? "TẾT EDITION · 3 PRESETS" : "NOEL EDITION · 3 PRESETS"}
            </span>
          </div>
          <span
            style={{
              fontSize: 13.5,
              color: "rgba(226, 232, 240, 0.68)",
              fontWeight: 500,
            }}
          >
            GitHub Contribution Graph Visualizer · @hoanggg
          </span>
        </div>
      </div>

      {/* Right Interactive-Style 3-Preset Switcher Dock */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 8,
          padding: "7px 8px",
          borderRadius: 99,
          background: "rgba(9, 13, 22, 0.72)",
          border: "1px solid rgba(255, 255, 255, 0.12)",
          boxShadow: "0 12px 32px rgba(0, 0, 0, 0.4)",
        }}
      >
        {items.map((item, idx) => {
          const isActive = item.id === activeId;
          return (
            <div
              key={item.id}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 9,
                padding: "9px 18px",
                borderRadius: 99,
                background: isActive
                  ? isTet
                    ? "linear-gradient(135deg, rgba(185,28,28,0.9), rgba(127,29,29,0.9))"
                    : "linear-gradient(135deg, rgba(255,255,255,0.16), rgba(255,255,255,0.06))"
                  : "transparent",
                border: isActive
                  ? `1.2px solid ${borderColor}`
                  : "1.2px solid transparent",
                boxShadow: isActive ? `0 0 22px ${accentHex}44` : "none",
              }}
            >
              <div
                style={{
                  width: 9,
                  height: 9,
                  borderRadius: 99,
                  background: item.dotColor,
                  boxShadow: isActive ? `0 0 12px ${item.dotColor}` : "none",
                  opacity: isActive ? 1 : 0.45,
                }}
              />
              <span
                style={{
                  fontSize: 14,
                  fontWeight: isActive ? 800 : 600,
                  color: isActive ? "#ffffff" : "rgba(226, 232, 240, 0.55)",
                  letterSpacing: "-0.01em",
                }}
              >
                {idx + 1}. {item.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

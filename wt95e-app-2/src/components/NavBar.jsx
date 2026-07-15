import React from "react";
import { colors, fonts } from "../theme";

const TABS = [
  { id: "plan", label: "Your 30 Days" },
  { id: "tracker", label: "Reset Tracker" },
  { id: "journal", label: "Journal" },
];

export default function NavBar({ active, onChange }) {
  return (
    <nav style={{
      display: "flex",
      justifyContent: "center",
      gap: 4,
      marginBottom: 28,
      flexWrap: "wrap",
    }}>
      {TABS.map((tab) => {
        const isActive = active === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => onChange(tab.id)}
            style={{
              fontFamily: fonts.body,
              fontSize: 12.5,
              letterSpacing: "0.05em",
              textTransform: "uppercase",
              background: isActive ? colors.navy : "transparent",
              color: isActive ? colors.paper : colors.muted,
              border: `1px solid ${isActive ? colors.navy : colors.hairline}`,
              borderRadius: 20,
              padding: "8px 16px",
              cursor: "pointer",
            }}
          >
            {tab.label}
          </button>
        );
      })}
    </nav>
  );
}

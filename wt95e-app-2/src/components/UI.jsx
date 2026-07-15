import React from "react";
import { colors, fonts } from "../theme";

export function SealButton({ children, onClick, disabled, type = "button" }) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      style={{
        fontFamily: fonts.display,
        fontSize: 15,
        letterSpacing: "0.08em",
        textTransform: "uppercase",
        background: disabled ? "#c9c2b2" : colors.navy,
        color: colors.paper,
        border: "none",
        borderRadius: 2,
        padding: "14px 28px",
        cursor: disabled ? "default" : "pointer",
        boxShadow: disabled ? "none" : `0 2px 0 ${colors.navyDeep}`,
        transition: "transform 0.15s ease",
      }}
      onMouseDown={(e) => { if (!disabled) e.currentTarget.style.transform = "translateY(2px)"; }}
      onMouseUp={(e) => { e.currentTarget.style.transform = "translateY(0)"; }}
      onMouseLeave={(e) => { e.currentTarget.style.transform = "translateY(0)"; }}
    >
      {children}
    </button>
  );
}

export function Field({ label, children }) {
  return (
    <label style={{ display: "block", marginBottom: 22 }}>
      <span style={{
        display: "block",
        fontFamily: fonts.body,
        fontSize: 12,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        color: colors.muted,
        marginBottom: 8,
      }}>{label}</span>
      {children}
    </label>
  );
}

export function Card({ children, style }) {
  return (
    <div style={{
      background: colors.paper,
      borderRadius: 3,
      padding: "40px 32px",
      boxShadow: "0 12px 40px rgba(35,50,74,0.15)",
      border: `1px solid ${colors.hairline}`,
      ...style,
    }}>
      {children}
    </div>
  );
}

export function Eyebrow({ children }) {
  return (
    <div style={{
      display: "inline-block",
      background: colors.rust,
      color: colors.paper,
      fontFamily: fonts.body,
      fontSize: 11,
      letterSpacing: "0.08em",
      textTransform: "uppercase",
      padding: "4px 10px",
      borderRadius: 2,
      marginBottom: 18,
    }}>
      {children}
    </div>
  );
}

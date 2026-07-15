// Shared design tokens for When the 9-to-5 Ends companion app.
// Envelope/letter motif: navy envelope, cream paper, gold foil seal, rust wax.

export const colors = {
  paper: "#F3EEE3",
  paperDeep: "#EDE6D6",
  ink: "#292420",
  inkSoft: "#4a4438",
  muted: "#6b6255",
  hairline: "#ded4bd",
  navy: "#23324A",
  navyDeep: "#16202e",
  gold: "#B8892E",
  rust: "#9C4A32",
};

export const fonts = {
  display: "Georgia, 'Iowan Old Style', serif",
  body: "'Helvetica Neue', Arial, sans-serif",
};

export const inputStyle = {
  width: "100%",
  boxSizing: "border-box",
  fontFamily: fonts.display,
  fontSize: 17,
  color: colors.ink,
  background: "transparent",
  border: "none",
  borderBottom: `1.5px solid ${colors.gold}`,
  padding: "6px 2px 10px 2px",
  outline: "none",
};


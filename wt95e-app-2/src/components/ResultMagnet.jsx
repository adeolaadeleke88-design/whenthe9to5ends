import React, { useState } from "react";
import { colors, fonts } from "../theme";
import { SealButton, Field, Card, Eyebrow } from "./UI";

const WORRY_OPTIONS = [
  { id: "money", label: "Money running out" },
  { id: "purpose", label: "Feeling lost without the job title" },
  { id: "search", label: "Where to even start the job search" },
  { id: "confidence", label: "Confidence, after being let go" },
];

const inputStyle = {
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

export default function ResultMagnet({ onFinished }) {
  const [stage, setStage] = useState("envelope");
  const [severance, setSeverance] = useState("");
  const [outgoings, setOutgoings] = useState("");
  const [notice, setNotice] = useState("");
  const [worry, setWorry] = useState("");
  const [firstName, setFirstName] = useState("");
  const [result, setResult] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const canSubmit = severance && outgoings && notice && worry;

  async function generatePlan() {
    setStage("loading");
    setErrorMsg("");
    try {
      const weeksRunway = (parseFloat(severance) / parseFloat(outgoings)) * 4.33;

      const response = await fetch("/api/generate-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName,
          severance,
          outgoings,
          notice,
          worryLabel: WORRY_OPTIONS.find((w) => w.id === worry)?.label,
          weeksRunway: weeksRunway.toFixed(0),
        }),
      });

      if (response.status === 429) {
        const data = await response.json().catch(() => ({}));
        setErrorMsg(data.message || "Today's plans are all claimed. Please come back tomorrow.");
        setStage("limitReached");
        return;
      }
      if (!response.ok) throw new Error("API request failed");
      const parsed = await response.json();
      setResult({ ...parsed, weeksRunway: weeksRunway.toFixed(0) });
      setStage("result");

      // Save a lightweight record locally so the Reset Tracker can greet them
      // and pre-fill day 1, without needing any backend database.
      try {
        localStorage.setItem(
          "wt95e_plan",
          JSON.stringify({ firstName, worry, createdAt: new Date().toISOString() })
        );
      } catch (_) {
        // localStorage may be unavailable (private browsing); non-critical, so ignore.
      }
    } catch (err) {
      console.error(err);
      setErrorMsg("Something went wrong writing your plan. Please try again.");
      setStage("error");
    }
  }

  return (
    <div style={{ width: "100%", maxWidth: 480, margin: "0 auto" }}>
      {stage === "envelope" && (
        <div style={{
          background: colors.navy,
          borderRadius: 3,
          padding: "48px 32px",
          textAlign: "center",
          boxShadow: "0 12px 40px rgba(35,50,74,0.35)",
        }}>
          <div style={{
            width: 46, height: 46, borderRadius: "50%",
            background: colors.rust, margin: "0 auto 28px",
            display: "flex", alignItems: "center", justifyContent: "center",
            fontFamily: fonts.display, color: colors.paper, fontSize: 20,
            border: `2px solid ${colors.gold}`,
          }}>9→5</div>
          <h1 style={{ color: colors.paper, fontSize: 26, lineHeight: 1.35, margin: "0 0 14px", fontWeight: 400 }}>
            You didn't ask for this chapter. But you get to write what happens next.
          </h1>
          <p style={{ color: "#c9c2b2", fontFamily: fonts.body, fontSize: 15, lineHeight: 1.6, margin: "0 0 32px" }}>
            Answer four short questions. In under a minute, get a real First 30 Days
            plan built around your actual numbers, not a generic checklist.
          </p>
          <SealButton onClick={() => setStage("email")}>Open my plan</SealButton>
        </div>
      )}

      {stage === "email" && (
        <Card>
          <h2 style={{ fontSize: 21, color: colors.navy, margin: "0 0 4px", fontWeight: 400 }}>
            Where should we send it?
          </h2>
          <p style={{ fontFamily: fonts.body, fontSize: 13, color: colors.muted, margin: "0 0 28px" }}>
            Tap below, pop your email into the box that opens, and you'll join the
            When the 9-to-5 Ends list, for the occasional useful thing, nothing spammy.
            Then come straight back here for your plan.
          </p>
          <div style={{ textAlign: "center" }}>
            <a
              className="gumroad-button"
              href="https://whenthe9to5endss.gumroad.com/subscribe"
              target="_blank"
              rel="noreferrer"
              style={{
                display: "inline-block",
                fontFamily: fonts.display,
                fontSize: 15,
                letterSpacing: "0.08em",
                textTransform: "uppercase",
                background: colors.navy,
                color: colors.paper,
                border: "none",
                borderRadius: 2,
                padding: "14px 28px",
                textDecoration: "none",
                boxShadow: `0 2px 0 ${colors.navyDeep}`,
              }}
            >
              Join the list
            </a>
          </div>
          <div style={{ marginTop: 24, textAlign: "center" }}>
            <SealButton onClick={() => setStage("form")}>Continue to my plan</SealButton>
          </div>
        </Card>
      )}

      {stage === "form" && (
        <Card>
          <h2 style={{ fontSize: 21, color: colors.navy, margin: "0 0 4px", fontWeight: 400 }}>
            Let's build your plan
          </h2>
          <p style={{ fontFamily: fonts.body, fontSize: 13, color: colors.muted, margin: "0 0 28px" }}>
            Just for this plan. Nothing is sent anywhere except to generate your result.
          </p>

          <Field label="First name">
            <input style={inputStyle} value={firstName} onChange={(e) => setFirstName(e.target.value)} placeholder="e.g. Adeola" />
          </Field>
          <Field label="Redundancy or severance payout (£)">
            <input style={inputStyle} type="number" value={severance} onChange={(e) => setSeverance(e.target.value)} placeholder="e.g. 8000" />
          </Field>
          <Field label="Essential monthly outgoings (£)">
            <input style={inputStyle} type="number" value={outgoings} onChange={(e) => setOutgoings(e.target.value)} placeholder="e.g. 1800" />
          </Field>
          <Field label="Notice period (weeks)">
            <input style={inputStyle} type="number" value={notice} onChange={(e) => setNotice(e.target.value)} placeholder="e.g. 4" />
          </Field>
          <Field label="Right now, the biggest worry is">
            <select style={{ ...inputStyle, cursor: "pointer" }} value={worry} onChange={(e) => setWorry(e.target.value)}>
              <option value="">Choose one</option>
              {WORRY_OPTIONS.map((o) => (
                <option key={o.id} value={o.id}>{o.label}</option>
              ))}
            </select>
          </Field>

          <div style={{ marginTop: 30, textAlign: "center" }}>
            <SealButton onClick={generatePlan} disabled={!canSubmit}>Write my plan</SealButton>
          </div>
        </Card>
      )}

      {stage === "loading" && (
        <div style={{ textAlign: "center", padding: "60px 20px" }}>
          <div style={{
            width: 34, height: 34, margin: "0 auto 20px",
            border: `3px solid ${colors.hairline}`, borderTopColor: colors.gold,
            borderRadius: "50%", animation: "spin 0.9s linear infinite",
          }} />
          <style>{"@keyframes spin { to { transform: rotate(360deg); } }"}</style>
          <p style={{ color: colors.muted, fontFamily: fonts.body, fontSize: 14 }}>Sealing your plan...</p>
        </div>
      )}

      {stage === "error" && (
        <div style={{ textAlign: "center", padding: "40px 20px" }}>
          <p style={{ color: colors.rust, fontFamily: fonts.body, marginBottom: 20 }}>{errorMsg}</p>
          <SealButton onClick={generatePlan}>Try again</SealButton>
        </div>
      )}

      {stage === "limitReached" && (
        <div style={{
          background: colors.navy, borderRadius: 3, padding: "48px 32px", textAlign: "center",
        }}>
          <p style={{ color: colors.paper, fontFamily: fonts.display, fontSize: 19, lineHeight: 1.5, margin: "0 0 10px" }}>
            Today's plans are all claimed.
          </p>
          <p style={{ color: "#c9c2b2", fontFamily: fonts.body, fontSize: 14.5, lineHeight: 1.6, margin: 0 }}>
            {errorMsg}
          </p>
        </div>
      )}

      {stage === "result" && result && (
        <Card>
          <Eyebrow>Your First 30 Days</Eyebrow>
          <p style={{ fontSize: 19, color: colors.navy, lineHeight: 1.5, margin: "0 0 14px" }}>{result.greeting}</p>
          <p style={{
            fontFamily: fonts.body, fontSize: 14, color: colors.muted, lineHeight: 1.6,
            margin: "0 0 30px", borderLeft: `3px solid ${colors.gold}`, paddingLeft: 14,
          }}>
            {result.runwayLine}
          </p>

          {result.steps?.map((step, i) => (
            <div key={i} style={{
              marginBottom: 22, paddingBottom: 22,
              borderBottom: i < result.steps.length - 1 ? `1px solid ${colors.hairline}` : "none",
            }}>
              <div style={{
                fontFamily: fonts.body, fontSize: 11, letterSpacing: "0.08em",
                textTransform: "uppercase", color: colors.gold, marginBottom: 4,
              }}>{step.day}</div>
              <div style={{ fontSize: 17, color: colors.ink, marginBottom: 5 }}>{step.title}</div>
              <div style={{ fontFamily: fonts.body, fontSize: 14.5, color: colors.inkSoft, lineHeight: 1.55 }}>
                {step.detail}
              </div>
            </div>
          ))}

          <p style={{ fontSize: 15.5, color: colors.navy, lineHeight: 1.6, fontStyle: "italic", margin: "6px 0 32px" }}>
            {result.encouragement}
          </p>

          <div style={{ background: colors.navy, borderRadius: 3, padding: "22px 20px", textAlign: "center", marginBottom: 18 }}>
            <p style={{ color: colors.paper, fontFamily: fonts.body, fontSize: 13.5, lineHeight: 1.6, margin: "0 0 16px" }}>
              Want more than the plan on this screen? Pick what fits right now.
            </p>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
              <a
                className="gumroad-button"
                href="https://whenthe9to5endss.gumroad.com/l/aaumhe"
                target="_blank"
                rel="noreferrer"
                style={{
                  flex: "1 1 160px", maxWidth: 220,
                  display: "block", color: colors.ink, fontFamily: fonts.body,
                  fontSize: 12.5, lineHeight: 1.4, textDecoration: "none",
                  background: colors.paper, borderRadius: 3, padding: "12px 10px",
                }}
              >
                <span style={{ display: "block", fontWeight: 600, marginBottom: 3 }}>30-Day Reset Plan</span>
                <span style={{ color: colors.muted }}>The quick structure</span>
              </a>
              <a
                className="gumroad-button"
                href="https://whenthe9to5endss.gumroad.com/l/ntwxho"
                target="_blank"
                rel="noreferrer"
                style={{
                  flex: "1 1 160px", maxWidth: 220,
                  display: "block", color: colors.ink, fontFamily: fonts.body,
                  fontSize: 12.5, lineHeight: 1.4, textDecoration: "none",
                  background: colors.gold, borderRadius: 3, padding: "12px 10px",
                }}
              >
                <span style={{ display: "block", fontWeight: 600, marginBottom: 3 }}>Practical Guide</span>
                <span style={{ color: "#4a3a10" }}>The deeper version, worksheets included</span>
              </a>
            </div>
          </div>

          <div style={{ textAlign: "center" }}>
            <SealButton onClick={() => onFinished && onFinished()}>Start day 1 in the Reset Tracker</SealButton>
          </div>
        </Card>
      )}
    </div>
  );
}

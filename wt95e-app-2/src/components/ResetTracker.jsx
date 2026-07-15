import React, { useEffect, useState } from "react";
import { colors, fonts } from "../theme";
import { Card, Field } from "./UI";

const STORAGE_KEY = "wt95e_tracker_days";
const TOTAL_DAYS = 30;

function loadDays() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch (_) {
    return {};
  }
}

function saveDays(days) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(days));
  } catch (_) {
    // Non-critical if storage is unavailable.
  }
}

export default function ResetTracker() {
  const [days, setDays] = useState({});
  const [openDay, setOpenDay] = useState(null);
  const [noteDraft, setNoteDraft] = useState("");

  useEffect(() => {
    setDays(loadDays());
  }, []);

  const completedCount = Object.values(days).filter((d) => d?.done).length;

  function toggleDone(dayNum) {
    const next = {
      ...days,
      [dayNum]: { ...(days[dayNum] || {}), done: !days[dayNum]?.done },
    };
    setDays(next);
    saveDays(next);
  }

  function openNote(dayNum) {
    setOpenDay(dayNum);
    setNoteDraft(days[dayNum]?.note || "");
  }

  function saveNote() {
    const next = {
      ...days,
      [openDay]: { ...(days[openDay] || {}), note: noteDraft },
    };
    setDays(next);
    saveDays(next);
    setOpenDay(null);
  }

  return (
    <div style={{ width: "100%", maxWidth: 560, margin: "0 auto" }}>
      <Card>
        <h2 style={{ fontSize: 21, color: colors.navy, margin: "0 0 4px", fontWeight: 400 }}>
          Reset Tracker
        </h2>
        <p style={{ fontFamily: fonts.body, fontSize: 13, color: colors.muted, margin: "0 0 6px" }}>
          {completedCount} of {TOTAL_DAYS} days marked done. Saved on this device only.
        </p>
        <div style={{
          height: 6, borderRadius: 3, background: colors.hairline,
          overflow: "hidden", margin: "10px 0 28px",
        }}>
          <div style={{
            height: "100%", width: `${(completedCount / TOTAL_DAYS) * 100}%`,
            background: colors.gold, transition: "width 0.3s ease",
          }} />
        </div>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(64px, 1fr))",
          gap: 8,
        }}>
          {Array.from({ length: TOTAL_DAYS }, (_, i) => i + 1).map((dayNum) => {
            const dayData = days[dayNum] || {};
            return (
              <button
                key={dayNum}
                onClick={() => openNote(dayNum)}
                style={{
                  position: "relative",
                  fontFamily: fonts.body,
                  fontSize: 13,
                  padding: "10px 4px",
                  borderRadius: 3,
                  border: `1px solid ${dayData.done ? colors.gold : colors.hairline}`,
                  background: dayData.done ? "#f2e6c9" : "transparent",
                  color: colors.ink,
                  cursor: "pointer",
                }}
              >
                {dayNum}
                {dayData.note ? (
                  <span style={{
                    position: "absolute", top: 3, right: 5,
                    width: 5, height: 5, borderRadius: "50%", background: colors.rust,
                  }} />
                ) : null}
              </button>
            );
          })}
        </div>

        {openDay && (
          <div style={{
            marginTop: 28, paddingTop: 24, borderTop: `1px solid ${colors.hairline}`,
          }}>
            <Field label={`Day ${openDay} - mark it, add a note if you want`}>
              <textarea
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                rows={3}
                placeholder="What did you do today, however small?"
                style={{
                  width: "100%", boxSizing: "border-box", fontFamily: fonts.display,
                  fontSize: 15, color: colors.ink, background: "transparent",
                  border: `1px solid ${colors.hairline}`, borderRadius: 3,
                  padding: 10, outline: "none", resize: "vertical",
                }}
              />
            </Field>
            <div style={{ display: "flex", gap: 10 }}>
              <button
                onClick={() => { toggleDone(openDay); }}
                style={{
                  fontFamily: fonts.body, fontSize: 13, padding: "8px 14px",
                  borderRadius: 2, border: `1px solid ${colors.navy}`,
                  background: days[openDay]?.done ? colors.navy : "transparent",
                  color: days[openDay]?.done ? colors.paper : colors.navy,
                  cursor: "pointer",
                }}
              >
                {days[openDay]?.done ? "Marked done" : "Mark as done"}
              </button>
              <button
                onClick={saveNote}
                style={{
                  fontFamily: fonts.body, fontSize: 13, padding: "8px 14px",
                  borderRadius: 2, border: "none", background: colors.gold,
                  color: colors.ink, cursor: "pointer",
                }}
              >
                Save note
              </button>
              <button
                onClick={() => setOpenDay(null)}
                style={{
                  fontFamily: fonts.body, fontSize: 13, padding: "8px 14px",
                  borderRadius: 2, border: "none", background: "transparent",
                  color: colors.muted, cursor: "pointer",
                }}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}

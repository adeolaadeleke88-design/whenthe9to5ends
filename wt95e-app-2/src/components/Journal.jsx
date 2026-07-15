import React, { useEffect, useState } from "react";
import { colors, fonts } from "../theme";
import { Card, SealButton } from "./UI";

const STORAGE_KEY = "wt95e_journal_entries";

function loadEntries() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (_) {
    return [];
  }
}

function saveEntries(entries) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
  } catch (_) {
    // Non-critical if storage is unavailable.
  }
}

export default function Journal() {
  const [entries, setEntries] = useState([]);
  const [draft, setDraft] = useState("");

  useEffect(() => {
    setEntries(loadEntries());
  }, []);

  function addEntry() {
    if (!draft.trim()) return;
    const next = [
      { id: Date.now(), text: draft.trim(), date: new Date().toISOString() },
      ...entries,
    ];
    setEntries(next);
    saveEntries(next);
    setDraft("");
  }

  function deleteEntry(id) {
    const next = entries.filter((e) => e.id !== id);
    setEntries(next);
    saveEntries(next);
  }

  return (
    <div style={{ width: "100%", maxWidth: 560, margin: "0 auto" }}>
      <Card>
        <h2 style={{ fontSize: 21, color: colors.navy, margin: "0 0 4px", fontWeight: 400 }}>
          Journal
        </h2>
        <p style={{ fontFamily: fonts.body, fontSize: 13, color: colors.muted, margin: "0 0 24px" }}>
          A private space to write it out. Saved on this device only.
        </p>

        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={4}
          placeholder="What's true today?"
          style={{
            width: "100%", boxSizing: "border-box", fontFamily: fonts.display,
            fontSize: 16, color: colors.ink, background: "transparent",
            border: `1px solid ${colors.hairline}`, borderRadius: 3,
            padding: 12, outline: "none", resize: "vertical", marginBottom: 14,
          }}
        />
        <div style={{ textAlign: "right", marginBottom: 30 }}>
          <SealButton onClick={addEntry} disabled={!draft.trim()}>Save entry</SealButton>
        </div>

        {entries.length === 0 && (
          <p style={{ fontFamily: fonts.body, fontSize: 13.5, color: colors.muted, fontStyle: "italic" }}>
            Nothing written yet. Your first entry will show up here.
          </p>
        )}

        {entries.map((entry) => (
          <div key={entry.id} style={{
            marginBottom: 18, paddingBottom: 18, borderBottom: `1px solid ${colors.hairline}`,
          }}>
            <div style={{
              display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6,
            }}>
              <span style={{ fontFamily: fonts.body, fontSize: 11.5, letterSpacing: "0.05em", textTransform: "uppercase", color: colors.gold }}>
                {new Date(entry.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
              </span>
              <button
                onClick={() => deleteEntry(entry.id)}
                style={{ background: "none", border: "none", color: colors.muted, fontFamily: fonts.body, fontSize: 12, cursor: "pointer" }}
              >
                Delete
              </button>
            </div>
            <p style={{ fontSize: 15.5, color: colors.inkSoft, lineHeight: 1.6, whiteSpace: "pre-wrap", margin: 0 }}>
              {entry.text}
            </p>
          </div>
        ))}
      </Card>
    </div>
  );
}

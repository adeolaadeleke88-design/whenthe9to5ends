import React, { useState } from "react";
import { colors } from "./theme";
import NavBar from "./components/NavBar";
import ResultMagnet from "./components/ResultMagnet";
import ResetTracker from "./components/ResetTracker";
import Journal from "./components/Journal";

export default function App() {
  const [tab, setTab] = useState("plan");

  return (
    <div style={{
      minHeight: "100vh",
      background: colors.paperDeep,
      backgroundImage: "radial-gradient(circle at 20% 10%, #f3eee3 0%, #EDE6D6 60%)",
      padding: "32px 16px",
    }}>
      <NavBar active={tab} onChange={setTab} />
      {tab === "plan" && <ResultMagnet onFinished={() => setTab("tracker")} />}
      {tab === "tracker" && <ResetTracker />}
      {tab === "journal" && <Journal />}
    </div>
  );
}

import { useConnect } from "redux-bundler-hook";
import { STATE_DATA } from "../bundles/quiz-bundle.js";

export default function QuizPanel() {
  const {
    quizTarget: target,
    quizPhase: phase,
    quizChances: chances,
    quizLastGuess: lastGuess,
    quizScore: score,
    quizRounds: rounds,
    quizCapitalOptions: capitalOptions,
    doQuizCapitalGuess,
    doQuizNext,
  } = useConnect(
    "selectQuizTarget",
    "selectQuizPhase",
    "selectQuizChances",
    "selectQuizLastGuess",
    "selectQuizScore",
    "selectQuizRounds",
    "selectQuizCapitalOptions",
    "doQuizCapitalGuess",
    "doQuizNext"
  );

  const correctCapital = STATE_DATA[target] || "";

  // Compute textual status messages context matching steps dynamically
  let status;
  if (phase === "guessing-state") {
    if (lastGuess && !lastGuess.correct) {
      status = <p style={{ color: "#dc2626", margin: "4px 0" }}>That was {lastGuess.name || "open water"}. {chances} chance{chances === 1 ? "" : "s"} left for this round.</p>;
    } else {
      status = <p style={{ color: "#64748b", margin: "4px 0" }}>Step 1: Click the correct shape of the state on the map canvas.</p>;
    }
  } else if (phase === "guessing-capital") {
    if (lastGuess && !lastGuess.correct) {
      status = <p style={{ color: "#dc2626", margin: "4px 0" }}>❌ "{lastGuess.name}" is incorrect! {chances} chance{chances === 1 ? "" : "s"} left total.</p>;
    } else {
      status = <p style={{ color: "#2563eb", fontWeight: "600", margin: "4px 0" }}>📍 State Found! Step 2: Select the correct capital city below.</p>;
    }
  } else if (phase === "correct") {
    status = <p style={{ color: "#16a34a", fontWeight: "600", margin: "4px 0" }}>✅ Awesome! The capital of {target} is indeed {correctCapital}!</p>;
  } else if (phase === "revealed") {
    status = <p style={{ color: "#ea580c", fontWeight: "600", margin: "4px 0" }}>❌ Out of chances! The state was {target} and its capital is {correctCapital}.</p>;
  }

  return (
    <div style={{ padding: "20px", display: "flex", flexDirection: "column", height: "100%", boxSizing: "border-box" }}>
      <h3 style={{ margin: "0 0 12px 0", fontSize: "18px", color: "#0f172a" }}>US State & Capital Quiz</h3>
      
      <div style={{ marginBottom: "16px" }}>
        <span style={{ fontSize: "13px", color: "#64748b" }}>Target Destination:</span>
        <div style={{ fontSize: "28px", fontWeight: "800", color: "#0f172a", marginTop: "2px" }}>
          {target}
        </div>
      </div>
      
      {/* Visual representations of pooled round strikes */}
      <div style={{ display: "flex", gap: "6px", marginBottom: "16px" }}>
        {[0, 1, 2].map((i) => (
          <span 
            key={i} 
            style={{
              width: "12px",
              height: "12px",
              borderRadius: "50%",
              display: "inline-block",
              background: i < chances ? "#22c55e" : "#cbd5e1"
            }}
          />
        ))}
      </div>

      {/* Multiple-Choice Capital Buttons Interface Section */}
      {phase === "guessing-capital" && capitalOptions && (
        <div style={{ display: "flex", flexDirection: "column", gap: "8px", margin: "12px 0" }}>
          <span style={{ fontSize: "13px", color: "#475569", fontWeight: "500" }}>What is the capital of {target}?</span>
          {capitalOptions.map((capital) => (
            <button
              key={capital}
              type="button"
              onClick={() => doQuizCapitalGuess && doQuizCapitalGuess(capital)}
              style={{
                width: "100%",
                padding: "10px 14px",
                background: "#ffffff",
                border: "2px solid #e2e8f0",
                borderRadius: "6px",
                textAlign: "left",
                cursor: "pointer",
                fontWeight: "500",
                color: "#1e293b",
                transition: "all 0.2s"
              }}
              onMouseEnter={(e) => e.currentTarget.style.borderColor = "#2563eb"}
              onMouseLeave={(e) => e.currentTarget.style.borderColor = "#e2e8f0"}
            >
              🏢 {capital}
            </button>
          ))}
        </div>
      )}

      <div style={{ flex: 1, marginTop: "8px" }}>
        {status}
      </div>

      {(phase === "correct" || phase === "revealed") && (
        <button 
          type="button" 
          onClick={doQuizNext}
          style={{
            width: "100%",
            padding: "12px",
            background: "#2563eb",
            color: "#fff",
            border: "none",
            borderRadius: "6px",
            cursor: "pointer",
            fontWeight: "500",
            marginBottom: "12px"
          }}
        >
          Next state →
        </button>
      )}

      <div style={{ borderTop: "1px solid #e2e8f0", paddingTop: "12px", fontWeight: "600", fontSize: "14px", color: "#475569" }}>
        Score: {score} {rounds ? ` / ${rounds} (${Math.round((score / rounds) * 100)}%)` : ""}
      </div>
    </div>
  );
}

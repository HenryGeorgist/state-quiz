import { useConnect } from "redux-bundler-hook";
import MapView from "./components/MapView.jsx";
import QuizPanel from "./components/QuizPanel.jsx";
import FccPanel from "./components/FccPanel.jsx";

export default function App() {
  // Pull evaluated raw values directly by omitting the word "select"
  const { quizTarget: target, quizPhase: phase } = useConnect(
    "selectQuizTarget",
    "selectQuizPhase"
  );

  return (
    <div className="app-shell">
      <div className="map-container">
        {/* Sends pristine strings directly down to trigger the layer style hook */}
        <MapView target={target || ""} phase={phase || "guessing"} />
      </div>

      <div className="control-sidebar">
        <div className="panel-section">
          <QuizPanel />
        </div>
      </div>
    </div>
  );
}


import { useEffect, useState } from "react";
import "./AnnoyingStart.css";

export default function AnnoyingStart({ onStart }) {
  const [stage, setStage] = useState(0);
  const [message, setMessage] = useState(
    "Please wait while we question your life choices."
  );
  const [progress, setProgress] = useState(0);
  const [attempts, setAttempts] = useState(0);
  const [buttonPosition, setButtonPosition] = useState({
    left: "50%",
    top: "50%",
  });

  // Fake choices that don't actually help
  const annoyingChoices = [
    "I WANT AN EASY GAME",
    "CAN I SKIP THIS?",
    "I AM VERY IMPATIENT",
  ];

  const annoyingReplies = [
    "Easy? That's adorable.",
    "Skipping is a premium feature. Just kidding. No.",
    "Your impatience has been recorded and ignored.",
  ];

  // Loading bar: gets stuck at 99% before completing
  useEffect(() => {
    if (stage !== 2) return;

    setProgress(0);

    let value = 0;

    const interval = setInterval(() => {
      value += value < 85 ? 5 : value < 99 ? 2 : 0;

      if (value >= 99) {
        value = 99;
        setProgress(99);
        clearInterval(interval);

        setTimeout(() => {
          setProgress(100);
          setMessage("Congratulations. You did absolutely nothing.");
          setTimeout(() => setStage(3), 900);
        }, 1800);
      } else {
        setProgress(value);
      }
    }, 100);

    return () => clearInterval(interval);
  }, [stage]);

  function handleFakeChoice(index) {
    setMessage(annoyingReplies[index]);
  }

  function moveStartButton() {
    if (attempts < 3) {
      const positions = [
        { left: "18%", top: "22%" },
        { left: "75%", top: "70%" },
        { left: "72%", top: "18%" },
      ];

      setButtonPosition(positions[attempts]);
      setAttempts((previous) => previous + 1);
      setMessage("TOO SLOW. THE BUTTON IS ALSO SCARED OF YOU.");
    } else {
      onStart();
    }
  }

  return (
    <div className="annoying-start-screen">
      <div className="annoying-start-card">

        <div className="startup-topline">
          <span className="startup-dot"></span>
          SYSTEM STATUS: QUESTIONABLE
          <span className="startup-version">v0.0.1</span>
        </div>

        <div className="startup-content">

          {stage === 0 && (
            <>
              <div className="startup-warning">⚠ ATTENTION HUMAN ⚠</div>

              <h1>
                WELCOME TO
                <br />
                <span>RUN FOR YOUR SANITY</span>
              </h1>

              <p className="startup-description">
                You are about to enter a game designed to test your
                reflexes, patience, and ability to question your decisions.
              </p>

              <div className="startup-message">
                {message}
              </div>

              <button
                className="startup-main-button"
                onClick={() => {
                  setStage(1);
                  setMessage("Choose wisely. Not that it matters.");
                }}
              >
                I AM READY
                <span> →</span>
              </button>

              <p className="startup-small">
                By continuing, you agree to absolutely nothing.
              </p>
            </>
          )}

          {stage === 1 && (
            <>
              <div className="startup-warning">STEP 01 / UNNECESSARY QUESTIONS</div>

              <h1>
                BEFORE WE BEGIN,
                <br />
                <span>LET'S MAKE THIS AWKWARD.</span>
              </h1>

              <p className="startup-description">
                How would you like your suffering today?
              </p>

              <div className="startup-choices">
                {annoyingChoices.map((choice, index) => (
                  <button
                    key={choice}
                    className="startup-choice-button"
                    onClick={() => handleFakeChoice(index)}
                  >
                    {choice}
                  </button>
                ))}
              </div>

              <div className="startup-message">
                {message}
              </div>

              <button
                className="startup-main-button"
                onClick={() => {
                  setStage(2);
                  setMessage("Preparing your completely unnecessary experience...");
                }}
              >
                CONTINUE ANYWAY →
              </button>
            </>
          )}

          {stage === 2 && (
            <>
              <div className="startup-warning">STEP 02 / PLEASE BE PATIENT</div>

              <h1>
                PREPARING YOUR
                <br />
                <span>BAD DECISIONS...</span>
              </h1>

              <p className="startup-description">
                We are checking whether you deserve to play.
              </p>

              <div className="startup-progress-wrapper">
                <div className="startup-progress-label">
                  <span>LOADING SANITY</span>
                  <strong>{progress}%</strong>
                </div>

                <div className="startup-progress-track">
                  <div
                    className="startup-progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <div className="startup-message">
                {progress === 99
                  ? "Almost there... just kidding, wait."
                  : message}
              </div>

              <p className="startup-small">
                Please do not refresh. We have no idea what we're doing.
              </p>
            </>
          )}

          {stage === 3 && (
            <>
              <div className="startup-warning">FINAL STEP / GOOD LUCK</div>

              <h1>
                FINALLY.
                <br />
                <span>ALMOST THERE.</span>
              </h1>

              <p className="startup-description">
                Click the button below to begin your questionable journey.
              </p>

              <div className="startup-final-area">
                <button
                  className="startup-main-button startup-moving-button"
                  style={{
                    left: buttonPosition.left,
                    top: buttonPosition.top,
                  }}
                  onClick={moveStartButton}
                >
                  START GAME →
                </button>
              </div>

              <div className="startup-message">
                {message}
              </div>

              <p className="startup-small">
                Attempts remaining: {Math.max(0, 3 - attempts)}
              </p>
            </>
          )}

        </div>

        <div className="startup-footer">
          <span>RUN FOR YOUR SANITY</span>
          <span>PLEASE DON'T BLAME US.</span>
        </div>

      </div>
    </div>
  );
}

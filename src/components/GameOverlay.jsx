
export default function GameOverlay({
  status,
  hud,
  best,
  onStart,
  onResume,
}) {
  if (status === "running") return null;

  if (status === "ready") {
    return (
      <div className="overlay">
        <div className="overlay-box">
          <span className="overlay-emoji">🏃</span>

          <p className="eyebrow">A PEACEFUL LITTLE RUN</p>

          <h2>How hard can it be?</h2>

          <p>
            Jump over obstacles. Find the jump button.
            Question your decisions.
          </p>

          <button className="primary-button" onClick={onStart}>
            START RUNNING →
          </button>

          <small>TIP: SPACE / ↑ also jumps.</small>
        </div>
      </div>
    );
  }

  if (status === "paused") {
    return (
      <div className="overlay">
        <div className="overlay-box">
          <span className="overlay-emoji">⏸️</span>

          <h2>Actually paused.</h2>

          <p>Take a breath. The road will wait.</p>

          <button className="primary-button" onClick={onResume}>
            RESUME RUN →
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="overlay">
      <div className="overlay-box">
        <span className="overlay-emoji">💀</span>

        <p className="eyebrow">RUN TERMINATED</p>

        <h2>Well, that happened.</h2>

        <p>
          You survived <b>{hud.distance} metres</b>.
          The path remains undefeated.
        </p>

        <div className="result-grid">
          <span>
            FINAL SCORE
            <b>{hud.score}</b>
          </span>

          <span>
            BEST DISTANCE
            <b>{best}m</b>
          </span>

          <span>
            RAGE LEVEL
            <b>{hud.rage}%</b>
          </span>
        </div>

        <button className="primary-button" onClick={onStart}>
          TRY AGAIN ↻
        </button>
      </div>
    </div>
  );
}

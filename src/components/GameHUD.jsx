
export default function GameHUD({ hud, best }) {
  return (
    <div className="stats-row">
      <div className="stat">
        <span>DISTANCE</span>
        <strong>
          {hud.distance}<small>m</small>
        </strong>
      </div>

      <div className="stat">
        <span>SCORE</span>
        <strong>{hud.score}</strong>
      </div>

      <div className="stat">
        <span>LIVES</span>
        <strong className="hearts">
          {[0, 1, 2].map((life) => (
            <b
              key={life}
              className={life < hud.lives ? "alive" : "dead"}
            >
              ♥
            </b>
          ))}
        </strong>
      </div>

      <div className="stat rage-stat">
        <span>RAGE METER</span>
        <strong>{hud.rage}%</strong>

        <div className="rage-track">
          <i style={{ width: `${hud.rage}%` }} />
        </div>
      </div>
    </div>
  );
}

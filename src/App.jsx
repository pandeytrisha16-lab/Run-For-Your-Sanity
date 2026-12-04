
import { useEffect, useState } from "react";

import AnnoyingStart from "./components/AnnoyingStart";
import useGameEngine from "./hooks/useGameEngine";
import JumpButton from "./components/JumpButton";
import GameCanvas from "./components/GameCanvas";
import GameHUD from "./components/GameHUD";
import GameOverlay from "./components/GameOverlay";

import "./App.css";

export default function App() {
  const [introComplete, setIntroComplete] = useState(false);

  const game = useGameEngine();

  useEffect(() => {
    function handleKeyDown(event) {
      // Completely block keyboard jumping
      if (
        event.code === "Space" ||
        event.code === "ArrowUp"
      ) {
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }

      // Escape is the only keyboard control
      if (
        introComplete &&
        event.code === "Escape" &&
        game.status === "running"
      ) {
        game.pauseGame();
      }
    }

    window.addEventListener("keydown", handleKeyDown, true);

    return () => {
      window.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [game, introComplete]);

  // Decide which rotation animation should play
  const rotationClass =
    game.chaos?.rotation === 360
      ? "chaos-spin-clockwise"
      : game.chaos?.rotation === -360
        ? "chaos-spin-reverse"
        : "";

  return (
    <main className="app-shell">

      {/* HEADER */}

      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">↗</span>
          RUN FOR YOUR SANITY
        </div>

        <div className="top-actions">
          <span className="best-chip">
            🏆 BEST: {game.best}m
          </span>

          <button
            className="sound-button"
            onClick={game.toggleSound}
          >
            {game.soundOn ? "🔊 SOUND ON" : "🔇 SOUND OFF"}
          </button>
        </div>
      </header>

      {/* MAIN GAME */}

      <section className="game-card">

        <div className="game-heading">
          <div>
            <p className="eyebrow">
              THE WORLD'S LEAST COOPERATIVE RUNNER
            </p>

            <h1>
              Just keep running<span>.</span>
            </h1>

            <p className="subheading">
              The path is simple. The controls have other plans.
            </p>
          </div>

          <div className="mode-pill">
            <i /> ENDLESS MODE
          </div>
        </div>

        {/* HUD */}

        <GameHUD
          hud={game.hud}
          best={game.best}
        />

        {/* GAME AREA */}

        <div className={`arena-wrap ${rotationClass}`}>

          <GameCanvas canvasRef={game.canvasRef} />

          <GameOverlay
            status={game.status}
            hud={game.hud}
            best={game.best}
            onStart={game.startGame}
            onResume={game.resumeGame}
          />

          {/* MOVING JUMP BUTTON */}

          {game.status === "running" && (
            <JumpButton
              position={game.jumpPos}
              fakeButtons={game.fakeButtons}
              onJump={game.jump}
            />
          )}

          {game.status === "running" && (
            <>
              <button
                className="pause-button"
                onClick={game.pauseGame}
                aria-label="Pause game"
              >
                Ⅱ
              </button>

              {game.toast && (
                <div className="toast">
                  {game.toast}
                </div>
              )}

              {game.countdown && (
                <div className="countdown">
                  3… 2… WAIT, WHAT?
                </div>
              )}
            </>
          )}
        </div>

        <div className="below-arena">
          <div className="hint">
            <span className="hint-icon">!</span>

            <span>
              <b>PRO TIP:</b> The jump button is not your friend.
            </span>
          </div>

          <div className="controls">
            <span>ESC PAUSE</span>
            <span>3 LIVES</span>
          </div>
        </div>

      </section>

      {/* EXTRA GAME INFORMATION */}

      <section className="bottom-grid">

        <div className="info-card">
          <div className="card-title">
            ⚡ CHAOS PROGRESSION
          </div>

          <div className="progress-steps">
            <div>
              <b>01</b>
              <span>
                <strong>Warm-up</strong>
                <small>Surprise obstacles</small>
              </span>
            </div>

            <div>
              <b>02</b>
              <span>
                <strong>Button panic</strong>
                <small>Teleporting jump control</small>
              </span>
            </div>

            <div>
              <b>03</b>
              <span>
                <strong>Trust issues</strong>
                <small>Fake obstacles + messages</small>
              </span>
            </div>

            <div>
              <b>04</b>
              <span>
                <strong>Full chaos</strong>
                <small>Fake buttons + countdowns</small>
              </span>
            </div>
          </div>
        </div>

        <div className="info-card">
          <div className="card-title">
            📊 THIS RUN'S CHAOS REPORT
          </div>

          <div className="mini-stats">
            <div>
              <strong>{game.stats.jumps}</strong>
              <span>JUMPS</span>
            </div>

            <div>
              <strong>{game.stats.misses}</strong>
              <span>HITS</span>
            </div>

            <div>
              <strong>{game.stats.fakes}</strong>
              <span>FAKE BUTTONS</span>
            </div>

            <div>
              <strong>{game.stats.dodged}</strong>
              <span>OBSTACLES CLEARED</span>
            </div>
          </div>

          <p className="tiny-note">
            Your best distance is saved on this device.
          </p>
        </div>

      </section>

      <footer>
        MADE WITH QUESTIONABLE UX DECISIONS
        <span>✦</span>
        PLEASE DON'T BLAME THE RUNNER
      </footer>

      {/* ANNOYING INTRO SCREEN */}

      {!introComplete && (
        <AnnoyingStart
          onStart={() => {
            setIntroComplete(true);
            game.startGame();
          }}
        />
      )}

    </main>
  );
}

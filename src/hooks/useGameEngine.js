
import { useCallback, useEffect, useRef, useState } from "react";

import {
  GAME_WIDTH,
  GAME_HEIGHT,
  GROUND_Y,
  PLAYER_X,
  GAME_CONFIG,
  DIFFICULTY_STAGES,
  ANNOYING_MESSAGES,
} from "../utils/gameConfig";

import { createChaosEngine } from "../chaos/chaosEngine";

const PATH_TILT = {
  min: -7,
  max: 7,
  changeInterval: 950,
  smoothness: 0.055,
};

function updatePathTilt(game, deltaTime) {
  const now = performance.now();
  const intensity = Math.min(1.65, 1 + game.distance / 900);

  if (now - game.lastTiltChange >= PATH_TILT.changeInterval) {
    const direction = Math.random() < 0.5 ? -1 : 1;
    const amount =
      PATH_TILT.min +
      Math.random() * (PATH_TILT.max - PATH_TILT.min);

    game.targetPathTilt = direction * Math.abs(amount) * intensity;
    game.lastTiltChange = now;
  }

  const smoothing = Math.min(1, PATH_TILT.smoothness * deltaTime);

  game.pathTilt +=
    (game.targetPathTilt - game.pathTilt) * smoothing;
}

export default function useGameEngine() {
  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const audioRef = useRef(null);
  const chaosEngineRef = useRef(null);

  if (!chaosEngineRef.current) {
    chaosEngineRef.current = createChaosEngine();
  }

  const [status, setStatus] = useState("ready");

  const [hud, setHud] = useState({
    distance: 0,
    score: 0,
    lives: 3,
    rage: 0,
  });

  const [best, setBest] = useState(
    () => Number(localStorage.getItem("sanity-best") || 0)
  );

  const [stats, setStats] = useState({
    jumps: 0,
    misses: 0,
    fakes: 0,
    dodged: 0,
  });

  const [jumpPos, setJumpPos] = useState({
    right: 7,
    bottom: 20,
  });

  const [fakeButtons, setFakeButtons] = useState([]);
  const [toast, setToast] = useState("");
  const [countdown, setCountdown] = useState(false);
  const [soundOn, setSoundOn] = useState(false);

  const [chaos, setChaos] = useState({
    name: "",
    gravity: 1,
    float: false,
    weather: "none",
    timeOfDay: "day",
    season: "spring",
    rotation: 0,
    tilt: 0,
    shake: 0,
    speed: 1,
    active: false,
    eventChanged: false,
  });

  const showMessage = useCallback((message) => {
    setToast(message);

    window.clearTimeout(showMessage.timer);

    showMessage.timer = window.setTimeout(() => {
      setToast("");
    }, 1900);
  }, []);

  const playSound = useCallback((frequency = 450, duration = 0.08) => {
    if (!soundOn) return;

    try {
      const AudioContext =
        window.AudioContext || window.webkitAudioContext;

      if (!audioRef.current) {
        audioRef.current = new AudioContext();
      }

      const audio = audioRef.current;
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();

      oscillator.frequency.value = frequency;

      gain.gain.setValueAtTime(0.06, audio.currentTime);
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        audio.currentTime + duration
      );

      oscillator.connect(gain);
      gain.connect(audio.destination);

      oscillator.start();
      oscillator.stop(audio.currentTime + duration);
    } catch {
      console.log("Audio unavailable");
    }
  }, [soundOn]);

  const startGame = useCallback(() => {
    chaosEngineRef.current.reset();

    setChaos({
      name: "",
      gravity: 1,
      float: false,
      weather: "none",
      timeOfDay: "day",
      season: "spring",
      rotation: 0,
      tilt: 0,
      shake: 0,
      speed: 1,
      active: false,
      eventChanged: false,
    });

    gameRef.current = {
      running: true,
      frame: 0,
      distance: 0,
      score: 0,
      lives: GAME_CONFIG.initialLives,
      rage: 0,

      pathTilt: 0,
      targetPathTilt: 0,
      lastTiltChange: performance.now(),
      tiltIntensity: 1,

      speed: GAME_CONFIG.initialSpeed,
      spawn: GAME_CONFIG.obstacleSpawnInterval,
      obstacles: [],
      playerY: GROUND_Y,
      velocityY: 0,
      jumping: false,
      invulnerability: 0,
      buttonTimer: 0,
      messageTimer: 0,
      countdownTimer: 0,
      lastHudUpdate: 0,
      lastMessage: 0,

      chaos: {
        timeOfDay: "day",
        season: "spring",
        weather: "none",
        gravity: 1,
        speed: 1,
        tilt: 0,
      },
    };

    setHud({
      distance: 0,
      score: 0,
      lives: GAME_CONFIG.initialLives,
      rage: 0,
    });

    setStats({
      jumps: 0,
      misses: 0,
      fakes: 0,
      dodged: 0,
    });

    setJumpPos({
      right: 7,
      bottom: 20,
    });

    setFakeButtons([]);
    setToast("");
    setCountdown(false);
    setStatus("running");

    showMessage("GOOD LUCK. YOU'LL NEED IT.");
  }, [showMessage]);

  const jump = useCallback((isFake = false) => {
    const game = gameRef.current;

    if (!game || !game.running) return;

    if (isFake) {
      game.rage = Math.min(100, game.rage + 7);

      setStats((previous) => ({
        ...previous,
        fakes: previous.fakes + 1,
      }));

      showMessage("THAT BUTTON WAS DECORATIVE.");
      return;
    }

    if (!game.jumping && game.playerY >= GROUND_Y - 1) {
      game.velocityY = GAME_CONFIG.jumpStrength;
      game.jumping = true;

      setStats((previous) => ({
        ...previous,
        jumps: previous.jumps + 1,
      }));

      playSound(520);
    }
  }, [playSound, showMessage]);

  const pauseGame = useCallback(() => {
    if (gameRef.current) {
      gameRef.current.running = false;
    }

    setStatus("paused");
  }, []);

  const resumeGame = useCallback(() => {
    if (gameRef.current) {
      gameRef.current.running = true;
    }

    setStatus("running");
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) return;

    const ctx = canvas.getContext("2d");

    let animationId;
    let previousTime = 0;

    // BACKGROUND

    function drawBackground(game) {
      const effects = game?.chaos || {};

      const night = effects.timeOfDay === "night";
      const season = effects.season || "spring";

      const skyColors = night
        ? ["#10172f", "#28385b"]
        : season === "summer"
          ? ["#70c9ef", "#f8e4a2"]
          : season === "autumn"
            ? ["#e8a16b", "#f4d4a0"]
            : season === "winter"
              ? ["#9abbd1", "#e1edf0"]
              : ["#bce9f2", "#eff5d5"];

      const gradient = ctx.createLinearGradient(
        0,
        0,
        0,
        GAME_HEIGHT
      );

      gradient.addColorStop(0, skyColors[0]);
      gradient.addColorStop(1, skyColors[1]);

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      if (night) {
        ctx.fillStyle = "#f4f0d0";
        ctx.beginPath();
        ctx.arc(835, 75, 27, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#10172f";
        ctx.beginPath();
        ctx.arc(847, 65, 25, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "rgba(255,255,255,0.85)";

        for (let i = 0; i < 65; i++) {
          const x = (i * 157) % GAME_WIDTH;
          const y = (i * 67) % 210;
          const size = i % 4 === 0 ? 2 : 1;

          ctx.beginPath();
          ctx.arc(x, y, size, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        ctx.fillStyle =
          season === "summer" ? "#fff0a0" : "#ffe9a3";

        ctx.beginPath();
        ctx.arc(835, 75, 30, 0, Math.PI * 2);
        ctx.fill();
      }

      const hillColors = night
        ? ["#25384a", "#1c3040"]
        : season === "autumn"
          ? ["#bd8452", "#a66d43"]
          : season === "winter"
            ? ["#b6cbd1", "#91aeb8"]
            : season === "summer"
              ? ["#9bc47a", "#79a95e"]
              : ["#a8d49a", "#8cbd7d"];

      ctx.fillStyle = hillColors[0];
      ctx.beginPath();
      ctx.moveTo(0, 270);

      for (let x = 0; x <= GAME_WIDTH; x += 80) {
        ctx.quadraticCurveTo(
          x + 40,
          235 + Math.sin(x) * 8,
          x + 80,
          270
        );
      }

      ctx.lineTo(GAME_WIDTH, GROUND_Y);
      ctx.lineTo(0, GROUND_Y);
      ctx.fill();

      ctx.fillStyle = hillColors[1];
      ctx.beginPath();
      ctx.moveTo(0, 290);

      for (let x = 0; x <= GAME_WIDTH; x += 100) {
        ctx.quadraticCurveTo(
          x + 50,
          260 + Math.sin(x * 0.5) * 10,
          x + 100,
          290
        );
      }

      ctx.lineTo(GAME_WIDTH, GROUND_Y);
      ctx.lineTo(0, GROUND_Y);
      ctx.fill();

      if (!night) {
        [
          [130, 70, 1],
          [510, 105, 0.8],
          [820, 58, 1.1],
        ].forEach(([x, y, size]) => {
          ctx.fillStyle = "#ffffff";
          ctx.beginPath();

          ctx.arc(x, y, 18 * size, 0, Math.PI * 2);
          ctx.arc(
            x + 20 * size,
            y - 8 * size,
            23 * size,
            0,
            Math.PI * 2
          );
          ctx.arc(
            x + 44 * size,
            y,
            17 * size,
            0,
            Math.PI * 2
          );

          ctx.fill();
        });
      }
    }

    // GROUND

    function drawGround(game) {
      const season = game?.chaos?.season || "spring";
      const night = game?.chaos?.timeOfDay === "night";

      const groundColor = night
        ? "#293b3b"
        : season === "winter"
          ? "#e5edf0"
          : season === "autumn"
            ? "#b78350"
            : season === "summer"
              ? "#cda66b"
              : "#d4a66f";

      const grassColor = night
        ? "#405c50"
        : season === "winter"
          ? "#d7e5e9"
          : season === "autumn"
            ? "#bd783f"
            : season === "summer"
              ? "#a6a84f"
              : "#7ebc67";

      ctx.fillStyle = groundColor;
      ctx.beginPath();
      ctx.moveTo(-350, GROUND_Y);
      ctx.lineTo(GAME_WIDTH + 350, GROUND_Y);
      ctx.lineTo(GAME_WIDTH + 350, GAME_HEIGHT + 350);
      ctx.lineTo(-350, GAME_HEIGHT + 350);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = grassColor;
      ctx.fillRect(-350, GROUND_Y, GAME_WIDTH + 700, 12);

      ctx.strokeStyle = night
        ? "rgba(255,255,255,0.12)"
        : "rgba(117,75,43,0.25)";

      ctx.lineWidth = 3;

      const offset = ((game?.distance || 0) * 2) % 70;

      for (
        let x = -350 - offset;
        x < GAME_WIDTH + 350;
        x += 70
      ) {
        ctx.beginPath();
        ctx.moveTo(x, 380);
        ctx.lineTo(x + 22, 380);
        ctx.stroke();
      }

      if (season === "autumn") {
        for (let i = 0; i < 18; i++) {
          const x =
            (i * 83 + Math.sin(game.frame * 0.025 + i) * 25) %
            GAME_WIDTH;

          const y =
            (i * 37 + game.frame * (0.7 + (i % 3) * 0.2)) %
            260;

          ctx.save();
          ctx.translate(x, y);
          ctx.rotate(game.frame * 0.02 + i);

          ctx.fillStyle = ["#c96c35", "#e3a044", "#a94f2c"][i % 3];
          ctx.beginPath();
          ctx.ellipse(0, 0, 5, 9, 0, 0, Math.PI * 2);
          ctx.fill();

          ctx.restore();
        }
      }

      if (season === "winter") {
        ctx.fillStyle = "rgba(255,255,255,0.12)";
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      }
    }

    // PLAYER

    function drawPlayer(game) {
      const y = game?.playerY ?? GROUND_Y;
      const frame = game?.frame ?? 0;

      const swing = game?.jumping
        ? 0
        : Math.sin(frame * 0.28) * 8;

      ctx.save();
      ctx.translate(PLAYER_X, y);

      const tilt = game?.chaos?.tilt || 0;
      ctx.rotate(tilt * 0.45);

      ctx.fillStyle = "rgba(55,54,42,0.18)";
      ctx.beginPath();
      ctx.ellipse(0, 2, 27, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#44352c";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";

      ctx.beginPath();
      ctx.moveTo(-7, -24);
      ctx.lineTo(-12 + swing, -5);
      ctx.moveTo(8, -24);
      ctx.lineTo(13 - swing, -5);
      ctx.stroke();

      ctx.strokeStyle = "#f4f0e6";
      ctx.lineWidth = 9;

      ctx.beginPath();
      ctx.moveTo(-13 + swing, -5);
      ctx.lineTo(-22 + swing, -4);
      ctx.moveTo(13 - swing, -5);
      ctx.lineTo(22 - swing, -4);
      ctx.stroke();

      ctx.fillStyle = "#e87545";
      ctx.beginPath();
      ctx.roundRect(-18, -53, 36, 35, 12);
      ctx.fill();

      ctx.strokeStyle = "#f2b98b";
      ctx.lineWidth = 8;

      ctx.beginPath();
      ctx.moveTo(12, -44);
      ctx.lineTo(25, -31 + swing * 0.35);
      ctx.stroke();

      ctx.fillStyle = "#f2b98b";
      ctx.beginPath();
      ctx.arc(0, -67, 21, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#49352b";
      ctx.beginPath();
      ctx.arc(-2, -76, 20, Math.PI, Math.PI * 2);
      ctx.lineTo(17, -69);
      ctx.quadraticCurveTo(7, -78, -2, -76);
      ctx.fill();

      ctx.fillStyle = "#2c2925";
      ctx.beginPath();
      ctx.arc(7, -68, 2.3, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = "#9b5140";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.arc(8, -61, 5, 0.15, 1.1);
      ctx.stroke();

      ctx.restore();
    }

    // OBSTACLES

    function drawObstacle(obstacle) {
      ctx.save();
      ctx.translate(obstacle.x, obstacle.y);

      if (obstacle.fake) {
        ctx.globalAlpha = 0.8;
        ctx.fillStyle = "#b5a48c";

        ctx.beginPath();
        ctx.ellipse(0, -13, 23, 14, -0.2, 0, Math.PI * 2);
        ctx.fill();
      } else if (obstacle.type === "cactus") {
        ctx.fillStyle = "#3f8b58";
        ctx.beginPath();

        ctx.roundRect(-10, -42, 20, 42, 8);
        ctx.roundRect(-24, -30, 13, 8, 4);
        ctx.roundRect(-24, -42, 8, 20, 4);
        ctx.roundRect(10, -23, 14, 8, 4);
        ctx.roundRect(16, -36, 8, 21, 4);

        ctx.fill();
      } else if (obstacle.type === "crate") {
        ctx.fillStyle = "#b9783d";
        ctx.fillRect(-20, -35, 40, 35);

        ctx.strokeStyle = "#754724";
        ctx.lineWidth = 4;
        ctx.strokeRect(-15, -30, 30, 25);

        ctx.beginPath();
        ctx.moveTo(-14, -29);
        ctx.lineTo(14, -6);
        ctx.moveTo(14, -29);
        ctx.lineTo(-14, -6);
        ctx.stroke();
      } else {
        ctx.fillStyle = "#686d78";
        ctx.beginPath();

        ctx.moveTo(-22, 0);
        ctx.lineTo(-16, -27);
        ctx.lineTo(0, -39);
        ctx.lineTo(20, -24);
        ctx.lineTo(25, 0);

        ctx.closePath();
        ctx.fill();
      }

      ctx.restore();
    }

    // WEATHER

    function drawWeather(game) {
      const weather = game?.chaos?.weather;

      if (!weather || weather === "none") return;

      const frame = game.frame;

      ctx.save();

      if (weather === "rain" || weather === "thunderstorm") {
        ctx.strokeStyle = "rgba(75, 130, 190, 0.72)";
        ctx.lineWidth = 2;

        for (let i = 0; i < 130; i++) {
          const x = (i * 137 + frame * 13) % GAME_WIDTH;
          const y = (i * 79 + frame * 19) % GAME_HEIGHT;

          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - 7, y + 19);
          ctx.stroke();
        }

        ctx.fillStyle = "rgba(20, 35, 60, 0.17)";
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      }

      if (weather === "hail") {
        ctx.fillStyle = "rgba(230, 245, 255, 0.9)";

        for (let i = 0; i < 65; i++) {
          const x = (i * 173 + frame * 9) % GAME_WIDTH;
          const y = (i * 97 + frame * 15) % GAME_HEIGHT;

          ctx.beginPath();
          ctx.arc(x, y, 3 + (i % 3), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (weather === "sand") {
        ctx.fillStyle = "rgba(194, 143, 65, 0.32)";
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        ctx.fillStyle = "rgba(190, 135, 65, 0.8)";

        for (let i = 0; i < 130; i++) {
          const x =
            (i * 113 - frame * 8 + GAME_WIDTH * 10) %
            GAME_WIDTH;

          const y = (i * 71 + frame * 2) % GAME_HEIGHT;

          ctx.beginPath();
          ctx.arc(x, y, 1 + (i % 3), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (weather === "snow") {
        ctx.fillStyle = "rgba(255, 255, 255, 0.95)";

        for (let i = 0; i < 100; i++) {
          const x =
            (i * 127 + Math.sin(frame * 0.03 + i) * 15) %
            GAME_WIDTH;

          const y = (i * 83 + frame * 2) % GAME_HEIGHT;

          ctx.beginPath();
          ctx.arc(x, y, 2 + (i % 3), 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (weather === "fog") {
        const fog = ctx.createLinearGradient(
          0,
          0,
          0,
          GAME_HEIGHT
        );

        fog.addColorStop(0, "rgba(220,230,235,0.35)");
        fog.addColorStop(0.5, "rgba(220,230,235,0.72)");
        fog.addColorStop(1, "rgba(220,230,235,0.38)");

        ctx.fillStyle = fog;
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        for (let i = 0; i < 5; i++) {
          const x =
            (i * 250 + Math.sin(frame * 0.008 + i) * 80) %
              (GAME_WIDTH + 200) -
            100;

          ctx.fillStyle = "rgba(255,255,255,0.12)";
          ctx.beginPath();
          ctx.ellipse(
            x,
            170 + i * 35,
            180,
            35,
            0,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      if (weather === "wind") {
        ctx.strokeStyle = "rgba(255,255,255,0.7)";
        ctx.lineWidth = 2;

        for (let i = 0; i < 45; i++) {
          const x = (i * 83 + frame * 12) % GAME_WIDTH;
          const y = (i * 53) % GAME_HEIGHT;

          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x + 35 + (i % 4) * 10, y - 3);
          ctx.stroke();
        }
      }

      if (
        weather === "thunderstorm" &&
        Math.floor(frame) % 95 < 4
      ) {
        ctx.fillStyle = "rgba(255,255,255,0.55)";
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

        ctx.strokeStyle = "#fff8c9";
        ctx.lineWidth = 5;
        ctx.lineCap = "round";

        const lightningX =
          250 + (Math.floor(frame / 95) % 3) * 250;

        ctx.beginPath();
        ctx.moveTo(lightningX, 0);
        ctx.lineTo(lightningX - 15, 75);
        ctx.lineTo(lightningX + 12, 105);
        ctx.lineTo(lightningX - 20, 165);
        ctx.stroke();
      }

      ctx.restore();
    }

    // LIGHTING

    function drawLighting(game) {
      const effects = game?.chaos || {};

      if (effects.timeOfDay === "night") {
        ctx.fillStyle = "rgba(9, 15, 42, 0.35)";
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      }

      if (effects.season === "summer") {
        ctx.fillStyle = "rgba(255, 190, 65, 0.08)";
        ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
      }

      if (effects.weather === "thunderstorm") {
        if (Math.floor(game.frame) % 95 < 4) {
          ctx.fillStyle = "rgba(255,255,255,0.28)";
          ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);
        }
      }
    }

    // GAME UPDATE

    function updateGame(game, dt) {
      game.frame += dt;

      const chaosState = chaosEngineRef.current.update(
        dt,
        game.distance
      );

      game.chaos = chaosState;

      if (chaosState.eventChanged) {
        setChaos({ ...chaosState });

        if (chaosState.active) {
          showMessage(chaosState.name + "!");
        }
      }

      game.distance +=
        game.speed *
        (game.chaos?.speed || 1) *
        dt *
        0.11;

      updatePathTilt(game, dt);

      game.score = Math.floor(game.distance * 10);

      const stage = [...DIFFICULTY_STAGES]
        .reverse()
        .find((item) => game.distance >= item.distance);

      if (!stage) return;

      game.speed = stage.speed;

      game.spawn -= dt;

      if (game.spawn <= 0) {
        const stageIndex = DIFFICULTY_STAGES.indexOf(stage);
        const types = ["cactus", "crate", "rock"];

        const fake = stageIndex >= 2 && Math.random() < 0.22;

        game.obstacles.push({
          x: GAME_WIDTH + 35,
          y: GROUND_Y,
          type: types[Math.floor(Math.random() * types.length)],
          fake,
          passed: false,
          hit: false,
        });

        game.spawn =
          Math.max(37, stage.spawn) + Math.random() * 30;
      }

      game.obstacles.forEach((obstacle) => {
        obstacle.x -=
          game.speed *
          (game.chaos?.speed || 1) *
          dt *
          1.65;

        const close = Math.abs(obstacle.x - PLAYER_X) < 27;
        const playerGrounded = game.playerY >= GROUND_Y - 22;

        if (
          !obstacle.fake &&
          close &&
          playerGrounded &&
          !obstacle.hit &&
          game.invulnerability <= 0
        ) {
          obstacle.hit = true;
          game.lives -= 1;
          game.rage = Math.min(100, game.rage + 18);
          game.invulnerability = 75;

          setStats((previous) => ({
            ...previous,
            misses: previous.misses + 1,
          }));

          showMessage("OUCH. THE OBSTACLE WON.");
          playSound(150, 0.18);
        }

        if (!obstacle.passed && obstacle.x < PLAYER_X - 35) {
          obstacle.passed = true;

          if (!obstacle.fake && !obstacle.hit) {
            game.score += 20;

            setStats((previous) => ({
              ...previous,
              dodged: previous.dodged + 1,
            }));
          }
        }
      });

      game.obstacles = game.obstacles.filter(
        (obstacle) => obstacle.x > -60
      );

      const floating = game.chaos?.float === true;

      if (
        floating &&
        !game.jumping &&
        game.playerY >= GROUND_Y - 1
      ) {
        game.velocityY = -5.5;
        game.jumping = true;
      }

      if (game.jumping) {
        game.playerY += game.velocityY * dt;

        const gravityMultiplier = game.chaos?.gravity ?? 1;

        game.velocityY +=
          GAME_CONFIG.gravity *
          gravityMultiplier *
          dt;

        if (game.playerY >= GROUND_Y) {
          game.playerY = GROUND_Y;
          game.velocityY = 0;
          game.jumping = false;
        }
      }

      if (game.invulnerability > 0) {
        game.invulnerability -= dt;
      }

      game.buttonTimer += dt;

      if (game.buttonTimer > GAME_CONFIG.buttonTeleportInterval) {
        game.buttonTimer = 0;

        setJumpPos({
          right: 5 + Math.random() * 68,
          bottom: 14 + Math.random() * 52,
        });
      }

      const stageIndex = DIFFICULTY_STAGES.indexOf(stage);

      game.messageTimer += dt;

      if (
        stageIndex >= 3 &&
        Math.random() < 0.001 &&
        game.frame - game.lastMessage > 300
      ) {
        game.lastMessage = game.frame;
        showMessage("PAUSED! JUST KIDDING. KEEP RUNNING.");
      }

      if (stageIndex >= 2 && game.messageTimer > 270) {
        game.messageTimer = 0;

        showMessage(
          ANNOYING_MESSAGES[
            Math.floor(Math.random() * ANNOYING_MESSAGES.length)
          ]
        );

        if (stageIndex >= 3 && Math.random() < 0.5) {
          const id = Date.now();

          setFakeButtons([
            {
              id,
              right: 10 + Math.random() * 65,
              bottom: 20 + Math.random() * 55,
            },
          ]);

          window.setTimeout(() => {
            setFakeButtons((previous) =>
              previous.filter((button) => button.id !== id)
            );
          }, 1250);
        }
      }

      game.countdownTimer += dt;

      if (stageIndex >= 3 && game.countdownTimer > 600) {
        game.countdownTimer = 0;
        setCountdown(true);

        window.setTimeout(() => {
          setCountdown(false);
        }, 950);
      }

      if (game.frame - game.lastHudUpdate > 12) {
        game.lastHudUpdate = game.frame;

        setHud({
          distance: Math.floor(game.distance),
          score: game.score,
          lives: Math.max(0, game.lives),
          rage: Math.floor(game.rage),
        });
      }
    }

    // ANIMATION LOOP

    function animate(timestamp) {
      const dt = Math.min(
        (timestamp - (previousTime || timestamp)) / 16.67,
        2
      );

      previousTime = timestamp;

      const game = gameRef.current;

      ctx.save();

      if (game?.running && game.chaos?.shake) {
        const intensity = game.chaos.shake;

        ctx.translate(
          (Math.random() - 0.5) * intensity,
          (Math.random() - 0.5) * intensity
        );
      }

      drawBackground(game);

      if (game?.running) {
        updateGame(game, dt);
      }

      // Tilt the path and everything on it together.
      ctx.save();

      const pivotX = PLAYER_X;
      const pivotY = GROUND_Y;
      const tiltRadians =
        ((game?.pathTilt || 0) * Math.PI) / 180;

      ctx.translate(pivotX, pivotY);
      ctx.rotate(tiltRadians);
      ctx.translate(-pivotX, -pivotY);

      drawGround(game);

      (game?.obstacles || []).forEach(drawObstacle);

      if (
        !game ||
        game.invulnerability <= 0 ||
        Math.floor(game.frame / 5) % 2 === 0
      ) {
        drawPlayer(game);
      }

      drawWeather(game);
      drawLighting(game);

      const offset = ((game?.distance || 0) * 5) % 137;

      for (let i = 0; i < 9; i++) {
        const x = i * 137 - offset;

        ctx.fillStyle =
          game?.chaos?.season === "winter"
            ? "#e8f4fa"
            : game?.chaos?.season === "autumn"
              ? "#d58b43"
              : "#fff7d1";

        ctx.beginPath();
        ctx.arc(
          x,
          GROUND_Y + 27 + (i % 2) * 9,
          3,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      ctx.restore();
      ctx.restore();

      if (game && game.lives <= 0 && game.running) {
        game.running = false;

        const finalDistance = Math.floor(game.distance);
        const newBest = Math.max(best, finalDistance);

        setBest(newBest);

        localStorage.setItem(
          "sanity-best",
          String(newBest)
        );

        setHud({
          distance: finalDistance,
          score: game.score,
          lives: 0,
          rage: Math.floor(game.rage),
        });

        setStatus("over");
        setFakeButtons([]);
      }

      animationId = requestAnimationFrame(animate);
    }

    animationId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationId);
  }, [best, playSound, showMessage]);

  return {
    canvasRef,
    status,
    hud,
    best,
    stats,
    jumpPos,
    fakeButtons,
    toast,
    countdown,
    soundOn,
    chaos,
    startGame,
    jump,
    pauseGame,
    resumeGame,
    toggleSound: () => setSoundOn((previous) => !previous),
  };
}

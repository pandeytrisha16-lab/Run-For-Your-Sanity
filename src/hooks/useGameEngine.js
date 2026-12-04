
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

export default function useGameEngine() {
  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const audioRef = useRef(null);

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
    } catch (error) {
      console.log("Audio unavailable");
    }
  }, [soundOn]);

  const startGame = useCallback(() => {
    gameRef.current = {
      running: true,
      frame: 0,
      distance: 0,
      score: 0,
      lives: GAME_CONFIG.initialLives,
      rage: 0,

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
    };

    setHud({
      distance: 0,
      score: 0,
      lives: 3,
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

    function drawBackground(game) {
      const gradient = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);

      gradient.addColorStop(0, "#bce9f2");
      gradient.addColorStop(1, "#eff5d5");

      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

      // Distant hills
      ctx.fillStyle = "#a8d49a";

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

      // Clouds
      [
        [130, 70, 1],
        [510, 105, 0.8],
        [820, 58, 1.1],
      ].forEach(([x, y, size]) => {
        ctx.fillStyle = "#ffffff";

        ctx.beginPath();
        ctx.arc(x, y, 18 * size, 0, Math.PI * 2);
        ctx.arc(x + 20 * size, y - 8 * size, 23 * size, 0, Math.PI * 2);
        ctx.arc(x + 44 * size, y, 17 * size, 0, Math.PI * 2);
        ctx.fill();
      });

      // Ground
      ctx.fillStyle = "#d4a66f";
      ctx.fillRect(0, GROUND_Y, GAME_WIDTH, GAME_HEIGHT - GROUND_Y);

      ctx.fillStyle = "#7ebc67";
      ctx.fillRect(0, GROUND_Y, GAME_WIDTH, 12);

      // Moving ground marks
      ctx.strokeStyle = "rgba(117,75,43,0.25)";
      ctx.lineWidth = 3;

      const offset = ((game?.distance || 0) * 2) % 70;

      for (let x = -offset; x < GAME_WIDTH; x += 70) {
        ctx.beginPath();
        ctx.moveTo(x, 380);
        ctx.lineTo(x + 22, 380);
        ctx.stroke();
      }
    }

    function drawPlayer(game) {
      const y = game?.playerY ?? GROUND_Y;
      const frame = game?.frame ?? 0;

      const swing = game?.jumping
        ? 0
        : Math.sin(frame * 0.28) * 8;

      ctx.save();
      ctx.translate(PLAYER_X, y);

      // Shadow
      ctx.fillStyle = "rgba(55,54,42,0.18)";

      ctx.beginPath();
      ctx.ellipse(0, 2, 27, 7, 0, 0, Math.PI * 2);
      ctx.fill();

      // Legs
      ctx.strokeStyle = "#44352c";
      ctx.lineWidth = 8;
      ctx.lineCap = "round";

      ctx.beginPath();
      ctx.moveTo(-7, -24);
      ctx.lineTo(-12 + swing, -5);

      ctx.moveTo(8, -24);
      ctx.lineTo(13 - swing, -5);
      ctx.stroke();

      // Shoes
      ctx.strokeStyle = "#f4f0e6";
      ctx.lineWidth = 9;

      ctx.beginPath();
      ctx.moveTo(-13 + swing, -5);
      ctx.lineTo(-22 + swing, -4);

      ctx.moveTo(13 - swing, -5);
      ctx.lineTo(22 - swing, -4);
      ctx.stroke();

      // Body
      ctx.fillStyle = "#e87545";
      ctx.beginPath();
      ctx.roundRect(-18, -53, 36, 35, 12);
      ctx.fill();

      // Arm
      ctx.strokeStyle = "#f2b98b";
      ctx.lineWidth = 8;

      ctx.beginPath();
      ctx.moveTo(12, -44);
      ctx.lineTo(25, -31 + swing * 0.35);
      ctx.stroke();

      // Face
      ctx.fillStyle = "#f2b98b";

      ctx.beginPath();
      ctx.arc(0, -67, 21, 0, Math.PI * 2);
      ctx.fill();

      // Hair
      ctx.fillStyle = "#49352b";

      ctx.beginPath();
      ctx.arc(-2, -76, 20, Math.PI, Math.PI * 2);
      ctx.lineTo(17, -69);
      ctx.quadraticCurveTo(7, -78, -2, -76);
      ctx.fill();

      // Eye
      ctx.fillStyle = "#2c2925";

      ctx.beginPath();
      ctx.arc(7, -68, 2.3, 0, Math.PI * 2);
      ctx.fill();

      // Smile
      ctx.strokeStyle = "#9b5140";
      ctx.lineWidth = 2;

      ctx.beginPath();
      ctx.arc(8, -61, 5, 0.15, 1.1);
      ctx.stroke();

      ctx.restore();
    }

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

    function updateGame(game, dt) {
      game.frame += dt;

      game.distance += game.speed * dt * 0.11;
      game.score = Math.floor(game.distance * 10);

      const stage = [...DIFFICULTY_STAGES]
        .reverse()
        .find((item) => game.distance >= item.distance);

      game.speed = stage.speed;

      // Generate obstacles
      game.spawn -= dt;

      if (game.spawn <= 0) {
        const stageIndex = DIFFICULTY_STAGES.indexOf(stage);

        const types = ["cactus", "crate", "rock"];

        const fake =
          stageIndex >= 2 &&
          Math.random() < 0.22;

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

      // Move obstacles and check collisions
      game.obstacles.forEach((obstacle) => {
        obstacle.x -= game.speed * dt * 1.65;

        const close = Math.abs(obstacle.x - PLAYER_X) < 27;

        const playerGrounded =
          game.playerY >= GROUND_Y - 22;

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
        (obstacle) => obstacle.x > -70
      );

      // Jump physics
      if (game.jumping) {
        game.playerY += game.velocityY * dt;
        game.velocityY += GAME_CONFIG.gravity * dt;

        if (game.playerY >= GROUND_Y) {
          game.playerY = GROUND_Y;
          game.velocityY = 0;
          game.jumping = false;
        }
      }

      if (game.invulnerability > 0) {
        game.invulnerability -= dt;
      }

      // Teleport the real jump button
      game.buttonTimer += dt;

      if (game.buttonTimer > GAME_CONFIG.buttonTeleportInterval) {
        game.buttonTimer = 0;

        setJumpPos({
          right: 5 + Math.random() * 68,
          bottom: 14 + Math.random() * 52,
        });
      }

      const stageIndex = DIFFICULTY_STAGES.indexOf(stage);

      // Annoying messages
      game.messageTimer += dt;

      // Fake pause notification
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

        // Fake jump buttons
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

      // Fake countdown interruptions
      game.countdownTimer += dt;

      if (
        stageIndex >= 3 &&
        game.countdownTimer > 600
      ) {
        game.countdownTimer = 0;

        setCountdown(true);

        window.setTimeout(() => {
          setCountdown(false);
        }, 950);
      }

      // Update HUD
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

    function animate(timestamp) {
      const dt = Math.min(
        (timestamp - (previousTime || timestamp)) / 16.67,
        2
      );

      previousTime = timestamp;

      const game = gameRef.current;

      drawBackground(game);

      if (game?.running) {
        updateGame(game, dt);
      }

      (game?.obstacles || []).forEach(drawObstacle);

      if (
        !game ||
        game.invulnerability <= 0 ||
        Math.floor(game.frame / 5) % 2 === 0
      ) {
        drawPlayer(game);
      }

      // Small flowers on the path
      const offset = ((game?.distance || 0) * 5) % 137;

      for (let i = 0; i < 9; i++) {
        const x = i * 137 - offset;

        ctx.fillStyle = "#fff7d1";
        ctx.beginPath();
        ctx.arc(x, GROUND_Y + 27 + (i % 2) * 9, 3, 0, Math.PI * 2);
        ctx.fill();
      }

      if (game && game.lives <= 0 && game.running) {
        game.running = false;

        const finalDistance = Math.floor(game.distance);
        const newBest = Math.max(best, finalDistance);

        setBest(newBest);
        localStorage.setItem("sanity-best", String(newBest));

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

    startGame,
    jump,
    pauseGame,
    resumeGame,

    toggleSound: () => setSoundOn((previous) => !previous),
  };
}

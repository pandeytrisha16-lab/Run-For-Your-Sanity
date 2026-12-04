
export const GAME_WIDTH = 1000;
export const GAME_HEIGHT = 430;
export const GROUND_Y = 345;
export const PLAYER_X = 125;

export const GAME_CONFIG = {
  initialSpeed: 4.2,
  gravity: 0.72,
  jumpStrength: -13.5,
  initialLives: 3,
  buttonTeleportInterval: 105,
  obstacleSpawnInterval: 90,
};

export const DIFFICULTY_STAGES = [
  { distance: 0, speed: 4.2, spawn: 90 },
  { distance: 100, speed: 4.8, spawn: 78 },
  { distance: 250, speed: 5.5, spawn: 67 },
  { distance: 400, speed: 6.2, spawn: 58 },
  { distance: 600, speed: 7.0, spawn: 49 },
  { distance: 800, speed: 7.8, spawn: 42 },
];

export const ANNOYING_MESSAGES = [
  "NICE REFLEXES. JUST KIDDING.",
  "THE ROAD WAS LITERALLY RIGHT THERE.",
  "HAVE YOU TRIED CLICKING THE BUTTON?",
  "YOUR KEYBOARD FEELS NEGLECTED.",
  "A COMPLETELY NORMAL RUN. SURE.",
  "WARNING: TOO MUCH CONFIDENCE.",
  "THE CACTUS SENDS ITS REGARDS.",
  "YOU CALL THAT JUMPING?",
  "THE BUTTON HAS LEFT THE CHAT.",
];

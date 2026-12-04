
const random = (min, max) =>
  Math.floor(Math.random() * (max - min + 1)) + min;

const pick = (items) =>
  items[Math.floor(Math.random() * items.length)];

const EVENTS = [
  // Character tilting
  { name: "WHY ARE YOU TILTING?!", duration: 150, tilt: 7 },
  { name: "SIDEWAYS RUNNING", duration: 150, tilt: 9 },
  { name: "UPSIDE-DOWN PANIC", duration: 130, tilt: -12 },

  // Earthquakes and shocks
  { name: "EARTHQUAKE!!!", duration: 150, shake: 18 },
  { name: "MASSIVE EARTHQUAKE", duration: 180, shake: 25 },
  { name: "SCREEN SHOCK!", duration: 100, shake: 30 },
  { name: "THE WORLD IS BREAKING", duration: 160, shake: 22 },

  // Hail and storms
  { name: "HAIL ATTACK!!!", duration: 180, weather: "hail" },
  { name: "EXTREME HAILSTORM", duration: 180, weather: "hail", shake: 10 },
  { name: "THUNDERSTORM", duration: 180, weather: "thunderstorm", shake: 12 },
  { name: "RAINSTORM", duration: 160, weather: "rain" },
  { name: "SANDSTORM", duration: 180, weather: "sand" },
  { name: "SNOWSTORM", duration: 180, weather: "snow" },
  { name: "FOG ATTACK", duration: 150, weather: "fog" },
  { name: "WIND CHAOS", duration: 150, weather: "wind", shake: 8 },

  // Screen rotations
  { name: "SCREEN SPIN!!!", duration: 150, rotation: 360 },
  { name: "REVERSE SCREEN SPIN!!!", duration: 150, rotation: -360 },
  { name: "ANOTHER 360!!!", duration: 150, rotation: 360 },
  { name: "THE WORLD IS UPSIDE DOWN", duration: 150, rotation: -360 },

  // Gravity
  { name: "ZERO GRAVITY", duration: 180, gravity: 0.06, float: true },
  { name: "MOON GRAVITY", duration: 180, gravity: 0.3, float: true },
  { name: "HEAVY GRAVITY", duration: 150, gravity: 2.5 },
  { name: "GRAVITY PANIC", duration: 150, gravity: 3.5, shake: 12 },

  // Time and seasons
  { name: "SUDDEN NIGHT", duration: 180, timeOfDay: "night" },
  { name: "TOO MUCH SUNLIGHT", duration: 150, timeOfDay: "day" },
  { name: "WINTER HAS ARRIVED", duration: 180, season: "winter", weather: "snow" },
  { name: "SUMMER HEATWAVE", duration: 180, season: "summer" },
  { name: "AUTUMN ATTACK", duration: 180, season: "autumn" },
  { name: "SPRING SURPRISE", duration: 180, season: "spring" },

  // Speed
  { name: "SPEED PANIC", duration: 180, speed: 1.9 },
  { name: "SLOW MOTION", duration: 150, speed: 0.4 },

  // Combined chaos
  {
    name: "THE APOCALYPSE",
    duration: 180,
    timeOfDay: "night",
    weather: "thunderstorm",
    shake: 22,
    speed: 1.6,
  },
  {
    name: "HAIL EARTHQUAKE",
    duration: 180,
    weather: "hail",
    shake: 20,
    tilt: 7,
  },
  {
    name: "WINTER NIGHTMARE",
    duration: 180,
    season: "winter",
    timeOfDay: "night",
    weather: "snow",
    gravity: 0.3,
    float: true,
  },
  {
    name: "TOTAL CHAOS",
    duration: 180,
    weather: "thunderstorm",
    shake: 25,
    rotation: 360,
    speed: 1.8,
  },
];

const DEFAULT_STATE = {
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
};

export function createChaosEngine() {
  let state = { ...DEFAULT_STATE };
  let timer = 0;
  let nextEvent = random(8, 20);

  function reset() {
    state = { ...DEFAULT_STATE };
    timer = 0;
    nextEvent = random(8, 20);
  }

  function update(dt = 1) {
    state.eventChanged = false;

    if (timer > 0) {
      timer -= dt;

      if (timer <= 0) {
        state = {
          ...DEFAULT_STATE,
          eventChanged: true,
        };

        // Very short gaps between events
        nextEvent = random(8, 18);
      }

      return state;
    }

    nextEvent -= dt;

    if (nextEvent <= 0) {
      const event = pick(EVENTS);

      state = {
        ...DEFAULT_STATE,
        ...event,
        active: true,
        eventChanged: true,
      };

      timer = event.duration;
    }

    return state;
  }

  return {
    getState: () => state,
    update,
    reset,
  };
}

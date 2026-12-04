<<<<<<< HEAD
# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.
=======
# 🏃 Run For Your Sanity

**The world's least cooperative endless runner.**

Think you have good reflexes? Think again.

Run For Your Sanity is a deliberately frustrating browser-based endless runner where everything seems simple until the game starts messing with you. Dodge obstacles, chase a teleporting jump button, avoid fake controls, and survive increasingly chaotic gameplay.

And just when you think you're ready to play, you'll have to survive the annoying startup process first.

## 🎮 Features

- **Annoying Startup Screen:** A deliberately irritating introduction with fake choices, unnecessary loading, and a moving start button.
- **Endless Running:** Keep running as long as you can. There are no separate levels.
- **Increasing Difficulty:** The game gets progressively faster and more challenging as your distance increases.
- **Unpredictable Obstacles:** Dodge obstacles that appear along your path.
- **Teleporting Jump Button:** Your jump button randomly changes position.
- **Fake Buttons:** Some buttons are designed to trick you.
- **Fake Obstacles:** Not everything on the path is what it seems.
- **Annoying Messages:** Random messages interrupt your concentration.
- **Countdown Distractions:** Unexpected countdowns add to the chaos.
- **Lives System:** You get three lives to survive the run.
- **Rage Meter:** Tracks the chaos as you play.
- **Sound Effects:** Toggle game sounds on or off.
- **Pause and Resume:** Take a break whenever you need to.
- **Best Score Tracking:** Your highest distance is saved locally in your browser.
- **Chaos Report:** Track jumps, hits, fake button clicks, and obstacles cleared.

## 🛠️ Tech Stack

| Technology | Purpose |
|---|---|
| React | UI and component-based architecture |
| JavaScript | Game logic and interactions |
| HTML5 Canvas | Rendering the runner, path, and obstacles |
| CSS3 | Styling, animations, and responsive design |
| Vite | Development server and build tool |
| Browser Local Storage | Saving the best distance |
| Web Audio API | Generating simple sound effects |

## 📁 Project Structure

```text
run-for-your-sanity/
│
├── public/
│
├── src/
│   ├── components/
│   │   ├── AnnoyingStart.jsx
│   │   ├── AnnoyingStart.css
│   │   ├── GameCanvas.jsx
│   │   ├── GameHUD.jsx
│   │   ├── GameOverlay.jsx
│   │   └── JumpButton.jsx
│   │
│   ├── hooks/
│   │   └── useGameEngine.js
│   │
│   ├── utils/
│   │   └── gameConfig.js
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── index.css
│   └── main.jsx
│
├── index.html
├── package.json
└── README.md
```

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- npm
- Git

### Installation

**1. Clone the repository**

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
```

**2. Navigate to the project directory**

```bash
cd run-for-your-sanity
```

**3. Install dependencies**

```bash
npm install
```

**4. Start the development server**

```bash
npm run dev
```

**5. Open the application**

Visit the local URL displayed in your terminal, usually:

```text
http://localhost:5173/
```

## 🕹️ Controls

| Control | Action |
|---|---|
| SPACE | Jump |
| Arrow Up | Jump |
| On-screen Jump Button | Jump |
| ESC | Pause |

## 📈 How It Works

The game uses a custom React hook to manage its core gameplay logic, including:

- Player movement and jumping physics.
- Gravity and collision detection.
- Obstacle generation and movement.
- Difficulty progression based on distance.
- Lives, score, and game statistics.
- Randomized control disruptions.

HTML5 Canvas handles the real-time rendering, while React manages the interface and game state.

## 🎯 Objective

Run as far as possible, avoid obstacles, manage your jumps, and try not to lose your sanity.

There is no final level. There is only more chaos.

## 💡 Future Improvements

- More unpredictable obstacle patterns.
- Additional character animations.
- More randomized gameplay disruptions.
- Global leaderboard.
- More sound effects and visual effects.
- Additional difficulty modifiers.

## 📜 License

This project is open-source and available under the MIT License.

---

**Made with questionable UX decisions.**

*Please don't blame the runner.*
>>>>>>> f0fbf19b857dc2e8656d09ce1e37b755f12e0e52

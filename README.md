# Galactic Defender

**Galactic Defender** is a fast-paced, arcade-style space shooter built with React, TypeScript, and the HTML5 Canvas API. Defend the galaxy against waves of alien drones, survive intense boss battles, and climb the high command leaderboard.

## 🎮 Features

*   **Retro Arcade Action**: Smooth, high-performance gameplay inspired by classic vertical shooters.
*   **Procedural Visuals**: All graphics (ships, bosses, particles, stars) are drawn programmatically using the Canvas API—no external image assets required.
*   **Boss Battles**: Face off against massive Dreadnought Bosses every 1000 points.
*   **Power-up System**:
    *   `W` - Spread Shot / Weapon Upgrade
    *   `S` - Speed Boost
    *   `H` - Hull Repair (Heal)
    *   `O` - Energy Shield (Absorbs one hit)
*   **Responsive Mobile Controls**: Fully playable on mobile devices with a custom virtual joystick and fire button.
*   **Leaderboard**: Persistent high scores saved to your browser's local storage.
*   **Visual Effects**: Parallax starfield background, screen shake impact effects, and neon particle explosions.

## 🕹️ Controls

### Desktop
*   **Movement**: `WASD` or `Arrow Keys`
*   **Fire**: `Spacebar`
*   **Pause**: `P` or `Esc`

### Mobile / Touch
*   **Movement**: Drag the **Virtual Joystick** on the bottom left.
*   **Fire**: Hold the **Fire Button** on the bottom right.

## 🛠️ Technologies Used

*   **React 19**: UI state management and component structure.
*   **TypeScript**: Type safety for game entities and logic.
*   **HTML5 Canvas**: High-performance 2D rendering context for all game graphics.
*   **Tailwind CSS**: Styling the UI overlay, HUD, and menus.
*   **Lucide React**: Vector icons for UI elements.

## 🚀 Getting Started

1.  **Install dependencies**:
    ```bash
    npm install
    ```

2.  **Start the development server**:
    ```bash
    npm start
    ```

3.  Open [http://localhost:3000](http://localhost:3000) to view it in the browser.

## 🎨 Customization

You can tweak game balance and visuals in `constants.ts`:

*   `PLAYER_SPEED` / `PLAYER_FIRE_RATE`: Adjust player stats.
*   `ENEMY_SPAWN_RATE`: Change difficulty curve.
*   `COLORS`: Modify the neon color palette.

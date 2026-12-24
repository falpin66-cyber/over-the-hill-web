# Over the Hill Web

A modular 3D off-road exploration game for web, designed to be packaged for Android after the browser version is playable.

## Stack
- Three.js for 3D rendering
- Vite for local development and production builds
- JavaScript ES modules for modular gameplay systems
- Capacitor for the later Android app wrapper

## Planned structure
- `src/world/` — procedural terrain, environment, and sky
- `src/vehicle/` — vehicle model, driving physics, and winch
- `src/systems/` — camera, audio, and camping systems
- `src/ui/` — touch controls and HUD
- `assets/` — original models, textures, and audio

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

The project will use original code and assets, taking inspiration from the off-road exploration genre without copying proprietary game content.

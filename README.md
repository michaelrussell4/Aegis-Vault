# Aegis Vault

A fast, kid-friendly retro 3D raycaster FPS built in TypeScript + HTML5 Canvas with perspective-correct textured floors & ceilings, dynamic lighting, 12 unique BFS-verified labyrinthine sectors, 4 distinct biomes, 4 upgradeable sci-fi weapons, and a procedural Web Audio synth soundtrack.

## Features

- **Custom Widescreen 3D Raycaster (`480×270`) + Native-Res Tactical HUD**: Textured floors & ceilings, beveled wall panels, recessed sliding doors, dynamic muzzle/projectile lighting, animated multi-frame automatons, and zero-gore EMP short-circuit effects.
- **4 Distinct Biomes & 12 Unique Labyrinths**:
  - **Ep I — Security Vault** (`S01`–`S03`, Boss: *Warden Mk-IV*)
  - **Ep II — Reactor Foundry** (`S04`–`S06`, Boss: *Pyro-Core Colossus*)
  - **Ep III — Cryo-Neural Labs** (`S07`–`S09`, Boss: *Cryo-Sentinel Prime*)
  - **Ep IV — Apex Citadel** (`S10`–`S12`, Boss: *Aegis Overlord*)
- **Arsenal & Mobility**: Infinite-backup **Pulse Blaster**, **Arc Scattergun**, rapid projectile **Plasma Repeater**, piercing **Rail Disruptor**, plus directional **Energy Dash (`Shift`)**.
- **Fog-of-War Mini-Radar & Full Automap (`Tab`)**: Explores labyrinths dynamically, tracks Gold/Cyan locks and discovered secrets, and grades each run (`S/A/B/C`) against Par Times.
- **Three Built-In Soundtracks + Layered SFX**: Defaults to a high-energy **Metal** theme (`metal.mp3`), with a cheerful upbeat alternate (`cheerful.mp3`), a 4-biome **Retro Synth** sequencer option (`N` hotkey or HUD/Title/Settings toggle), and custom track upload.

## Controls

| Key / Action | Effect |
| --- | --- |
| `W A S D` / Arrows | Move & strafe (Left/Right arrows turn) |
| Mouse | Look (Pointer Lock) |
| Left Click / `Space` | Fire active weapon |
| `Shift` | Energy Dash |
| `E` / `F` | Open doors, unlock security bulkheads, push secret panels, activate lift |
| `1–4` / `Q` / Scroll | Switch weapons |
| `Tab` | Toggle full-screen Tactical Automap |
| `M` | Mute / unmute synth music |
| `P` / `Esc` | Pause simulation |

## Development

```bash
npm install
npm test
npm run build
npm run dev
```

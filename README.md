# RPS: Zero Gravity

A local 3D rock-paper-scissors game built with Three.js and TypeScript.

## Run

```bash
pnpm install
pnpm dev
```

Open the displayed local URL in a desktop browser. Pointer lock requires a regular browser tab or context that permits pointer lock.

## Production

```bash
pnpm test
pnpm build
pnpm preview
```

The `dist/` directory is a static build and can be hosted by any static file server.

## Controls

- **WASD**: move forward, backward, and strafe
- **Space**: move up
- **Shift**: move down
- **Mouse**: look around
- **P**: pause
- **Esc**: stop the match and release the mouse

## Bot movement

Bots use one shared predator/prey steering behavior regardless of role:

- Each bot pursues the role it beats.
- Each bot flees the role that beats it.
- The player is also detected as a predator or prey based on the bot's role.
- The start-menu **Prey-chase intensity** control scales 1–5; it does not change the underlying rules or give any role a special ability.

Rock beats scissors, scissors beat paper, and paper beats rock. A collision converts the loser to the winner's form. Win by converting every bot to your original form. Lose immediately if a bot converts you.

## Architecture

- `src/game/`: rules, spawning, fixed-step physics, population, player control, and lifecycle
- `src/rendering/`: Three.js scene, arena, camera presentation, and procedural character models
- `src/input/`: keyboard and Pointer Lock API handling
- `src/ui/`: start menu, HUD, and match modals
- `tests/`: Vitest coverage for rules, spawning, population, and physics

Tunable arena dimensions, speed mappings, character radius, fixed timestep, and limits are centralized in `src/config.ts`.
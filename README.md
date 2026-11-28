[![Gobble's Great Escape](https://make.fun/badge/turkey-run-game-01.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![rank](https://make.fun/badge/turkey-run-game-01/nemesisbug/turkey-run-game-01-v2/rank.svg)](https://make.fun/bounty/turkey-run-game-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)
[![reward](https://make.fun/badge/turkey-run-game-01/nemesisbug/turkey-run-game-01-v2/reward.svg)](https://make.fun/bounty/turkey-run-game-01?utm_source=github&utm_medium=readme&utm_campaign=turkey-run-game-01)

# Gobble's Great Escape — Three Days to Thanksgiving

Giblet the turkey has three days to live — unless he runs. A complete 2D
turkey escape game that plays offline in a desktop browser: outrun Farmer
Bram, dodge his dog Biscuit, slip past the oven and the carving knife, and
escape through the farmyard, the barn, and the kitchen window.

## How to play

- **WASD / Arrow keys** — run
- **SPACE** — dash (short burst, cools down; loud — the farmer hears it)
- **E** — hide in a haystack (farmyard, barn) or a laundry pile (kitchen)
- **P** — pause · **M** — mute · **R** — restart

Farmer Bram patrols, chases what he sees, and searches where he last saw
you — he even checks the haystacks. His dog Biscuit patrols fast and barks
your position to him. Eat corn for points, grab the golden corn, a pie slice
for a speed rush, and feathers for extra lives. Reach the gate, the loft
door, then the kitchen window before Thanksgiving dinner.

## Stages

1. **The Farmyard** — Day 3. Open ground, fences, the barn and the cart to
   hide behind; the dog patrols the left side.
2. **The Barn** — Day 2. Crates block the middle, a beam hangs over the top;
   the farmer sweeps the floor and the dog circles the room.
3. **The Kitchen** — Thanksgiving morning. The oven burns, the stove strips
   cycle hot, and the carving knife slides across the room on a timer. The
   island is the only cover — slip behind it to break the farmer's chase,
   then out the window.

## Run it

```sh
node serve.ts
# open http://localhost:8080
```

No build step, no network requests, no libraries — plain ES modules under
`game/`, all art and sound drawn and synthesized in code.

## Entry

Built for the make.fun bounty
[Make the best turkey escape game](https://make.fun/bounty/turkey-run-game-01)
— game + screenshots + dossier, handed in by `main.ts`.

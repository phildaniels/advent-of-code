# Advent of Code 2026 - TypeScript

Uses Bun, matching the previous years' TypeScript projects.

From this directory:

```bash
bun install
bun start
bun dev
bun run typecheck
```

Day 1 is deliberately a dummy solution: both parts return `0`, with no input
file required. No 2026 problem statements or inputs were used.

When ready to solve Day 1, put your input in `dayone/data.txt` and replace
the empty `lines` array in `dayone/index.ts` with:

```typescript
import { getProblemLinesFromText } from "../utils";

const lines = await getProblemLinesFromText(__dirname);
```

To bootstrap the next day, run:

```bash
npm run new-day
```

This copies all of `daytemplate` to the day after the highest existing day
(for example, `daythree` to `dayfour`), then adds its import and `problems`
entry in `index.ts`. The new folder includes a dummy `data.txt` containing
`ab` and `cd`; replace it with your puzzle input. Input files are gitignored
except for this template.

## Cached results

The runner saves each day's results in the gitignored `.cache/results` directory.
Unchanged problems reuse these results across runs. A day's cache is invalidated
when any file in its directory changes, including its solution or input. Changes
to shared utilities, package manifests, lockfiles, or TypeScript configuration
invalidate all days.

Run `bun start --no-cache` (or `bun dev --no-cache`) to bypass cache reads and
writes. Delete `.cache/results` to clear saved results. Only the displayed return
values are cached; logging inside a solver runs only when that solver executes.

## Debugging in VS Code

Open this directory as the VS Code workspace and install the recommended
**Bun for Visual Studio Code** extension (`oven.bun-vscode`).

Set breakpoints by clicking next to line numbers in your day's `index.ts`.
In **Run and Debug**, select **Bun: Debug all days** and press **F5**.
The debugger runs the root `index.ts` with Bun and pauses on entry.
It bypasses the result cache so breakpoints inside solvers are always reachable.
Use **F5** to continue to a breakpoint, **F10** to step over a line,
**F11** to step into a function, and **Shift+F11** to step out.
Inspect local variables in the **Variables** panel or add expressions to **Watch**.

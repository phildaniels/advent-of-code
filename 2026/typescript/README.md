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

For subsequent days, copy `daytemplate` to a new directory (for example,
`daytwo`), add that day's `data.txt`, and import and append the day to the
`problems` array in `index.ts` in day order. Input files are gitignored.

## Debugging in VS Code

Open this directory as the VS Code workspace and install the recommended
**Bun for Visual Studio Code** extension (`oven.bun-vscode`).

Set breakpoints by clicking next to line numbers in your day's `index.ts`.
In **Run and Debug**, select **Bun: Debug all days** and press **F5**.
The debugger runs the root `index.ts` with Bun and pauses on entry.
Use **F5** to continue to a breakpoint, **F10** to step over a line,
**F11** to step into a function, and **Shift+F11** to step out.
Inspect local variables in the **Variables** panel or add expressions to **Watch**.

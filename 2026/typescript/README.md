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

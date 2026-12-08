import { inflateSync } from "bun";
import { getProblemLinesFromText } from "../utils";

const lines = await getProblemLinesFromText(__dirname);

const partOne = (_lines: string[]) => {
  let instructionCount = 0;
  for (const line of lines) {
    const nonQuestionDistinctChars = [...new Set(line)].filter(color => color !== "?");
    if (nonQuestionDistinctChars.length <= 1) {
      instructionCount += 1;
      continue;
    }

    let permutations = [""];
    for (const char of line) {
      const choices = char === "?" ? nonQuestionDistinctChars : [char];
      permutations = permutations.flatMap(prefix =>
        choices.map(color => `${prefix}${color}`)
      );
    }

    let min = line.length;
    for (const permutation of permutations) {
      for (let length = 1; length < min; length++) {
        const prefix = permutation.slice(0, length);
        const repeated = prefix.repeat(Math.ceil(line.length / length));

        if (repeated.startsWith(permutation)) {
          min = length;
          break;
        }
      }
    }

    instructionCount += min;
  }

  return instructionCount;
};

const partTwo = (lines: string[]): number => {
  const line = lines.join('');
  for (let length = 1; length < line.length; length++) {
    const pattern: (string | undefined)[] = [];

    let returnedEarly = false;
    for (let i = 0; i < line.length; i++) {
      const color = line[i]!;
      if (color === "?") {
        continue;
      }

      const slot = i % length;
      if (pattern[slot] !== undefined && pattern[slot] !== color) {
        returnedEarly = true;
        break;
      }

      pattern[slot] = color;
    }

    if (!returnedEarly) {
      return length;
    }
  }

  return line.length;
}

export default { partOne: () => partOne(lines), partTwo: () => partTwo(lines) };

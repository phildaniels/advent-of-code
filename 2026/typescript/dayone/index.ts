import { getProblemLinesFromText } from "../utils";

const lines = await getProblemLinesFromText(__dirname);

const partOne = (_lines: string[]) => {
  const idToCountMap = new Map<string, number>();

  for (const line of lines) {
    const current = idToCountMap.getOrInsert(line, 0);
    idToCountMap.set(line, current + 1);
  }

  return [...idToCountMap.entries()]
    .sort(([, aValue], [, bValue]) => bValue - aValue)
    .slice(0, 3)
    .reduce((acc, [key]) => +key * acc, 1);
};

const partTwo = (_lines: string[]) => {const idToCountMap = new Map<string, number>();

  for (const line of lines) {
    const current = idToCountMap.getOrInsert(line, 0);
    idToCountMap.set(line, current + 1);
  }

  return [...idToCountMap.entries()]
    .sort(([, aValue], [, bValue]) => aValue - bValue)
    .slice(0, 3)
    .reduce((acc, [key]) => +key * acc, 1);
};

export default { partOne: () => partOne(lines), partTwo: () => partTwo(lines) };

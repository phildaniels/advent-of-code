import { getProblemText } from "../utils";

const text = await getProblemText(__dirname);

const Rainbow = ["r", "o", "y", "g", "b", "v"] as const;

type RainbowCode = typeof Rainbow[number];

const getDistanceFromRainbowCodeFromCurrentRainbowCode = (current: RainbowCode, target: RainbowCode) => {
  const indexOfCurrent = Rainbow.indexOf(current)
  const indexOfTarget = Rainbow.indexOf(target);

  if (indexOfCurrent < indexOfTarget) {
    return indexOfTarget - indexOfCurrent;
  } else {
    return (Rainbow.length - indexOfCurrent) + indexOfTarget;
  }
}

const partOne = (_text: string) => {
  let distance = 0;
  let currentPointer: RainbowCode = 'r';
  for (let i = 0; i < _text.length; i++) {
    const instruction = _text[i] as RainbowCode;
    const instructionLength = getDistanceFromRainbowCodeFromCurrentRainbowCode(currentPointer, instruction);
    distance += instructionLength;
    currentPointer = instruction;
  }

  return distance;
};

const getFurthestCodeFromCurrentRainbowCode = (current: RainbowCode): RainbowCode => current === 'r' ? 'v' : Rainbow[Rainbow.indexOf(current) - 1]!;

const partTwo = (_text: string) => {
  const textArray = [...text] as RainbowCode[];
  const answerArray: RainbowCode[] = [];
  let current: RainbowCode = 'r';


  let iterations = 0;
  while (textArray.length > 0) {
    iterations++;
    if (iterations > 1_000_000) {
      throw "Looped over a million times";
    }

    let currentPointer: RainbowCode = current;
    while (true) {
      const furthest = textArray.find(item => item === currentPointer);
      if (furthest) {
        answerArray.push(furthest);
        current = furthest
        const firstIndexOfCurrent = textArray.indexOf(current);
        textArray.splice(firstIndexOfCurrent, 1);
        break;
      } else {
        const currentPointerIndex = Rainbow.indexOf(currentPointer);
        currentPointer = (currentPointerIndex === 0 ? Rainbow[Rainbow.length - 1] : Rainbow[currentPointerIndex - 1]) as RainbowCode;
      }
    }
  }

  const newProgram = answerArray.join('');
  const distance = partOne(newProgram);
  return distance;
};

export default { partOne: () => partOne(text), partTwo: () => partTwo(text) };

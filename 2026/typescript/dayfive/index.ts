import { displayPartsToString } from "typescript";
import { getProblemLinesFromText, getProblemText } from "../utils";

const text = await getProblemText(__dirname);

const pressButton = (currentDisplay: number, buttonPress: string) => {
  // [A]
  if (buttonPress.length === 1) {
    if (currentDisplay === 0) {
      return +buttonPress;
    } else {
      return +`${currentDisplay}${buttonPress}`;
    }
  }

  // [*A]
  if (buttonPress.startsWith('*')) {
    const buttonValue = +buttonPress[buttonPress.length - 1]!;
    return buttonValue * currentDisplay;
  }

  // [/A]
  if (buttonPress.startsWith('/')) {
    const buttonValue = +buttonPress[buttonPress.length - 1]!;
    return Math.floor(currentDisplay / buttonValue);
  }

  const currentDisplayString = `${currentDisplay}`;
  // [A->B]
  if (buttonPress.includes('->')) {
    const [A, B] = buttonPress.split('->') as [string, string];
    return +currentDisplayString.replaceAll(A, B);
  }

  // [oct]
  if (buttonPress === "oct") {
    return +currentDisplay.toString(8);
  }

  if (buttonPress === "bksp") {
    if (currentDisplay === 0) {
      return 0;
    }

    return +currentDisplayString.substring(0, currentDisplayString.length - 1);
  }

  return currentDisplay;
}

const executeInstructionList = (instructions: string[]) => {
  let display = 0;
  for (const instruction of instructions) {
    const displayBefore = display;
    display = pressButton(display, instruction);
  }

  return display
}

const partOne = (_text: string) => {
  const instructions = _text.split(' ').map(item => item.substring(1, item.length - 1));

  const permutations = instructions.map(instructions => [instructions]);

  for (let i = 0; i < 2; i++) {
    permutations.push(...permutations.flatMap(permutation => instructions.map(instruction => [...permutation, instruction])));
  }

  const distinctNumbers = [...new Set(
    permutations.map(permutation => executeInstructionList(permutation))
  )];

  return distinctNumbers.reduce((prev, curr) => prev + curr, 0);
};

type SearchDto = { display: number, instruction: string, instructionsSoFar: string[] };

const partTwo = (_text: string) => {
  const seenNumbers = new Set<number>();
  const instructions = _text.split(' ').map(item => item.substring(1, item.length - 1));

  const frontier = instructions.map<SearchDto>(instruction => ({ display: 0, instruction, instructionsSoFar: [] }));
  let i = 0;
  while (frontier.length > 0) {
    i++;
    const { instruction: currentInstruction, display: currentDisplay, instructionsSoFar } = frontier.pop()!;
    const displayString = currentDisplay.toString();

    if (displayString.length > 4) {
      continue;
    }

    if (seenNumbers.has(currentDisplay)) {
      continue;
    }
    seenNumbers.add(currentDisplay);

    const next = instructions.map<SearchDto>(instruction => (
      {
        display: pressButton(currentDisplay, instruction),
        instruction,
        instructionsSoFar: [...instructionsSoFar, currentInstruction]
      }));

    frontier.push(...next);
  }

  return [...seenNumbers].reduce((prev, curr) => prev + curr, 0);

};

export default { partOne: () => partOne(text), partTwo: () => partTwo(text) };

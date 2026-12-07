import { getProblemLinesFromText } from "../utils";

const lines = await getProblemLinesFromText(__dirname);

const partOne = (_lines: string[]) => {
  let totalSquares = 0;
  for (let i = 0; i < lines.length; i++) {
    for (let j = 0; j < lines[i]!.length; j++) {
      const current = lines[i]![j];
      if (current === '.') {
        continue;
      }

      let squareSize = 1;
      while (true) {
        const right = lines[i]!?.[j + squareSize];
        const bottom = lines[i + squareSize]?.[j];
        const bottomRight = lines[i + squareSize]?.[j + squareSize];
        if (!right || !bottom || !bottomRight) {
          break;
        }

        if (right === '#' && bottom === '#' && bottomRight === '#') {
          totalSquares++;
        }
        
        squareSize++;
      }
    }
  }

  return totalSquares;
};

const partTwo = (_lines: string[]) => {
  const potentialCorners = _lines
    .flatMap((line, xPos) => 
      [...line]
        .map((char, yPos) => ({ char, xPos, yPos })))
        .filter(({ char }) => char === '#')
        .map(({ xPos, yPos }) => ({ xPos, yPos }))
    .toSorted(({ xPos: leftX, yPos: leftY}, { xPos: rightX, yPos: rightY }) => 
      leftX === rightX ? leftY - rightY : leftX - rightX);
  const positionLookup = new Set<string>(
    potentialCorners.map(({ xPos, yPos}) => `${xPos}_${yPos}`)
  );
  const foundSquares = new Set<string>();

  let totalSquares = 0;  
  for (let i = 0; i < potentialCorners.length; i++) {
    for (let j = i + 1; j < potentialCorners.length; j++) {
      const topLeftCorner = potentialCorners[i]!;
      const topRightCorner = potentialCorners[j]!;

      const across = topRightCorner.xPos - topLeftCorner.xPos;
      const drop = topRightCorner.yPos - topLeftCorner.yPos;

      const bottomRightCorner = { xPos: topRightCorner.xPos - drop, yPos: topRightCorner.yPos + across };
      const bottomRightKey = `${bottomRightCorner.xPos}_${bottomRightCorner.yPos}`;
      if (!positionLookup.has(bottomRightKey)) {
        continue;
      }

      const bottomLeftCorner = { xPos: topLeftCorner.xPos - drop, yPos: topLeftCorner.yPos + across };
      const bottomLeftKey = `${bottomLeftCorner.xPos}_${bottomLeftCorner.yPos}`;
      if (!positionLookup.has(bottomLeftKey)) {
        continue;
      }

      const squareKey = [topLeftCorner, topRightCorner, bottomLeftCorner, bottomRightCorner]
        .toSorted(({ xPos: leftX, yPos: leftY}, { xPos: rightX, yPos: rightY }) => 
          leftX === rightX ? leftY - rightY : leftX - rightX)
        .reduce((prev, curr) => `${prev}-${curr.xPos}_${curr.yPos}`, '');
      
      if (foundSquares.has(squareKey)) {
        continue
      }

      foundSquares.add(squareKey);

      totalSquares++;
    }
  }

  return totalSquares;

};

export default { partOne: () => partOne(lines), partTwo: () => partTwo(lines) };

import { getProblemLinesFromText } from "../utils";

const lines = await getProblemLinesFromText(__dirname);

type Position = [number, number];
type Between = [string, string]
type From = { key: string, position: Position }

const parseInstructions = (_lines: string[]) => {
  const locationMap = new Map<string, Position>();
  const betweenMap = new Map<string, Between[]>();
  const fromMap = new Map<string, From[]>();
  for (const line of _lines) {
    const [key, rest] = line.split(' is ') as [string, string];

    if (rest.startsWith('at ')) {
      const coordinates = rest.substring('at '.length);
      const position = coordinates.split(',')!.map(s => +s) as [number, number];
      locationMap.set(key, position);
      continue;
    }

    if (rest.startsWith('between ')) {
      const between = rest.substring('between '.length).split(' and ') as [string, string];
      const betweenEntry = betweenMap.get(key);
      if (betweenEntry) {
        betweenMap.set(key, [...betweenEntry, between]);
      } else {
        betweenMap.set(key, [between])
      }
      continue;
    }

    const [coordinatesString, innerKey] = rest.split(' from ') as [string, string];
    const [leftCoordinate, rightCoordinate] = coordinatesString.split(',') as [string, string];
    const relativeCoordinate: Position = [
      leftCoordinate.startsWith('+') ? +leftCoordinate.substring(1) : +leftCoordinate,
      rightCoordinate.startsWith('+') ? +rightCoordinate.substring(1) : +rightCoordinate,
    ];

    const fromEntry = fromMap.get(key);
    if (fromEntry) {
      fromMap.set(key, [...fromEntry, { key: innerKey, position: relativeCoordinate }]);
    } else {
      fromMap.set(key, [{ key: innerKey, position: relativeCoordinate }]);
    }
  }

  addImplicitRelationships(betweenMap, fromMap);
  return { locationMap, betweenMap, fromMap };
}

const addImplicitRelationships = (betweenMap: Map<string, Between[]>, fromMap: Map<string, From[]>) => {
  const addFrom = (key: string, fromKey: string, position: Position) => {
    if (key === fromKey && position[0] === 0 && position[1] === 0) {
      return;
    }

    const values = fromMap.get(key) ?? [];
    if (!values.some(value => value.key === fromKey &&
      value.position[0] === position[0] && value.position[1] === position[1])) {
      values.push({ key: fromKey, position });
      fromMap.set(key, values);
    }
  };

  const endpointPair = (first: string, third: string) => [first, third].sort().join(',');
  const midpointsByEndpoints = new Map<string, string[]>();

  for (const [secondKey, values] of betweenMap.entries()) {
    const oppositeByEndpoint = new Map<string, string>();
    for (const [firstKey, thirdKey] of values) {
      const pair = endpointPair(firstKey, thirdKey);
      const midpoints = midpointsByEndpoints.get(pair) ?? [];
      for (const midpoint of midpoints) {
        addFrom(secondKey, midpoint, [0, 0]);
      }
      midpoints.push(secondKey);
      midpointsByEndpoints.set(pair, midpoints);

      const endpoints: Between[] = [[firstKey, thirdKey], [thirdKey, firstKey]];
      for (const [endpoint, opposite] of endpoints) {
        const previousOpposite = oppositeByEndpoint.get(endpoint);
        if (previousOpposite !== undefined) {
          addFrom(opposite, previousOpposite, [0, 0]);
        } else {
          oppositeByEndpoint.set(endpoint, opposite);
        }
      }
    }
  }

  const relativeRules: { key: string, fromKey: string, position: Position }[] = [];
  for (const [key, values] of fromMap.entries()) {
    for (const { key: fromKey, position } of values) {
      relativeRules.push(
        { key, fromKey, position },
        { key: fromKey, fromKey: key, position: [-position[0], -position[1]] },
      );
    }
  }

  for (const [index, left] of relativeRules.entries()) {
    for (const right of relativeRules.slice(index + 1)) {
      if (left.position[0] !== right.position[0] || left.position[1] !== right.position[1]) {
        continue;
      }

      if (left.key === right.key) {
        addFrom(left.fromKey, right.fromKey, [0, 0]);
      }
      if (left.fromKey === right.fromKey) {
        addFrom(left.key, right.key, [0, 0]);
      }

      const shiftedMidpoints = midpointsByEndpoints.get(endpointPair(left.key, right.key)) ?? [];
      const originalMidpoints = midpointsByEndpoints.get(endpointPair(left.fromKey, right.fromKey)) ?? [];
      for (const shifted of shiftedMidpoints) {
        for (const original of originalMidpoints) {
          addFrom(shifted, original, left.position);
        }
      }
    }
  }
}

const findCoordinateOfKey = (keyToFind: string, instructions: string[], maxIterations = 1_000_000) => {
  const { locationMap, betweenMap, fromMap } = parseInstructions(instructions);
  let i = 0;
  while (!locationMap.has(keyToFind)) {
    i++
    if (i % maxIterations === 0) {
      console.warn('broke after', maxIterations)
      break;
    }

    for (const [secondKey, values] of betweenMap.entries()) {
      for (const [firstKey, thirdKey] of values) {
        const first = locationMap.get(firstKey);
        const second = locationMap.get(secondKey);
        const third = locationMap.get(thirdKey);

        if (first && third && !second) {
          locationMap.set(secondKey, [
            (first[0] + third[0]) / 2,
            (first[1] + third[1]) / 2,
          ]);
        } else if (first && second && !third) {
          locationMap.set(thirdKey, [
            2 * second[0] - first[0],
            2 * second[1] - first[1],
          ]);
        } else if (second && third && !first) {
          locationMap.set(firstKey, [
            2 * second[0] - third[0],
            2 * second[1] - third[1],
          ]);
        }
      }
    }

    for (const [key, values] of fromMap.entries()) {
      for (const value of values) {
        const { key: fromKey, position: fromPosition } = value;
        if (locationMap.has(key) && locationMap.has(fromKey)) {
          continue;
        }

        if (locationMap.has(fromKey)) {
          const [fromKeyX, fromKeyY] = locationMap.get(fromKey)!
          const [relativeX, relativeY] = fromPosition;
          locationMap.set(key, [fromKeyX + relativeX, fromKeyY + relativeY]);
        }

        if (locationMap.has(key)) {
          const [keyX, keyY] = locationMap.get(key)!;
          const inverseX = -1 * fromPosition[0];
          const inverseY = -1 * fromPosition[1];
          locationMap.set(fromKey, [keyX + inverseX, keyY + inverseY]);
        }
      }
    }
  }

  const keyToFindCoordinates = locationMap.get(keyToFind);
  if (!keyToFindCoordinates) {
    return `0,0`;
  }

  const [keyToFindX, keyToFindY] = keyToFindCoordinates;

  return `${keyToFindX},${keyToFindY}`;
}

const partOne = (_lines: string[]) => {
  return findCoordinateOfKey("SHOVEL", _lines)
};

const partTwo = (_lines: string[]) => {
  return findCoordinateOfKey("X", _lines)
};

export default { partOne: () => partOne(lines), partTwo: () => partTwo(lines) };

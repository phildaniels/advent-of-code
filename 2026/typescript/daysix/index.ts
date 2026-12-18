import { getProblemLinesFromText } from "../utils";

const lines = await getProblemLinesFromText(__dirname);

type MinDistanceSearchDto = {
  vertex: string,
  distanceSoFar: number;
}

const minDistanceToNode = (graph: Map<string, string[]>, startNode: string, target: string) => {
  const frontier = [{ vertex: startNode, distanceSoFar: 0 }];

  let min = Infinity;
  let seen = new Set<string>();

  while (frontier.length > 0) {
    const { vertex, distanceSoFar } = frontier.shift()!;

    if (vertex === target) {
      min = Math.min(min, distanceSoFar);
      continue;
    }

    if (distanceSoFar > min) {
      continue;
    }

    if (seen.has(vertex)) {
      continue;
    }
    seen.add(vertex);

    const next = graph.get(vertex);

    if (next) {
      frontier.push(...next.map(n => ({ vertex: n, distanceSoFar: distanceSoFar + 1 })));
    }
  }

  return min;
}

const constructGraphFromLines = (_lines: string[]) => {
  const graph = new Map<string, string[]>();

  for (const line of lines) {
    const [key, valuesString] = line.split('-') as [string, string];
    const values = valuesString.split(',');

    for (const value of values) {
      const valueForKey = graph.get(key);
      if (!valueForKey) {
        graph.set(key, [value]);
      } else {
        graph.set(key, [...valueForKey, value]);
      }

      const current2 = graph.get(value);
      if (!current2) {
        graph.set(value, [key]);
      } else {
        graph.set(value, [...current2, key]);
      }
    }
  }

  return { graph };
}

const deriveCornersFromGraph = (graph: Map<string, string[]>) => {
  const entries = [...graph.entries()];
  const corners = entries
    .filter(entry => entry[1].length === 2)
    .map(entry => entry[0]) as [string, string, string, string]
  return { entries, corners };
}

const partOne = (_lines: string[]) => {
  const { graph } = constructGraphFromLines(_lines);
  const { corners, entries } = deriveCornersFromGraph(graph);
  const [corner1, corner2, corner3, corner4] = corners;
  const middles = [...graph.entries()]
    .filter(entry => entry[1].length === 4)
    .map(entry => entry[0]);

  for (const middle of middles) {
    const minToCornerOne = minDistanceToNode(graph, middle, corner1);
    if (minToCornerOne === Infinity) {
      continue;
    }

    const minToCornerTwo = minDistanceToNode(graph, middle, corner2);
    if (minToCornerOne !== minToCornerTwo) {
      continue
    }

    const minToCornerThree = minDistanceToNode(graph, middle, corner3);
    if (minToCornerTwo !== minToCornerThree) {
      continue
    }

    const minToCornerFour = minDistanceToNode(graph, middle, corner4);
    if (minToCornerThree === minToCornerFour) {
      return middle;
    }
  }

  return -1;
};

type Position = [number, number];

const partTwo = (_lines: string[]) => {
  const { graph } = constructGraphFromLines(_lines);
  const { corners, entries } = deriveCornersFromGraph(graph);
  let unmappedVertexes = [...entries].map(([key]) => key)

  const [corner1] = corners;
  const [topVertex, rightVertex] = graph.get(corner1)! as [string, string];
  const vertexToPositionMap = new Map<string, Position>();
  vertexToPositionMap.set(corner1, [0, 0]);
  vertexToPositionMap.set(topVertex, [0, 1]);
  vertexToPositionMap.set(rightVertex, [1, 0]);
  let i = 0;
  const squareSize = Math.sqrt(graph.size);
  while (!vertexToPositionMap.has("1") || !vertexToPositionMap.has("2") || !vertexToPositionMap.has("3") || !vertexToPositionMap.has("2026")) {
    i++;
    const vertexesMapped: string[] = [];
    for (const vertex of unmappedVertexes) {
      if (vertexToPositionMap.has(vertex)) {
        vertexesMapped.push(vertex);
        continue;
      }

      const neighbors = [...graph.get(vertex)!];

      if (neighbors.every(neighbor => !vertexToPositionMap.has(neighbor))) {
        continue;
      }

      const vertexIsEdge = neighbors.length === 3;
      const vertexIsCorner = neighbors.length === 2;

      const neighborPositions = neighbors.map(neighbor => vertexToPositionMap.get(neighbor)).filter(coordinate => !!coordinate);
      const foundPositions = [...vertexToPositionMap.values()];

      if (neighborPositions.length >= 3) {
        const middle: Position = [
          neighborPositions.map(([x]) => x).sort((a, b) => a - b)[1]!,
          neighborPositions.map(([, y]) => y).sort((a, b) => a - b)[1]!,
        ]
        vertexToPositionMap.set(vertex, middle)
        vertexesMapped.push(vertex);
        continue;
      }

      if (neighborPositions.length === 2) {
        const [firstNeighbor, secondNeighbor] = neighborPositions as [Position, Position];
        const [firstNeighborX, firstNeighborY] = firstNeighbor!;
        const [secondNeighborX, secondNeighborY] = secondNeighbor!;


        const neighborsOfFirstNeighbor: Position[] = [
          [firstNeighborX + 1, firstNeighborY] as Position,
          [firstNeighborX - 1, firstNeighborY] as Position,
          [firstNeighborX, firstNeighborY + 1] as Position,
          [firstNeighborX, firstNeighborY - 1] as Position,
        ].filter(([neighborX, neighborY]) => neighborX >= 0 && neighborY >= 0 && neighborX < squareSize && neighborY < squareSize);

        const neighborsOfSecondNeighbor: Position[] = [
          [secondNeighborX + 1, secondNeighborY] as Position,
          [secondNeighborX - 1, secondNeighborY] as Position,
          [secondNeighborX, secondNeighborY + 1] as Position,
          [secondNeighborX, secondNeighborY - 1] as Position,
        ].filter(([neighborX, neighborY]) => neighborX >= 0 && neighborY >= 0 && neighborX < squareSize && neighborY < squareSize);

        const distinctIntersectingNeighbors = [...new Set([...neighborsOfFirstNeighbor, ...neighborsOfSecondNeighbor]
          .filter(
            ([neighborX, neighborY]) => neighborsOfFirstNeighbor.some(([xPos, yPos]) => xPos === neighborX && yPos === neighborY)
              && neighborsOfSecondNeighbor.some(([xPos, yPos]) => xPos === neighborX && yPos === neighborY))
          .map(([xPos, yPos]) => `${xPos}_${yPos}`))
        ].map(s => s.split('_').map(char => +char) as Position)

        const distinctIntersectingUnmappedNeighbors = distinctIntersectingNeighbors.filter(
          ([distinctX, distinctY]) => !foundPositions.some(([xPos, yPos]) => distinctX === xPos && distinctY === yPos))

        if (distinctIntersectingUnmappedNeighbors.length === 1) {
          const position = distinctIntersectingUnmappedNeighbors[0]!;
          vertexToPositionMap.set(vertex, position);
          vertexesMapped.push(vertex);
          continue;
        }

      }

      const neighborDtos = neighbors.map(neighbor => {
        const neighborsOfNeighbors = graph.get(neighbor)!;
        return {
          neighbor,
          isEdgeOrCorner: neighborsOfNeighbors.length !== 4,
          coordinates: vertexToPositionMap.get(neighbor)
        }
      });

      const neighborsWithLocations = neighborDtos.filter(({ coordinates }) => !!coordinates);

      const allPotentialCoordinates = neighborsWithLocations
        .flatMap(({ coordinates }) => {
          const [xPos, yPos] = coordinates!;
          const result: Array<{ position: Position }> = [
            { position: [xPos + 1, yPos] },
            { position: [xPos - 1, yPos] },
            { position: [xPos, yPos + 1] },
            { position: [xPos, yPos - 1] },
          ];

          return result;
        });

      const distinctAllPotentialCoordinates = [
        ...new Set(
          allPotentialCoordinates
            .map(({ position }) => position)
            .map(([xPos, yPos]) => `${xPos}_${yPos}`))
      ].map(val => val.split('_').map(char => +char) as Position)
        .map(position => ({ position }))

      const possiblePositionsForVertex = distinctAllPotentialCoordinates.filter(({ position }) => {
        const [xPos, yPos] = position

        // remove out of bounds 
        if (xPos < 0 || yPos < 0 || xPos >= squareSize || yPos >= squareSize) {
          return false;
        }

        if (foundPositions.some(([foundX, foundY]) => foundX === xPos && foundY === yPos)) {
          return false;
        }

        const corners: Position[] = [
          [0, 0],
          [squareSize - 1, 0],
          [0, squareSize - 1],
          [squareSize - 1, squareSize - 1],
        ]

        if (vertexIsCorner && !corners.some(([cornerX, cornerY]) => cornerX === xPos && cornerY === yPos)) {
          return false;
        }


        if (vertexIsEdge &&
          ((xPos !== 0 && xPos !== (squareSize - 1)) && (yPos !== 0 && yPos !== (squareSize - 1)))) {
          return false;
        }

        return true;
      });

      if (possiblePositionsForVertex.length === 1) {
        const { position: possiblePositionForVertex } = possiblePositionsForVertex[0]!;
        vertexToPositionMap.set(vertex, possiblePositionForVertex);
        vertexesMapped.push(vertex);
      }

      continue;
    }

    if (vertexesMapped.length === 0 && unmappedVertexes.length > 0) {
      throw `Iteration ${i} failed to find new mapped vertexes`;
    }

    unmappedVertexes = unmappedVertexes.filter(unmappedVertex => !vertexesMapped.includes(unmappedVertex));
  }

  const positionOf1 = vertexToPositionMap.get('1')!
  const positionOf2 = vertexToPositionMap.get('2')!
  const positionOf3 = vertexToPositionMap.get('3')!
  const positionOf2026 = vertexToPositionMap.get('2026')!

  const locationOf1: Position = [47, 30];
  const locationOf2: Position = [29, 59];
  const locationOf3: Position = [56, 35];

  const offsetTo2: Position = [positionOf2[0] - positionOf1[0], positionOf2[1] - positionOf1[1]];
  const offsetTo3: Position = [positionOf3[0] - positionOf1[0], positionOf3[1] - positionOf1[1]];
  const xDistance = positionOf2026[0] - positionOf1[0];
  const yDistance = positionOf2026[1] - positionOf1[1];

  const determinant = offsetTo2[0] * offsetTo3[1] - offsetTo2[1] * offsetTo3[0];
  if (determinant === 0) {
    throw new Error("The mapped anchor lights are collinear; cannot determine orientation");
  }

  const weight2Numerator = xDistance * offsetTo3[1] - yDistance * offsetTo3[0];
  const weight3Numerator = offsetTo2[0] * yDistance - offsetTo2[1] * xDistance;

  const relativeLocation: Position = [
    (
      weight2Numerator * (locationOf2[0] - locationOf1[0]) +
      weight3Numerator * (locationOf3[0] - locationOf1[0])
    ) / determinant,
    (
      weight2Numerator * (locationOf2[1] - locationOf1[1]) +
      weight3Numerator * (locationOf3[1] - locationOf1[1])
    ) / determinant,
  ];

  return `${locationOf1[0] + relativeLocation[0]},${locationOf1[1] + relativeLocation[1]}`;
};

export default { partOne: () => partOne(lines), partTwo: () => partTwo(lines) };

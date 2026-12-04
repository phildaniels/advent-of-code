import dayone from "./dayone";

const problems = [dayone];

for (const [index, problem] of problems.entries()) {
  console.log(`Day ${index + 1}`);
  console.log(`Part One: ${await problem.partOne()}`);
  console.log(`Part Two: ${await problem.partTwo()}`);
  console.log();
}

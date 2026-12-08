import dayone from "./dayone";
import daytwo from "./daytwo";
import daythree from "./daythree";
import dayfour from "./dayfour";
import dayfive from "./dayfive";

const problems = [dayone, daytwo, daythree, dayfour, dayfive];

for (const [index, problem] of problems.entries()) {
  console.log(`Day ${index + 1}`);
  console.log(`Part One: ${await problem.partOne()}`);
  console.log(`Part Two: ${await problem.partTwo()}`);
  console.log();
}

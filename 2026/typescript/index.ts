import { createProblemCache } from "./utils/problem-cache";
import dayone from "./dayone";
import daytwo from "./daytwo";
import daythree from "./daythree";
import dayfour from "./dayfour";
import dayfive from "./dayfive";
import daysix from "./daysix";
import dayseven from "./dayseven";

const problems = [dayone, daytwo, daythree, dayfour, dayfive, daysix, dayseven];

const getResult = createProblemCache(import.meta.dir, !Bun.argv.includes("--no-cache"));

for (const [index, problem] of problems.entries()) {
  console.log(`Day ${index + 1}`);
  console.log(`Part One: ${await getResult(index + 1, "partOne", () => problem.partOne())}`);
  console.log(`Part Two: ${await getResult(index + 1, "partTwo", () => problem.partTwo())}`);
  console.log();
}

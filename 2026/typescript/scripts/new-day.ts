import { cp, mkdir, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const dayNames = [
  "one", "two", "three", "four", "five",
  "six", "seven", "eight", "nine", "ten",
  "eleven", "twelve", "thirteen", "fourteen", "fifteen",
  "sixteen", "seventeen", "eighteen", "nineteen", "twenty",
  "twentyone", "twentytwo", "twentythree", "twentyfour", "twentyfive",
].map((name) => `day${name}`);

const root = new URL("../", import.meta.url);
const entries = await readdir(root, { withFileTypes: true });
const latestDay = entries.reduce(
  (latest, entry) =>
    entry.isDirectory() ? Math.max(latest, dayNames.indexOf(entry.name)) : latest,
  -1,
);
const day = dayNames[latestDay + 1];

if (!day) {
  throw new Error("Cannot create another Advent of Code day after daytwentyfive.");
}

const entryFile = new URL("index.ts", root);
const source = await readFile(entryFile, "utf8");
const lastImport = [...source.matchAll(/^import day[a-z]+ from ["']\.\/day[a-z]+["'];/gm)].at(-1);
const problems = source.match(/^const problems = \[([\s\S]*?)\];/m);

if (!lastImport || !problems) {
  throw new Error("Could not find the day imports and problems array in index.ts.");
}

if (new RegExp(`\\b${day}\\b`).test(source)) {
  throw new Error(`${day} is already referenced in index.ts.`);
}

const newline = source.includes("\r\n") ? "\r\n" : "\n";
const problemList = problems[1]!.trim();
const separator = problemList.endsWith(",") ? " " : ", ";
const updatedSource = source
  .replace(lastImport[0], `${lastImport[0]}${newline}import ${day} from "./${day}";`)
  .replace(problems[0], `const problems = [${problemList}${separator}${day}];`);
const destination = new URL(`${day}/`, root);

await mkdir(destination);
try {
  await cp(new URL("daytemplate/", root), destination, {
    recursive: true,
    force: false,
    errorOnExist: true,
  });
  await writeFile(entryFile, updatedSource);
} catch (error) {
  await rm(destination, { recursive: true });
  throw error;
}

console.log(`Created ${day} and registered it in index.ts.`);
console.log(`Add your puzzle input to ${fileURLToPath(new URL("data.txt", destination))}.`);

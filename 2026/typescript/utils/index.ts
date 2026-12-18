export { formatGraph, formatGraphSvg, printGraph, writeGraphSvg } from "./graph";

export const getFileText = async (cwd: string, fileName: string) => {
  return Bun.file(`${cwd}/${fileName}`).text();
};

export const getProblemText = (cwd: string) => getFileText(cwd, "data.txt");

export const getProblemLinesFromText = async (cwd: string) => {
  const text = await getProblemText(cwd);
  return text.split("\n");
};

export const getCommaSeparatedItemsFromText = async (cwd: string) => {
  const text = await getProblemText(cwd);
  return text.split(",");
};

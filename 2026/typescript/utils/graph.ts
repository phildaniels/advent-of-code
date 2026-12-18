import { renderMermaidASCII } from "beautiful-mermaid";

const normalizeGraph = (graph: ReadonlyMap<string, readonly string[]>) => {
  const vertices = new Map<string, string>();
  for (const [vertex, neighbors] of graph) {
    for (const name of [vertex, ...neighbors]) {
      if (!vertices.has(name)) {
        vertices.set(name, `n${vertices.size}`);
      }
    }
  }

  const seenEdges = new Set<string>();
  const edges: [string, string][] = [];
  for (const [vertex, neighbors] of graph) {
    const source = vertices.get(vertex)!;
    for (const neighbor of neighbors) {
      const target = vertices.get(neighbor)!;
      const edge = [source, target].sort().join(":");
      if (!seenEdges.has(edge)) {
        seenEdges.add(edge);
        edges.push([source, target]);
      }
    }
  }

  return { vertices, edges };
};

const displayLabel = (vertex: string) => vertex.replace(/[\u0000-\u001f\u007f]/g, character =>
  JSON.stringify(character).slice(1, -1));

export const formatGraph = (graph: ReadonlyMap<string, readonly string[]>): string => {
  const { vertices, edges } = normalizeGraph(graph);
  if (vertices.size === 0) {
    return "";
  }

  const diagram = ["graph LR"];
  const labels = new Map<string, string>();
  for (const [vertex, id] of vertices) {
    const label = displayLabel(vertex);
    const placeholder = id.slice(1).padEnd(label.length, "_");
    labels.set(placeholder, label.padEnd(placeholder.length));
    diagram.push(`${id}["${placeholder}"]`);
  }
  for (const [source, target] of edges) {
    diagram.push(`${source} --- ${target}`);
  }

  const rendered = renderMermaidASCII(diagram.join("\n"), {
    useAscii: true,
    colorMode: "none",
    paddingX: 2,
    paddingY: 1,
    boxBorderPadding: 0,
  });

  // Equal-width replacements preserve the layout without interpreting names as Mermaid.
  return rendered.replace(/\d+_*/g, placeholder => labels.get(placeholder)!);
};

const createSvgRenderer = async () => {
  const { instance } = await import("@viz-js/viz");
  return instance();
};

let svgRenderer: ReturnType<typeof createSvgRenderer> | undefined;

export const formatGraphSvg = async (graph: ReadonlyMap<string, readonly string[]>): Promise<string> => {
  const { vertices, edges } = normalizeGraph(graph);
  const renderer = await (svgRenderer ??= createSvgRenderer());
  const result = renderer.render({
    directed: false,
    strict: true,
    nodes: [...vertices].map(([vertex, name]) => ({
      name,
      attributes: { label: displayLabel(vertex).replaceAll("\\", "\\\\") },
    })),
    edges: edges.map(([tail, head]) => ({ tail, head })),
  }, {
    // The WASM build lacks the triangulation support required by sfdp.
    engine: "neato",
    format: "svg",
    graphAttributes: {
      mode: "sgd",
      overlap: "scale",
      splines: "line",
      outputorder: "edgesfirst",
      start: 42,
      maxiter: 100,
    },
    nodeAttributes: { shape: "ellipse", fontsize: 12 },
  });

  if (result.status !== "success" || result.errors.some(error => error.level === "error")) {
    throw new Error(`Graphviz rendering failed: ${result.errors.map(error => error.message).join("; ")}`);
  }
  for (const warning of result.errors) {
    console.warn(`Graphviz: ${warning.message}`);
  }
  return result.output;
};

export const writeGraphSvg = async (
  graph: ReadonlyMap<string, readonly string[]>,
  filePath = "graph.svg",
): Promise<void> => {
  await Bun.write(filePath, await formatGraphSvg(graph));
};

export const printGraph = async (
  graph: ReadonlyMap<string, readonly string[]>,
  filePath = "graph.txt",
): Promise<void> => {
  const output = formatGraph(graph);
  await Bun.write(filePath, output);
  if (output) {
    console.log(output);
  }
};

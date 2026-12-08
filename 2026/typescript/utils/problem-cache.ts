import { createHash, randomUUID } from "node:crypto";
import type { Hash } from "node:crypto";
import { mkdir, readdir, rename, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { dayNames } from "./day-names";

type Part = "partOne" | "partTwo";

const hashDirectory = async (directory: string, hash: Hash): Promise<void> => {
  const entries = await readdir(directory, { withFileTypes: true });
  entries.sort((left, right) => left.name.localeCompare(right.name));

  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      await hashDirectory(path, hash);
    } else {
      const contents = new Uint8Array(await Bun.file(path).arrayBuffer());
      hash.update(JSON.stringify([path, contents.byteLength]));
      hash.update(contents);
    }
  }
};

const fingerprintProblem = async (root: string, day: string): Promise<string> => {
  const hash = createHash("sha256").update("problem-results-v1");
  await hashDirectory(join(root, day), hash);
  await hashDirectory(join(root, "utils"), hash);

  for (const name of ["package.json", "bun.lock", "package-lock.json", "tsconfig.json"]) {
    const file = Bun.file(join(root, name));
    if (await file.exists()) {
      const contents = new Uint8Array(await file.arrayBuffer());
      hash.update(JSON.stringify([name, contents.byteLength]));
      hash.update(contents);
    }
  }

  return hash.digest("hex");
};

export const createProblemCache = (root: string, enabled = true) => {
  const fingerprints = new Map<number, Promise<string>>();

  return async (
    dayNumber: number,
    part: Part,
    solve: () => unknown,
  ): Promise<string> => {
    const day = dayNames[dayNumber - 1];
    if (!day) {
      throw new Error(`Unknown Advent of Code day: ${dayNumber}`);
    }

    if (!enabled) return String(await solve());

    let fingerprint = fingerprints.get(dayNumber);
    if (!fingerprint) {
      fingerprint = fingerprintProblem(root, day);
      fingerprints.set(dayNumber, fingerprint);
    }
    const currentFingerprint = await fingerprint;
    const path = join(root, ".cache", "results", day, `${part}.json`);
    const file = Bun.file(path);

    if (await file.exists()) {
      const cached: unknown = await file.json();
      if (
        typeof cached !== "object" || cached === null ||
        !("fingerprint" in cached) || typeof cached.fingerprint !== "string" ||
        !("result" in cached) || typeof cached.result !== "string"
      ) {
        throw new Error(`Invalid problem cache; delete ${path} and retry.`);
      }

      if (cached.fingerprint === currentFingerprint) return cached.result;
    }

    const result = String(await solve());
    await mkdir(dirname(path), { recursive: true });
    const temporaryPath = `${path}.${randomUUID()}.tmp`;
    try {
      await Bun.write(temporaryPath, JSON.stringify({
        fingerprint: currentFingerprint,
        result,
      }));
      await rename(temporaryPath, path);
    } finally {
      await rm(temporaryPath, { force: true });
    }

    return result;
  };
};

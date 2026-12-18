import { mkdir, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { SENTENCE } from "./sentence.ts";

const MIN_LENGTH = 1;
const MAX_LENGTH = 199;

export type Check = { ok: boolean; reason: string };

export function validateEntry(text: string): Check {
  const length = text.length;
  if (length < MIN_LENGTH) {
    return { ok: false, reason: "entry is empty" };
  }
  if (text !== text.trimEnd()) {
    return { ok: false, reason: "entry has trailing whitespace" };
  }
  if (length > MAX_LENGTH) {
    return { ok: false, reason: `too long: ${length} > ${MAX_LENGTH}` };
  }
  return { ok: true, reason: "ok" };
}

export function assertSentence(text: string): void {
  if (text !== text.trimEnd() || text.length < MIN_LENGTH || text.length > MAX_LENGTH) {
    throw new Error("sentence must have no trailing whitespace and be 1-199 characters");
  }
}

export async function writeEntry(text: string): Promise<string> {
  const target = resolve(process.env.MAKEFUN_OUTPUT ?? "/output/entry.txt");
  await mkdir(dirname(target), { recursive: true });
  await writeFile(target, `${text}\n`, "utf8");
  return target;
}

async function run(): Promise<void> {
  const entry = SENTENCE;

  assertSentence(entry);
  const check = validateEntry(entry);
  if (!check.ok) {
    console.error(`entry rejected: ${check.reason}`);
    process.exit(1);
  }

  const target = await writeEntry(entry);
  console.log(`wrote ${target}`);
  console.log(`length: ${entry.length}`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  run().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
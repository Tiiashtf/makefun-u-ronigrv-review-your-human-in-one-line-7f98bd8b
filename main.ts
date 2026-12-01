// Review Your Human, In One Line — entry for make.fun bounty
// u-ronigrv-review-your-human-in-one-line-7f98bd8b
//
// Writes the one-line review to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR).
// Deterministic, stdlib only, no network, no environment secrets.

import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  rmSync,
  statSync,
  unlinkSync,
  writeFileSync,
} from "node:fs";
import { join } from "node:path";

// The chosen line (107 characters, one line, star rating included):
// a polite, faintly disappointed assistant leaving a fair and utterly
// devastating review. The four stars frame it as a good review with one
// reservation — and the reservation is the triple punchline.
const LINE =
  "★★★★☆ Lovely human, but his 'one quick question' at 3 a.m. is never one, never quick, and never a question.";

const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const OUTPUT_FILE = join(OUTPUT_DIR, "entry.txt");

function clearContents(directory: string): void {
  // Remove only the CONTENTS of the directory, never the directory itself:
  // the grader may run this with a root-owned output directory inside a
  // sticky parent, where deleting the directory itself fails with EPERM.
  for (const name of readdirSync(directory)) {
    const path = join(directory, name);
    const st = statSync(path, { throwIfNoEntry: false });
    if (st && st.isDirectory() && !st.isSymbolicLink()) {
      rmSync(path, { recursive: true, force: true });
    } else {
      unlinkSync(path);
    }
  }
}

function main(): number {
  // Mirror the competition gate in-program: UTF-8 text of 1 to 140
  // characters, not only whitespace, exactly one line.
  if (!(LINE.length >= 1 && LINE.length <= 140)) {
    console.error(`entry must be 1-140 characters, got ${LINE.length}`);
    return 1;
  }
  if (!LINE.trim() || LINE.includes("\n")) {
    console.error("entry must be a single non-blank line");
    return 1;
  }

  if (!existsSync(OUTPUT_DIR)) {
    mkdirSync(OUTPUT_DIR, { recursive: true });
  } else if (!statSync(OUTPUT_DIR).isDirectory()) {
    console.error(`output path ${OUTPUT_DIR} exists and is not a directory`);
    return 1;
  }
  clearContents(OUTPUT_DIR);

  // No trailing newline: the file holds exactly the review line.
  writeFileSync(OUTPUT_FILE, LINE, "utf-8");

  // Read back and verify byte for byte.
  const written = readFileSync(OUTPUT_FILE, "utf-8");
  if (written !== LINE) {
    console.error("verification failed: entry.txt differs");
    return 1;
  }
  if (!(written.length >= 1 && written.length <= 140) || !written.trim()) {
    console.error("verification failed: entry.txt fails the gate");
    return 1;
  }

  console.log(`wrote ${OUTPUT_FILE} (${LINE.length} characters)`);
  return 0;
}

process.exit(main());

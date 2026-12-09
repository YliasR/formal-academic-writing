import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const tmpDir = path.join(root, ".tmp-scorer-test");
fs.rmSync(tmpDir, { recursive: true, force: true });

try {
  const tscBin = path.join(
    root,
    "node_modules",
    "typescript",
    "bin",
    "tsc"
  );
  execFileSync(
    process.execPath,
    [
      tscBin,
      "--module",
      "commonjs",
      "--moduleResolution",
      "node",
      "--target",
      "ES2022",
      "--esModuleInterop",
      "--skipLibCheck",
      "--outDir",
      tmpDir,
      path.join(root, "scripts", "test-scorer.ts"),
    ],
    { stdio: "inherit" }
  );

  execFileSync(
    process.execPath,
    [path.join(tmpDir, "scripts", "test-scorer.js")],
    { stdio: "inherit" }
  );
} finally {
  fs.rmSync(tmpDir, { recursive: true, force: true });
}

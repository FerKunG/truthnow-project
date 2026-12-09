import { copyFile, mkdir, readdir, writeFile } from "node:fs/promises";
import { basename, dirname, join, relative, resolve, sep } from "node:path";

if (process.env.GITHUB_PAGES !== "true") process.exit(0);

const outputDir = resolve("out");

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...(await listFiles(path)));
    else if (entry.isFile()) files.push(path);
  }
  return files;
}

async function visit(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const path = join(directory, entry.name);
    if (entry.name.startsWith("__next.")) {
      const files = await listFiles(path);
      for (const file of files) {
        const encodedPath = relative(path, file).split(sep).join(".");
        const flatFile = join(dirname(path), `${basename(path)}.${encodedPath}`);
        await mkdir(dirname(flatFile), { recursive: true });
        await copyFile(file, flatFile);
      }
    } else {
      await visit(path);
    }
  }
}

await visit(outputDir);
await writeFile(join(outputDir, ".nojekyll"), "");

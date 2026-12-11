import { cp, mkdir } from "node:fs/promises";

const files = ["index.html", "styles.css", "script.js"];
const outputDirectory = new URL("../dist/", import.meta.url);

await mkdir(outputDirectory, { recursive: true });

for (const file of files) {
  await cp(new URL(`../${file}`, import.meta.url), new URL(file, outputDirectory));
}

console.log("Built the static site in dist/.");

import { mkdir, readFile, writeFile, copyFile } from "node:fs/promises";
await mkdir("dist", { recursive: true });
let html = await readFile("index.html", "utf8");
if (process.env.NETLIFY === "true") {
  html = html.replace(
    "</head>",
    '<meta name="waitlist-enabled" content="true">\n</head>',
  );
}
await writeFile("dist/index.html", html);
for (const file of ["styles.css", "app.js", "favicon.svg"]) {
  await copyFile(file, `dist/${file}`);
}
console.log("Built static launch site in dist/");

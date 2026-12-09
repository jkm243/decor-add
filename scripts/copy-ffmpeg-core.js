const fs = require("node:fs");
const path = require("node:path");

const coreEntry = require.resolve("@ffmpeg/core");
const coreDirectory = path.dirname(coreEntry);
const targetDirectory = path.resolve(__dirname, "..", "public", "ffmpeg");

fs.mkdirSync(targetDirectory, { recursive: true });
for (const filename of ["ffmpeg-core.js", "ffmpeg-core.wasm"]) {
  fs.copyFileSync(path.join(coreDirectory, filename), path.join(targetDirectory, filename));
}

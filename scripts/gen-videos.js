// Genera src/videos.ts a partir de los .mp4 de assets/videos (nombre = id del ejercicio).
const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, '..', 'assets', 'videos');
const files = fs.readdirSync(dir).filter((f) => f.endsWith('.mp4')).sort();
const lines = files.map((f) => `  ${JSON.stringify(path.basename(f, '.mp4'))}: require('../assets/videos/${f}'),`);
fs.writeFileSync(
  path.join(__dirname, '..', 'src', 'videos.ts'),
  `// Archivo generado por scripts/gen-videos.js. No lo edites a mano.\nexport const VIDEOS: Record<string, number> = {\n${lines.join('\n')}\n};\n\nexport const videoFor = (id: string): number | undefined => VIDEOS[id];\n`,
);
console.log(`${files.length} video(s) registrados`);

import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const id = process.env.COMP || 'AmberSafe';
const frames = process.argv.slice(2).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/bbamber/index.ts'), publicDir: path.resolve('public')});
const comp = await selectComposition({serveUrl, id, browserExecutable: '/usr/bin/google-chrome'});
for (const fr of frames) {
  await renderStill({composition: comp, serveUrl, frame: fr, output: `out/am_${id}_${fr}.jpg`, imageFormat: 'jpeg', jpegQuality: 88, browserExecutable: '/usr/bin/google-chrome', scale: 1});
  console.log('ok', fr);
}

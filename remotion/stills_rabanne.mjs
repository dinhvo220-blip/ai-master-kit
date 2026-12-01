import {bundle} from '@remotion/bundler';
import {renderStill, selectComposition} from '@remotion/renderer';
import path from 'path';
const id = process.env.COMP || 'RbSafe';
const frames = process.argv.slice(2).map(Number);
const serveUrl = await bundle({entryPoint: path.resolve('src/rabanne/index.ts'), publicDir: path.resolve('public')});
const comp = await selectComposition({serveUrl, id, browserExecutable: '/usr/bin/google-chrome'});
for (const fr of frames) {
  await renderStill({composition: comp, serveUrl, frame: fr, output: `out/rb_${id}_${fr}.jpg`, imageFormat: 'jpeg', jpegQuality: 88, browserExecutable: '/usr/bin/google-chrome', scale: 1});
  console.log('ok', fr);
}

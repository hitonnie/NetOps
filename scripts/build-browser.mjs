import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';

const project = fileURLToPath(new URL('..', import.meta.url));
const destination = join(project, 'website', 'dist', 'play');
const result = await build({
  root: project,
  base: './',
  build: {
    write: false,
    modulePreload: false,
    cssCodeSplit: false,
    assetsInlineLimit: Infinity,
    rollupOptions: { output: { format: 'iife', inlineDynamicImports: true } },
  },
});

const files = Array.isArray(result) ? result.flatMap((bundle) => bundle.output) : result.output;
const [script, ...extraScripts] = files.filter((file) => file.type === 'chunk');
const [style, ...extraStyles] = files.filter((file) => file.type === 'asset' && file.fileName.endsWith('.css'));
if (!script?.isEntry || script.imports.length || script.dynamicImports.length || !style || extraScripts.length || extraStyles.length || files.length !== 3) {
  throw new Error('The browser version must bundle its scripts and styles without external assets.');
}

const html = await readFile(join(project, 'index.html'), 'utf8');
const icon = await readFile(join(project, 'public', 'favicon.svg'));
const iconHref = 'href="/favicon.svg"';
const headEnd = '</head>';
const sourceScript = '<script type="module" src="/src/main.tsx"></script>';
if (![iconHref, headEnd, sourceScript].every((tag) => html.includes(tag))) {
  throw new Error('The browser build could not find the game entry point in index.html.');
}

const standalone = html
  .replace(iconHref, `href="data:image/svg+xml;base64,${icon.toString('base64')}"`)
  .replace(headEnd, () => `<style>\n${style.source}\n</style>\n  ${headEnd}`)
  .replace(sourceScript, () => `<script>\n${script.code.replace(/<\/script/gi, '<\\/script')}\n</script>`);

await mkdir(destination, { recursive: true });
await writeFile(join(destination, 'index.html'), standalone);
console.log('Built the standalone browser game at website/dist/play/index.html');

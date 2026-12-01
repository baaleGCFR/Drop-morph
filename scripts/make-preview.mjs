/**
 * Turns the `--mode preview` build into a body-only page that can be hosted
 * inside a sandboxed preview frame (no <html>/<head> of its own).
 */
import fs from 'node:fs';
const file = 'dist-preview/index.html';
const html = fs.readFileSync(file, 'utf8');
const assets = [...html.matchAll(/<(script type="module"[^>]*><\/script>|link rel="stylesheet"[^>]*>)/g)].map((m) => `<${m[1]}`);
const theme = html.match(/<script>\s*\/\/ Apply the saved theme[\s\S]*?<\/script>/)[0];
const out = `<title>DropMorph</title>
<style>body{background:#fff;color:#0f172a}html.dark body{background:#020617;color:#f1f5f9}</style>
${theme}
${assets.join('\n')}
<div id="root"></div>
`;
fs.writeFileSync(file, out);
console.log('preview page written', assets.length, 'asset tags');

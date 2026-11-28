// src.html → index.html (Tailwind 사용 클래스만 추출 + JS/HTML 압축, 외부 요청 0개)
// 실행: node build.mjs
import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';

const src = fs.readFileSync('src.html', 'utf8');
const tmp = path.resolve('.build');
fs.mkdirSync(tmp, { recursive: true });

const styleM = src.match(/<style>([\s\S]*?)<\/style>/);
const scriptM = src.match(/<script>([\s\S]*?)<\/script>\s*<\/body>/);

fs.writeFileSync(`${tmp}/in.css`, '@tailwind base;@tailwind components;@tailwind utilities;\n' + styleM[1]);
fs.writeFileSync(`${tmp}/tw.config.js`, `module.exports={content:[${JSON.stringify(path.resolve('src.html'))}]}`);
execSync(`npx --yes tailwindcss@3 -c "${tmp}/tw.config.js" -i "${tmp}/in.css" -o "${tmp}/out.css" --minify`, { stdio: 'pipe' });

fs.writeFileSync(`${tmp}/in.js`, scriptM[1]);
execSync(`npx --yes terser "${tmp}/in.js" -c passes=2 -m -o "${tmp}/out.js"`, { stdio: 'pipe' });

const shell = src.split(styleM[0]).join('<style>@@CSS@@</style>').split(scriptM[0]).join('<script>@@JS@@</script></body>');
fs.writeFileSync(`${tmp}/in.html`, shell);
execSync(`npx --yes html-minifier-terser --collapse-whitespace --remove-comments --remove-attribute-quotes --remove-redundant-attributes -o "${tmp}/out.html" "${tmp}/in.html"`, { stdio: 'pipe' });

const out = fs.readFileSync(`${tmp}/out.html`, 'utf8')
  .split('@@CSS@@').join(fs.readFileSync(`${tmp}/out.css`, 'utf8').trim())
  .split('@@JS@@').join(fs.readFileSync(`${tmp}/out.js`, 'utf8').trim());
fs.writeFileSync('index.html', out);
console.log('index.html', out.length, 'chars');

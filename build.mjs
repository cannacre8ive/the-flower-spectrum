import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { buildPages, sitemap } from './pages.mjs';
await rm('dist', {recursive:true,force:true});
await mkdir('dist',{recursive:true});
await cp('src','dist/src',{recursive:true});
await cp('public','dist',{recursive:true});
// One real HTML file per address (/, /spectrum-id, /spectrum, ...), each with its own search listing.
const pages=buildPages(await readFile('index.html','utf8'));
for(const {file,html} of pages){await mkdir(path.dirname(path.join('dist',file)),{recursive:true});await writeFile(path.join('dist',file),html);}
await writeFile('dist/sitemap.xml',sitemap());
console.log(`Built static site in dist/ (${pages.length} pages)`);

import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {SITE,PAGES,COMPOSE,pathOf,routeOfPath} from '../src/routes.js';
import {buildPages,sitemap,structuredData} from '../pages.mjs';
const shell=await readFile(new URL('../index.html',import.meta.url),'utf8');
test('every page has a unique address, title and description of search-result length',()=>{
 for(const key of ['path','title','description'])assert.equal(new Set(PAGES.map(p=>p[key])).size,PAGES.length,key);
 for(const p of PAGES){assert.ok(p.title.length<=65,p.title);assert.ok(p.description.length>=90&&p.description.length<=200,p.key+' '+p.description.length);assert.equal(routeOfPath(p.path),p.key);assert.equal(routeOfPath(p.path+'/'),p.key);assert.equal(pathOf(p.key),p.path);}
 assert.equal(routeOfPath(COMPOSE.path),COMPOSE.route);assert.equal(routeOfPath('/nope'),null);
});
test('each built page carries its own listing and shows only its own panel',()=>{
 const built=buildPages(shell);assert.equal(built.length,PAGES.length+1);
 for(const page of PAGES){
  const {html}=built.find(b=>b.file===(page.path==='/'?'index.html':page.path.slice(1)+'/index.html'));
  assert.ok(html.includes(`<link rel="canonical" href="${SITE}${page.path}">`));
  assert.ok(html.includes('<title>'+page.title.replace(/&/g,'&amp;')+'</title>'));
  assert.equal((html.match(/<title>/g)||[]).length,1);assert.equal((html.match(/<h1/g)||[]).length,1);
  const visible=[...html.matchAll(/<div id="panel-([a-z]+)" class="workspace-panel"([^>]*)>/g)].filter(m=>!/ hidden/.test(m[2])).map(m=>m[1]);
  assert.deepEqual(visible,[page.key]);
  assert.ok(!html.includes('vercel.app'));assert.ok(!html.includes('href="#id"'));
  for(const other of PAGES.slice(1))assert.ok(html.includes(`href="${other.path}"`),page.key+' links to '+other.path);
 }
 const compose=built.find(b=>b.file==='spectrum/compose/index.html').html;
 assert.ok(compose.includes(`<link rel="canonical" href="${SITE}/spectrum">`));assert.ok(/id="playground"(?! hidden)/.test(compose));
});
test('the sitemap lists every page once and structured data is valid JSON',()=>{
 const xml=sitemap('2026-01-01');for(const p of PAGES)assert.equal(xml.split(`<loc>${SITE}${p.path}</loc>`).length,2);
 assert.ok(!xml.includes('compose'));
 const data=JSON.parse(structuredData());assert.equal(data['@graph'][0]['@type'],'WebSite');assert.equal(data['@graph'][1].offers.price,'0');
});

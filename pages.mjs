// Turns the one-page shell into a real HTML file per address, each with its own
// title, description, canonical link and visible panel, plus the sitemap.
import {SITE,SITE_NAME,PAGES,COMPOSE} from './src/routes.js';
const attr=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const swap=(html,pattern,value)=>{if(!pattern.test(html))throw Error('Page shell is missing '+pattern);return html.replace(pattern,value);};
export function structuredData(){
 return JSON.stringify({'@context':'https://schema.org','@graph':[
  {'@type':'WebSite','@id':SITE+'/#website',url:SITE+'/',name:SITE_NAME,description:PAGES[0].description},
  {'@type':'WebApplication','@id':SITE+'/spectrum-id#app',name:'Spectrum ID',url:SITE+'/spectrum-id',applicationCategory:'DesignApplication',operatingSystem:'Any',browserRequirements:'Requires JavaScript',offers:{'@type':'Offer',price:'0',priceCurrency:'USD'},description:PAGES[1].description,isPartOf:{'@id':SITE+'/#website'}},
  {'@type':'SiteNavigationElement',name:PAGES.slice(1).map(p=>p.label),url:PAGES.slice(1).map(p=>SITE+p.path)}
 ]}).replace(/</g,'\\u003c');
}
export function renderPage(shell,page,{compose=false}={}){
 const url=SITE+page.path;let html=shell;
 html=swap(html,/<title>[^<]*<\/title>/,`<title>${attr(page.title)}</title>`);
 html=swap(html,/<meta name="description" content="[^"]*">/,`<meta name="description" content="${attr(page.description)}">`);
 html=swap(html,/<meta property="og:title" content="[^"]*">/,`<meta property="og:title" content="${attr(page.title)}">`);
 html=swap(html,/<meta property="og:description" content="[^"]*">/,`<meta property="og:description" content="${attr(page.description)}">`);
 html=swap(html,/<meta property="og:url" content="[^"]*">/,`<meta property="og:url" content="${url}">`);
 html=swap(html,/<link rel="canonical" href="[^"]*">/,`<link rel="canonical" href="${url}">`+(page.key==='home'?`<script type="application/ld+json">${structuredData()}</script>`:''));
 html=swap(html,/<h1 class="visually-hidden">[^<]*<\/h1>/,`<h1 class="visually-hidden">${attr(page.heading)}</h1>`);
 // Show this page's panel without waiting for scripts, so the first paint and crawlers see the right content.
 html=html.replace(/<div id="panel-([a-z]+)" class="workspace-panel"([^>]*?)( hidden)?>/g,(m,key,rest)=>`<div id="panel-${key}" class="workspace-panel"${rest}${key===page.key?'':' hidden'}>`);
 html=html.replace(/(<button role="tab" id="workspace-tab-([a-z]+)"[^>]*?aria-selected=")(?:true|false)(")/g,(m,a,key,b)=>a+(key===page.key)+b);
 if(compose){html=swap(html,/<section class="profiles section-pad" id="profiles"/,'<section class="profiles section-pad" id="profiles" hidden');html=swap(html,/id="playground" hidden/,'id="playground"');}
 return html;
}
// [{file, html}] for every address, keyed by output file relative to the site root.
export function buildPages(shell){
 const out=PAGES.map(page=>({file:page.path==='/'?'index.html':page.path.slice(1)+'/index.html',html:renderPage(shell,page)}));
 out.push({file:COMPOSE.path.slice(1)+'/index.html',html:renderPage(shell,PAGES.find(p=>p.key==='spectrum'),{compose:true})});
 return out;
}
export function sitemap(date=new Date().toISOString().slice(0,10)){
 return `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${PAGES.map(p=>`<url><loc>${SITE}${p.path}</loc><lastmod>${date}</lastmod><priority>${p.key==='home'?'1.0':p.key==='id'?'0.9':'0.7'}</priority></url>`).join('')}</urlset>\n`;
}

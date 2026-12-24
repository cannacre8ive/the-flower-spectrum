import {PAGES,COMPOSE,pageOf,pathOf,routeOfPath} from './routes.js';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const routes=['id','strains','labels','spectrum','terpenes','studio','buyers'];
const aliases={profiles:'spectrum',playground:'spectrum/compose',wholesale:'buyers',try:'id','spectrum-id':'id'};
const aboutRoutes=['story','system','gallery'];
let active='',lastSpectrum='spectrum';
const reduce=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
// An empty address opens the landing page; unknown and design-note addresses keep opening the explorer.
function resolve(value){const raw=value.replace(/^#/,'');return aliases[raw]||(['spectrum/compose','home',...routes].includes(raw)?raw:raw?'spectrum':'home');}
function navigate(value,{historyMode='push',focus=false,animate=true}={}){
 const route=resolve(value),key=route.split('/')[0],compose=route==='spectrum/compose';
 const changed=active!==route;
 if(key==='spectrum')lastSpectrum=route;
 // Every page has a real address. Design-note anchors (#story and friends) stay on the address they were opened from.
 const url=pathOf(route)+(aboutRoutes.includes(location.hash.slice(1))&&historyMode!=='push'?location.hash:'');
 if(historyMode==='push'&&location.pathname+location.hash!==url)history.pushState(null,'',url);
 if(historyMode==='replace')history.replaceState(null,'',url);
 $$('.workspace-panel').forEach(p=>p.hidden=p.id!=='panel-'+key);
 $$('[data-route]').forEach((b,i)=>{const selected=b.dataset.route===key;b.setAttribute('aria-selected',String(selected));b.tabIndex=selected||(key==='home'&&i===0)?0:-1;});
 $('#profiles').hidden=compose;$('#playground').hidden=!compose;
 $$('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.mode==='compose')===compose)));
 active=route;
 if(changed){
  window.scrollTo({top:0,behavior:'instant'});
  const panel=$('#panel-'+key);
  if(animate&&!reduce())panel.animate([{opacity:0,transform:'translateY(7px)'},{opacity:1,transform:'translateY(0)'}],{duration:220,easing:'cubic-bezier(.2,.7,.3,1)'});
  if(focus){const h=panel.querySelector('section:not([hidden]) h2');h.tabIndex=-1;h.focus({preventScroll:true});}
 }
 const page=pageOf(key);document.title=page.title;
 $('meta[name=description]')?.setAttribute('content',page.description);$('link[rel=canonical]')?.setAttribute('href',new URL(page.path,$('link[rel=canonical]').href).href);
 document.dispatchEvent(new CustomEvent('fs-route',{detail:key}));
}
$$('[data-route]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.route==='spectrum'?lastSpectrum:b.dataset.route)));
$('.workspace-tabs').addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
 e.preventDefault();const tabs=$$('[data-route]'),i=tabs.indexOf(document.activeElement);
 const n=e.key==='Home'?0:e.key==='End'?tabs.length-1:(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length;
 tabs[n].focus({preventScroll:true});tabs[n].scrollIntoView({block:'nearest',inline:'nearest',behavior:reduce()?'instant':'smooth'});tabs[n].click();
});
$$('[data-mode]').forEach(b=>b.addEventListener('click',()=>navigate(b.dataset.mode==='compose'?'spectrum/compose':'spectrum')));
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href]');if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||a.target==='_blank'||a.hasAttribute('download'))return;
 const href=a.getAttribute('href');
 // Internal page links change the view in place; older #links keep working.
 if(href.startsWith('#')){const hash=href.slice(1);if([...routes,...Object.keys(aliases),'spectrum/compose','home'].includes(hash)){e.preventDefault();navigate(hash,{focus:true});}return;}
 if(a.origin!==location.origin)return;
 const route=routeOfPath(a.pathname);if(route){e.preventDefault();navigate(route,{focus:true});}
});
document.addEventListener('fs-navigate',e=>navigate(e.detail,{focus:true}));
const about=$('#about-dialog');
function openAbout(){if(!about.open)about.showModal();document.body.style.overflow='hidden';}
$$('[data-about]').forEach(b=>b.addEventListener('click',openAbout));
$('#about-close').addEventListener('click',()=>about.close());
about.addEventListener('close',()=>document.body.style.overflow='');
// The address decides the view. A #route from an older link wins and is rewritten to its real address;
// a design-note anchor on the home address opens the explorer behind the dialog, as it always has.
function current(){
 const hash=location.hash.slice(1),known=[...routes,...Object.keys(aliases),'spectrum/compose','home'].includes(hash);
 if(known)return {route:hash,legacy:true};
 const route=routeOfPath(location.pathname)||'home';
 return {route:route==='home'&&aboutRoutes.includes(hash)?'spectrum':route,legacy:false};
}
function fromURL(){const {route,legacy}=current();navigate(route,{historyMode:legacy?'replace':'none'});if(aboutRoutes.includes(location.hash.slice(1)))openAbout();}
window.addEventListener('popstate',fromURL);
window.addEventListener('hashchange',fromURL);
navigate(current().route,{historyMode:'replace',animate:false});
if(aboutRoutes.includes(location.hash.slice(1)))openAbout();

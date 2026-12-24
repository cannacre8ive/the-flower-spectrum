// Landing photography, the Strain kits page and the Printed labels page.
import {SHOWCASE,KIT_FIVE} from './strains.js';
import {FORMATS,PHOTO_FORMAT} from './social-designs.js';
import {blendName} from './engine.js';
import {fingerprint,strip,escapeXML as esc} from './visuals.js';
import {WRAPS,PLATES,wrapLabelSVG} from './print-labels.js';
const $=s=>document.querySelector(s);
const NAMES=Object.fromEntries([PHOTO_FORMAT,...FORMATS].map(f=>[f.id,f]));
const SHORT={photo:'Flower portrait',highlight:'Strain highlight',drop:'Drop story',fingerprint:'Fingerprint ID',spotlight:'Aroma spotlight'};
const posts=s=>`<div class="post-row">${KIT_FIVE.map(f=>{const [w,h]=NAMES[f].size,src=`/assets/strains/posts/${s.id}-${f}`;
 return `<figure class="post" style="--r:${w/h}"><a href="${src}.jpg" target="_blank" rel="noreferrer" aria-label="Open the ${esc(s.name)} ${SHORT[f].toLowerCase()} at full size"><img src="${src}-540.jpg" width="${w}" height="${h}" loading="lazy" alt="${esc(SHORT[f])} post for ${esc(s.name)}"></a><figcaption>${SHORT[f]}<span>${w} × ${h}</span></figcaption></figure>`;}).join('')}</div>`;

/* ---------- Landing ---------- */
const lead=SHOWCASE[0];
$('#landing-fingerprint').innerHTML=fingerprint(lead.c,{dark:true});
$('#landing-caption').innerHTML=`<strong>${lead.name}</strong><span>${blendName(lead.c)} · ${lead.code}</span>`;
$('#landing-strains').innerHTML=SHOWCASE.map(s=>`<a class="strain-card" href="/strains" data-strain="${s.id}"><img src="${s.thumb}" loading="lazy" alt="${esc(s.alt)}" style="object-position:${s.focus}"><span class="strain-card-print">${fingerprint(s.c,{dark:true})}</span><span class="strain-card-text"><strong>${s.name}</strong><small>${blendName(s.c)}</small></span>${strip(s.c)}</a>`).join('');
$('#landing-posts').innerHTML=posts(lead);

/* ---------- Strain kits ---------- */
$('#strain-kits').innerHTML=SHOWCASE.map(s=>`<article class="strain-kit" id="kit-${s.id}" aria-labelledby="kit-title-${s.id}"><div class="strain-top"><img class="strain-photo" src="${s.photo}" loading="lazy" alt="${esc(s.alt)}" style="object-position:${s.focus}"><div class="strain-id"><div class="strain-print">${fingerprint(s.c,{dark:true})}</div><h3 id="kit-title-${s.id}">${s.name}</h3><p class="strain-blend">${blendName(s.c)} <span>/ ${s.c.confidence}</span></p>${strip(s.c)}<p class="strain-aroma">${esc(s.aroma)}</p><dl>${s.panel.slice(0,3).map(p=>`<div><dt>${esc(p[0])}</dt><dd>${p[1].toFixed(2)}%</dd></div>`).join('')}<div><dt>Total terpenes</dt><dd>${s.total.toFixed(2)}%</dd></div></dl><p class="strain-source">Lab values from an Ideal Cannabis batch harvested ${s.harvest}. Spectrum ID ${s.code}.</p></div></div>${posts(s)}<figure class="strain-jars"><img src="/assets/labels/jars-${s.id}.jpg" width="2000" height="1500" loading="lazy" alt="Rendering of ${esc(s.name)} on a black QP jar with a dark foil label and a 1 oz jar with a cream label"><figcaption><strong>On the jar</strong>QP in soft-touch black with champagne foil. 1 oz on cotton cream. <a href="/labels">See the print detail <span aria-hidden="true">→</span></a></figcaption></figure></article>`).join('');
$('#strain-jump').innerHTML=SHOWCASE.map(s=>`<button data-strain="${s.id}">${s.name}</button>`).join('');
document.addEventListener('click',e=>{const b=e.target.closest('[data-strain]');if(!b)return;const go=()=>document.getElementById('kit-'+b.dataset.strain)?.scrollIntoView({block:'start',behavior:'instant'});b.tagName==='A'?setTimeout(go,30):go();});

/* ---------- Printed labels: the plates ---------- */
let kind='qp',plate='art',strain=SHOWCASE[0];
const NOTES={art:'Full-color ink, with your flower photo wrapping into the front panel. The right panel leaves room for your state’s required content.',foil:'Stamped metal on the hairlines. On the black stock the strain name is foil too.',gloss:'A thick, raised clear varnish over the fingerprint and the spectrum strip, with a flood of gloss on the photo. Everything else stays matte, so the shine lands where you want eyes to go.',emboss:'White stands tallest. Each wedge rises with its reading, so the loudest note is the one your thumb finds first. The strip stands up as one smooth bar.'};
function renderPlates(){
 $('#plate-stage').innerHTML=wrapLabelSVG(kind,strain,{plate,photo:strain.photo});
 $('#plate-kind').innerHTML=Object.values(WRAPS).map(w=>`<button data-wrap="${w.id}" aria-pressed="${w.id===kind}">${w.title}</button>`).join('');
 $('#plate-tabs').innerHTML=PLATES.map(([id,label])=>`<button data-plate="${id}" aria-pressed="${id===plate}">${label}</button>`).join('');
 const w=WRAPS[kind];$('#plate-note').innerHTML=`<strong>${w.inches.join(' × ')} in wrap · ${w.stockName}</strong> ${NOTES[plate]}`;
}
$('#plate-strain').innerHTML=SHOWCASE.map(s=>`<option value="${s.id}">${s.name}</option>`).join('');
$('#plate-strain').addEventListener('change',e=>{strain=SHOWCASE.find(s=>s.id===e.target.value);renderPlates();});
$('#panel-labels').addEventListener('click',e=>{const w=e.target.closest('[data-wrap]'),p=e.target.closest('[data-plate]');if(!w&&!p)return;if(w)kind=w.dataset.wrap;if(p)plate=p.dataset.plate;renderPlates();document.querySelector(w?`[data-wrap="${kind}"]`:`[data-plate="${plate}"]`).focus({preventScroll:true});});
renderPlates();

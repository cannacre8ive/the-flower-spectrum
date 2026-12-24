// The premium wrap label, drawn once and separated into the plates a finisher needs.
// art: ink. foil: metallic hairlines and name. gloss: raised spot UV. emboss: sculpted height, white is highest.
import {PROFILES,bandSegments,blendName} from './engine.js';
import {wedge,escapeXML as esc} from './visuals.js';
import {spectrumCode} from './labels.js';
export const WRAPS={
 qp:{id:'qp',title:'QP jar',inches:[10.5,4.5],net:'NET WT 4 OZ (113 G)',stock:'dark',stockName:'Soft-touch black'},
 oz:{id:'oz',title:'1 oz jar',inches:[7,3],net:'NET WT 1 OZ (28 G)',stock:'light',stockName:'Cotton cream'}
};
export const PLATES=[['art','Ink'],['foil','Champagne foil'],['gloss','Raised spot gloss'],['emboss','Sculpted emboss']];
const serif='Newsreader,Georgia,serif',sans='DM Sans,Arial,sans-serif';
export const WRAP_W=3150,WRAP_H=1350;
export function wrapLabelSVG(kind,flower,{plate='art',photo='',farm='Ideal Cannabis',stock}={}){
 const L=WRAPS[kind]||WRAPS.qp,c=flower.c,dark=(stock||L.stock)==='dark',art=plate==='art',foil=plate==='foil',gloss=plate==='gloss',emb=plate==='emboss';
 const bg=dark?'#121311':'#f1ebdd',ink=dark?'#efe9da':'#1b1d18',soft=dark?'#a9ab9b':'#5b5e50',rule=dark?'#3a3d34':'#cbc3b0',white='#fff';
 const grey=v=>{const n=Math.round(255*v).toString(16).padStart(2,'0');return '#'+n+n+n;};
 const T=(x,y,v,size,fill,font=sans,extra='')=>`<text x="${x}" y="${y}" fill="${fill}" font-family="${font}" font-size="${size}" ${extra}>${esc(v)}</text>`;
 const mid='text-anchor="middle"',end='text-anchor="end"';
 // 7 x 3 in shares the 10.5 x 4.5 in proportions exactly, so one drawing serves both jars.
 const PH=780,CX=1575,DX=2330,pct=Object.fromEntries(c.ranked.map(p=>[p.key,p.pct])),max=c.ranked[0].pct||1;
 let a=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${WRAP_W} ${WRAP_H}" width="${WRAP_W}" height="${WRAP_H}" role="img" aria-label="${esc(L.title+' label for '+flower.name)}"><title>${esc(L.title+' label — '+flower.name)}</title><rect width="${WRAP_W}" height="${WRAP_H}" fill="${art?bg:'#000'}"/>`;
 // Left: the grower's photograph, full bleed, under a flood of gloss.
 if(art&&photo)a+=`<image href="${esc(photo)}" x="0" y="0" width="${PH}" height="${WRAP_H}" preserveAspectRatio="${flower.align||'xMidYMid'} slice"/>`;
 if(gloss)a+=`<rect width="${PH}" height="${WRAP_H}" fill="#fff"/>`;
 if(emb)a+=`<rect width="${PH}" height="${WRAP_H}" fill="${grey(.12)}"/>`;
 // Front: fingerprint. Sector height follows the reading, so the loudest note stands tallest under a thumb.
 const F=CX,Y=505,S=1.92;
 a+=`<g transform="translate(${F-250*S} ${Y-250*S}) scale(${S})">`;
 PROFILES.forEach((p,i)=>{const s0=-Math.PI/2+i*Math.PI/5+.025,e0=s0+Math.PI/5-.05,v=pct[p.key]||0,r=54+142*v/max;
  if(art)a+=`<path d="${wedge(54,196,s0,e0)}" fill="${p.color}" opacity="${dark?.1:.13}"/>`;
  if(v>0&&(art||gloss||emb))a+=`<path d="${wedge(54,r,s0,e0)}" fill="${art?p.color:gloss?white:grey(.45+.55*v/max)}"/>`;});
 if(art||foil||emb)a+=`<circle cx="250" cy="250" r="206" fill="none" stroke="${art?rule:emb?grey(.4):white}" stroke-width="2.4"/><circle cx="250" cy="250" r="43" fill="none" stroke="${art?rule:emb?grey(.4):white}" stroke-width="2.4"/>`;
 if(art)a+=[101,148].map(r=>`<circle cx="250" cy="250" r="${r}" fill="none" stroke="${dark?'#7c826c':'#7a7f68'}" stroke-width=".8" stroke-dasharray="2 5" opacity=".6"/>`).join('');
 a+=`<circle cx="250" cy="250" r="9" fill="${art?c.ranked[0].color:emb?grey(.7):foil?'#000':white}"/></g>`;
 // Name: foil and emboss register on the same letterforms.
 const size=Math.min(172,Math.floor(1130/(flower.name.length*.455)));
 a+=T(F,1072,flower.name,size,art?ink:foil?(dark?white:'#000'):gloss?(dark?'#000':white):grey(.55),serif,mid+' font-weight="500" letter-spacing="-2"');
 if(art)a+=T(F,1132,blendName(c)+'  ·  '+c.confidence,34,soft,sans,mid);
 // Spectrum strip: the loudest two or three profiles in ink, then one raised bar of spot gloss over all of it.
 let x=F-600;if(art)bandSegments(c).forEach(s=>{const w=1200*s.frac;a+=`<rect x="${x.toFixed(2)}" y="1172" width="${w.toFixed(2)}" height="52" fill="${s.color}"/>`;x+=w;});
 if(gloss||emb)a+=`<rect x="${x}" y="1172" width="1200" height="52" fill="${gloss?white:grey(.75)}"/>`;
 if(art)a+=T(F-600,1282,spectrumCode(c),30,soft,sans,'letter-spacing="2"')+T(F+600,1282,L.net,30,ink,sans,end+' letter-spacing="1"');
 // Right: the panel, in the lab's own numbers.
 if(art||foil)a+=`<rect x="${DX-62}" y="96" width="3" height="1158" fill="${art?rule:white}"/><rect x="${PH+56}" y="96" width="3" height="1158" fill="${art?rule:white}"/>`;
 if(art){
  a+=T(DX,140,farm,46,ink,serif)+T(DX,226,'Terpene panel',28,soft)+T(3056,226,'% by mass',28,soft,sans,end);
  flower.panel.slice(0,8).forEach((p,i)=>{const y=290+i*58,m=flower.panel[0][1];a+=T(DX,y,p[0],34,ink)+T(3056,y,p[1].toFixed(2),34,ink,sans,end)+`<rect x="2680" y="${y-20}" width="${230*p[1]/m}" height="16" fill="${soft}" opacity=".75"/>`;});
  a+=`<rect x="${DX}" y="744" width="726" height="2" fill="${rule}"/>`+T(DX,802,'Total terpenes',34,ink)+T(3056,802,(flower.total||flower.totalTerp).toFixed(2),34,ink,sans,end);
  a+=`<rect x="${DX}" y="866" width="726" height="388" rx="6" fill="none" stroke="${soft}" stroke-width="2.5" stroke-dasharray="14 12" opacity=".8"/>`+T(DX+363,1052,'State compliance panel',32,soft,sans,mid)+T(DX+363,1096,'Reserved for your required content',26,soft,sans,mid);
 }
 return a+'</svg>';
}

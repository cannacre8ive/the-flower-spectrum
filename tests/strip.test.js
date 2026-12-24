import test from 'node:test';
import assert from 'node:assert/strict';
import {bandSegments} from '../src/engine.js';
import {SHOWCASE,KIT_FIVE,kitArt} from '../src/strains.js';
import {WRAPS,wrapLabelSVG} from '../src/print-labels.js';
import {LABELS,labelSVG} from '../src/labels.js';
import {strip,exportArtwork} from '../src/visuals.js';
const bars=(svg,y,h)=>[...svg.matchAll(new RegExp(`<rect x="[^"]+" y="${y}" width="([^"]+)" height="${h}" fill="([^"]+)"`,'g'))].map(m=>[+m[1],m[2]]);
test('every showcase strip shows the loudest two or three profiles, loudest first',()=>{
 for(const s of SHOWCASE){const segs=bandSegments(s.c);
  assert.ok(segs.length===2||segs.length===3,s.name);assert.deepEqual(segs.map(p=>p.key),s.c.ranked.slice(0,segs.length).map(p=>p.key));
  assert.ok(segs.every((p,i)=>!i||p.frac<=segs[i-1].frac));}
});
test('printed wraps carry the strip in ink and raise strip and fingerprint in gloss and emboss',()=>{
 for(const s of SHOWCASE)for(const k of Object.keys(WRAPS)){const segs=bandSegments(s.c),plate=p=>wrapLabelSVG(k,s,{plate:p});
  const ink=bars(plate('art'),1172,52);assert.deepEqual(ink.map(b=>b[1]),segs.map(p=>p.color));assert.ok(Math.abs(ink.reduce((a,b)=>a+b[0],0)-1200)<.1);
  assert.deepEqual(bars(plate('gloss'),1172,52),[[1200,'#fff']]);
  const raised=bars(plate('emboss'),1172,52);assert.equal(raised.length,1);assert.notEqual(raised[0][1],'#000000');
  for(const p of ['gloss','emboss'])assert.equal((plate(p).match(/<path /g)||[]).length,s.c.ranked.filter(r=>r.pct>0).length,'one raised wedge per profile');}
});
test('jar labels, seals, shelf strips and every kit post carry each color of the strip',()=>{
 for(const s of SHOWCASE){const segs=bandSegments(s.c),has=(svg,what)=>segs.forEach(p=>assert.ok((svg.match(new RegExp(`<rect [^>]*fill="${p.color}"`,'g'))||[]).length>=1,`${s.name} ${what} ${p.short}`));
  for(const l of LABELS)has(labelSVG(l.id,s),l.id);
  // The wordmark also uses all ten colors in 8-unit bars, so leave it out of the count.
  for(const f of KIT_FIVE)has(kitArt(s,f).replace(/<rect x="\d+" y="0" width="8" height="28"[^>]*>/g,''),f);}
});
test('a fine line separates neighboring strip colors on every label, post and export',()=>{
 for(const s of SHOWCASE){const cuts=bandSegments(s.c).length-1,count=svg=>(svg.match(/class="strip-divider"/g)||[]).length;
  for(const l of LABELS)assert.equal(count(labelSVG(l.id,s)),cuts,l.id);
  for(const f of KIT_FIVE)assert.equal(count(kitArt(s,f)),cuts,f);
  for(const k of Object.keys(WRAPS)){assert.equal(count(wrapLabelSVG(k,s,{plate:'art'})),cuts,k);for(const p of ['foil','gloss','emboss'])assert.equal(count(wrapLabelSVG(k,s,{plate:p})),0,p);}
  assert.equal((strip(s.c).match(/<span/g)||[]).length,cuts+1);assert.equal(count(exportArtwork(s.c,{view:'strip'})),cuts);}
});

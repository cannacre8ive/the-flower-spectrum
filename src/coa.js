// Lab-report ingestion, ported from the Flower Spectrum COA classifier (importer v1.1).
// Analyte names are matched through an explicit alias table. Nothing is fuzzy-guessed:
// a name that is not recognised is surfaced for review, never silently assigned.
import {TERPENES as LIBRARY} from './education-data.js';

export const LABELS=Object.fromEntries(LIBRARY.map(t=>[t.key,t.label]));
export function canon(s){
 return (s||'').toString().toLowerCase()
  .replace(/α/g,'alpha').replace(/β/g,'beta').replace(/γ/g,'gamma')
  .replace(/δ/g,'delta').replace(/Δ/g,'delta').replace(/ρ/g,'rho')
  .replace(/[^a-z0-9]/g,'');
}
const ALIASES=[
 ['myrcene',['myrcene','β-myrcene','beta-myrcene']],
 ['limonene',['limonene','d-limonene','δ-limonene','dl-limonene','(d)-limonene','r-limonene','(r)-(+)-limonene']],
 ['caryophyllene',['caryophyllene','β-caryophyllene','beta-caryophyllene','trans-caryophyllene','(e)-caryophyllene','trans-β-caryophyllene','b-caryophyllene','beta caryophyllene']],
 ['linalool',['linalool','linalol','β-linalool']],
 ['pinene_a',['α-pinene','alpha-pinene','a-pinene','(+)-α-pinene','(1r)-(+)-α-pinene','alpha pinene']],
 ['pinene_b',['β-pinene','beta-pinene','b-pinene','(-)-β-pinene','beta pinene']],
 ['terpinolene',['terpinolene']],
 ['humulene',['α-humulene','alpha-humulene','humulene','α-caryophyllene','alpha-caryophyllene','alpha humulene']],
 ['ocimene',['β-ocimene','beta-ocimene','ocimene','(e)-ocimene','(z)-ocimene','cis-ocimene','trans-ocimene','ocimene 1','ocimene 2','ocimene-1','ocimene-2','(e)-β-ocimene','beta-ocimene 1','beta-ocimene 2','cis-β-ocimene','trans-β-ocimene']],
 ['bisabolol',['α-bisabolol','alpha-bisabolol','bisabolol','(-)-α-bisabolol','levomenol','alpha bisabolol']],
 ['valencene',['valencene','(+)-valencene']],
 ['nerolidol',['trans-nerolidol','nerolidol','cis-nerolidol','(e)-nerolidol','(z)-nerolidol','nerolidol 1','nerolidol 2','nerolidol-1','nerolidol-2','trans-β-nerolidol']],
 ['guaiol',['guaiol']],
 ['terpineol',['α-terpineol','alpha-terpineol','terpineol','alpha terpineol']],
 ['caryophyllene_oxide',['caryophyllene oxide','caryophyllene-oxide','β-caryophyllene oxide','caryophylleneoxide']],
 ['farnesene_b',['β-farnesene','beta-farnesene','(e)-β-farnesene','trans-β-farnesene','cis-β-farnesene']],
 ['farnesene_a',['α-farnesene','alpha-farnesene','farnesene','(e,e)-α-farnesene']],
 ['camphene',['camphene']],
 ['carene',['δ-3-carene','delta-3-carene','3-carene','carene','δ-carene','d-3-carene','(+)-3-carene','delta3carene']],
 ['geraniol',['geraniol']],
 ['fenchol',['fenchol','fenchyl alcohol','endo-fenchyl alcohol','(-)-fenchol','endo-fenchol','(+)-fenchol','fenchyl-alcohol']],
 ['borneol',['borneol','(-)-borneol','(+)-borneol','l-borneol']],
 ['sabinene',['sabinene']],
 ['pcymene',['p-cymene','para-cymene','cymene','ρ-cymene','4-cymene','p cymene','p-isopropyltoluene']],
 ['eucalyptol',['eucalyptol','1,8-cineole','cineole','1,8-cineol','eucalyptol (1,8-cineole)','1 8-cineole']],
 ['citronellol',['citronellol','β-citronellol']],
 ['nerol',['nerol']],
 ['isopulegol',['isopulegol']],
 ['pulegone',['pulegone','(r)-(+)-pulegone']],
 ['menthol',['menthol','l-menthol','(-)-menthol','hexahydro thymol']],
 ['cedrene',['α-cedrene','alpha-cedrene','cedrene']],
 ['bergamotene',['α-bergamotene','alpha-bergamotene','bergamotene','trans-α-bergamotene','(e)-α-bergamotene']],
 ['gterpinene',['γ-terpinene','gamma-terpinene','g-terpinene','gamma terpinene']],
 ['sabinene_hydrate',['sabinene hydrate','cis-sabinene hydrate','trans-sabinene hydrate','sabinene-hydrate']],
 ['phytol',['phytol','trans-phytol','cis-phytol']],
 ['phellandrene',['α-phellandrene','alpha-phellandrene','phellandrene']],
 ['aterpinene',['α-terpinene','alpha-terpinene','alpha terpinene']],
 ['geranyl_acetate',['geranyl acetate','geranyl-acetate','geranylacetate']],
];
export const LOOKUP={};
ALIASES.forEach(([key,list])=>list.forEach(a=>{LOOKUP[canon(a)]=key;}));
LIBRARY.forEach(t=>{LOOKUP[canon(t.label)]=t.key;LOOKUP[canon(t.key)]=t.key;});
// Some PDFs embed a font whose Greek letters copy out as other symbols ("ž -Pinene"). The report itself says
// which is which: humulene is only ever α, myrcene only β, carene only δ. A symbol is translated only when those
// rows agree. Otherwise it becomes � and the row is listed for review, because α- and β-pinene are different results.
const HYPHEN='[-‐‑–]',SYMBOL='[\\p{L}\\p{Co}\\p{So}]';
const ANCHORS={humulene:'α',bisabolol:'α',myrcene:'β',caryophyllene:'β',carene:'δ',limonene:'δ'};
const GREEK_NAME=new RegExp(`(${SYMBOL})\\s*${HYPHEN}\\s*(?:3\\s*${HYPHEN}\\s*)?(humulene|bisabolol|myrcene|caryophyllene|carene|limonene|pinene|farnesene|terpinene|terpineol|phellandrene|ocimene|cedrene|bergamotene)`,'giu');
const plainLetter=ch=>/[\p{ASCII}\p{Script=Greek}]/u.test(ch);
function greekKey(text){
 const seen=new Map();
 for(const [,ch,stem] of String(text||'').matchAll(GREEK_NAME)){if(plainLetter(ch)||ch==='\uFFFD')continue;if(!seen.has(ch))seen.set(ch,new Set());seen.get(ch).add(stem.toLowerCase());}
 const key=new Map();
 for(const [ch,stems] of seen){const says=new Set([...stems].map(x=>ANCHORS[x]).filter(Boolean));key.set(ch,says.size===1?[...says][0]:'\uFFFD');}
 // γ has no row of its own to prove it. With α, β and δ settled, the one symbol left on a terpinene or terpineol is γ.
 const open=[...key].filter(([,g])=>g==='\uFFFD').map(([ch])=>ch),known=[...key.values()].filter(g=>g!=='\uFFFD').sort().join('');
 if(known==='αβδ'&&open.length===1){const stems=seen.get(open[0]);if([...stems].every(x=>x==='terpinene'||x==='terpineol'))key.set(open[0],'γ');}
 return key;
}
function applyGreek(text,key){
 return key.size?String(text).replace(new RegExp(`(^|[^\\p{L}])(${[...key.keys()].join('|')})(?=\\s*(?:${HYPHEN}|$))`,'gmu'),(m,before,ch)=>before+key.get(ch)):text;
}
const UNREAD=new RegExp(`\uFFFD\\s*${HYPHEN}`,'u');
const unreadIsomer=raw=>UNREAD.test(raw)&&!Object.keys(ANCHORS).some(stem=>canon(raw).endsWith(stem));
// How far the lab's own total is above everything read from the report. Rounding is ignored.
export function missingFromTotal({matched=[],unmapped=[],reportedTotal=null}){
 if(!(reportedTotal>0))return 0;
 const read=[...matched,...unmapped].reduce((a,m)=>a+m.value,0),gap=reportedTotal-read;
 return gap>Math.max(.05,reportedTotal*.03)?+gap.toFixed(2):0;
}
const AMBIGUOUS={
 [canon('terpinene')]:'ambiguous: α-terpinene or γ-terpinene',
 [canon('pinene')]:'ambiguous: α-pinene or β-pinene',
 [canon('nerolidol total')]:'isomer total: individual nerolidol peaks are counted instead',
};
function cannabinoidKind(cn){
 if(/^totalthc$/.test(cn))return 'total_thc';
 if(/^(delta9thc|d9thc|thc)$/.test(cn))return 'thc';
 if(/^thca$/.test(cn))return 'thca';
 if(/^cbda$/.test(cn))return 'cbda';
 if(/^(cbd|totalcbd)$/.test(cn))return 'cbd';
 if(/^(totalcannabinoids|cannabinoidtotal)$/.test(cn))return 'total_cannabinoids';
 if(/(thcv|cbga?$|cbn$|cbc$|cbdv|delta8thc|d8thc|cannabinoids)/.test(cn))return 'other_cannabinoid';
 return null;
}
// Labs print terpenes in percent, mg/g or parts per million (also written mg/kg or µg/g).
// Everything is converted to percent by mass: 1% = 10 mg/g = 10,000 ppm.
const PPM=/\bppm\b|mg\s*\/\s*kg|(?:[uµμ]g|mcg)\s*\/\s*g/i,MGG=/mg\s*\/\s*g/i,PERCENT=/%|percent|\bwt\b/i;
export const unitOf=text=>PPM.test(text||'')?'ppm':MGG.test(text||'')?'mg/g':PERCENT.test(text||'')?'%':'';
const DIVISOR={'%':1,'mg/g':10,ppm:10000};
export const toPercent=(value,unit)=>value==null?value:+(value/(DIVISOR[unit]||1)).toFixed(4);
// Terpenes in flower add up to a few percent. A sum above this means the unit was misread, not a loud flower.
export const MAX_FLOWER_TERPENES=10;
const tokenizeRow=line=>/\t|\s{2,}/.test(line)||!line.includes(',')?line.split(/\t+|\s{2,}/).map(x=>x.trim()).filter(x=>x!==''):csvCells(line);
// Plain CSV cells. "1,8-Cineole" is one name, not two cells.
function csvCells(line){
 const cells=[...line.replace(/\b1,8-/g,'1\u0000 8-').matchAll(/"([^"]*)"|([^,]+)/g)].map(m=>(m[1]??m[2]).replace('\u0000 ',',').trim());
 return cells.filter(x=>x!=='');
}
const NAME_HDR=/^(analyte|compound|terpene|terpenes?|cannabinoid|name|constituent)s?$/i,VAL_HDR=/(result|conc|concentration|amount|%|percent|wt|mg\s*\/\s*k?g|ppm|(?:[uµμ]g|mcg)\s*\/\s*g)/i;
const LIMIT_COL=/\b(lod|loq|lloq|mdl|rl|limit|limits)\b/i;
const NOT_DETECTED=/(nd|n\/d|<\s*loq|<\s*lod|<\s*loc|blq|bdl|not\s*detected|none\s*detected)/i;
function detectHeader(line){
 const t=tokenizeRow(line);if(t.length<2)return null;
 if(!t.some(x=>NAME_HDR.test(x)||/(result|conc|concentration|amount)/i.test(x)))return null;
 let nameIdx=t.findIndex(x=>NAME_HDR.test(x));if(nameIdx<0)nameIdx=0;
 // A detection-limit column is never the result, whatever unit it carries.
 const cols=t.map((label,i)=>({i,label,unit:unitOf(label)})).filter(c=>c.i!==nameIdx&&!LIMIT_COL.test(c.label));
 const pick=cols.find(c=>c.unit==='%')||cols.find(c=>c.unit)||cols.find(c=>/result|conc|amount/i.test(c.label));
 if(!pick)return null;
 const valIdx=pick.i,unit=pick.unit||'%';
 if(!t.some(x=>VAL_HDR.test(x)))return null;
 return {nameIdx,valIdx,unit};
}
export function numFrom(cell){
 if(cell==null)return null;
 // "<0.02" and "<LOQ (0.02)" are limits the sample stayed under, not results.
 if(/^\s*</.test(cell)||/^\s*(nd|n\/d|blq|bdl)\b/i.test(cell))return 0;
 if(NOT_DETECTED.test(cell)&&!/[0-9]/.test(cell.replace(/loq|lod|loc/ig,'')))return 0;
 const m=String(cell).replace(/(\d),(?=\d{3}(?!\d))/g,'$1').match(/-?[0-9]*\.?[0-9]+/);return m?parseFloat(m[0]):null;
}
function splitNameValue(line){
 const s=line.replace(/^[\s•‣▪\-|]+/,'').trim();if(!s)return null;
 const ok=(name,value,guess,unit)=>{name=name.replace(/[\s,:;\-]+$/,'').replace(/^[\s,:;\-]+/,'').trim();if(!name||!/[a-zA-Z]/.test(name)||value===null||isNaN(value))return null;return {name,value,guess:!!guess,unit:unit||'%'};};
 const under=s.match(/^(.*?[a-zA-Z].*?)\s*[:,;]?\s*<\s*[0-9]*\.?[0-9]+/);if(under)return ok(under[1],0,false);
 let m=s.match(/^(.*?[a-zA-Z].*?)\s*[:,;]?\s*([0-9]*\.?[0-9]+)\s*%/);if(m)return ok(m[1],parseFloat(m[2]),false);
 m=s.match(/^(.*?[a-zA-Z].*?)\s*[:,;]?\s+([0-9][0-9,]*\.?[0-9]*)\s*(ppm\b|mg\s*\/\s*kg|(?:[uµμ]g|mcg)\s*\/\s*g)/i);if(m)return ok(m[1],toPercent(numFrom(m[2]),'ppm'),false,'ppm');
 m=s.match(/^(.*?[a-zA-Z].*?)\s*[:,;]?\s*([0-9]*\.?[0-9]+)\s*mg\s*\/\s*g/i);if(m)return ok(m[1],toPercent(parseFloat(m[2]),'mg/g'),false,'mg/g');
 if(/[a-zA-Z]/.test(s)&&NOT_DETECTED.test(s)){
  const stripped=s.replace(new RegExp(NOT_DETECTED.source,'ig'),'');
  if(!/[0-9]/.test(stripped))return ok(s.replace(new RegExp('[\\s,:;\\-]*'+NOT_DETECTED.source+'.*$','i'),''),0,false);
 }
 const nums=[...s.matchAll(/[0-9]*\.?[0-9]+/g)];if(!nums.length)return null;
 let tail=nums.length-1;
 for(let i=0;i<nums.length;i++){if(/^[0-9]*\.?[0-9]+([\s,;%]|mg\s*\/\s*g|[0-9.])*$/i.test(s.slice(nums[i].index))){tail=i;break;}}
 const values=nums.slice(tail).map(x=>parseFloat(x[0]));
 return ok(s.slice(0,nums[tail].index),values[values.length-1],values.length>1);
}
export function parseCOA(text){
 const values={},matched=[],unmapped=[],meta={lot:'',sample:'',harvest:'',grower:'',product:''};
 let thc=null,thca=null,totalThc=null,cbd=null,cbda=null,totalCannabinoids=null,reportedTotal=null,header=null;
 const add=(rawName,value,unit,guess)=>{
  if(value===null||isNaN(value))return;
  if(/^total\s*terp/i.test(rawName)){reportedTotal=value;return;}
  const cn=canon(rawName);if(!cn)return;
  const kind=cannabinoidKind(cn);
  if(kind){if(kind==='total_thc')totalThc=value;else if(kind==='thc')thc=value;else if(kind==='thca')thca=value;else if(kind==='cbda')cbda=value;else if(kind==='cbd')cbd=value;else if(kind==='total_cannabinoids')totalCannabinoids=value;return;}
  if(unreadIsomer(rawName)){unmapped.push({raw:rawName,value,reason:'the Greek letter did not come through, so the isomer is unknown'});return;}
  if(AMBIGUOUS[cn]){unmapped.push({raw:rawName,value,reason:AMBIGUOUS[cn]});return;}
  const key=LOOKUP[cn];
  if(!key){unmapped.push({raw:rawName,value,reason:'not a tracked terpene'});return;}
  if(value>0){const summed=values[key]!=null;values[key]=+((values[key]||0)+value).toFixed(4);matched.push({raw:rawName,key,label:LABELS[key],value,unit:unit||'%',summed,guess:!!guess});}
 };
 for(const raw of applyGreek(text||'',greekKey(text)).split(/\r?\n/)){
  const line=raw.trim();if(!line||/^#/.test(line))continue;
  const admin=line.match(/^(sample(?:\s*id)?|lot|batch|harvest(?:\s*date)?|producer|cultivator|grower|farm|product|strain)\s*[:#\-]\s*(.+)$/i);
  if(admin){const k=admin[1].toLowerCase(),v=admin[2].trim();
   if(/^sample/.test(k))meta.sample=v;else if(/^(lot|batch)/.test(k))meta.lot=v;else if(/^harvest/.test(k))meta.harvest=v;else if(/^(producer|cultivator|grower|farm)/.test(k))meta.grower=v;else meta.product=v;continue;}
  if(/^(sample|product|lot|batch|report|certificate|license|harvest|tested|received|issued|method|instrument|page|address)\s*[:#\-]/i.test(line))continue;
  const h=detectHeader(line);if(h){header=h;continue;}
  if(header){
   const t=tokenizeRow(line);
   if(t.length>=2&&t.length>=header.valIdx+1&&/[a-zA-Z]/.test(t[header.nameIdx]||'')){
    let value=numFrom(t[header.valIdx]);
    if(value===null)for(let i=header.nameIdx+1;i<t.length;i++){const n=numFrom(t[i]);if(n!==null){value=n;break;}}
    if(value!==null){add(t[header.nameIdx],toPercent(value,header.unit),header.unit,false);continue;}
   }
  }
  const pair=splitNameValue(line);if(pair)add(pair.name,pair.value,pair.unit,pair.guess);
 }
 let thcOut=null;
 if(totalThc!=null)thcOut=totalThc;else if(thc!=null||thca!=null)thcOut=+(((thc||0)+0.877*(thca||0)).toFixed(2));
 const cbdOut=(cbd!=null||cbda!=null)?+(((cbd||0)+0.877*(cbda||0)).toFixed(2)):null;
 const sum=+Object.values(values).reduce((a,v)=>a+v,0).toFixed(4),units=[...new Set(matched.map(m=>m.unit))];
 return {values,matched,unmapped,sum,units,implausible:sum>MAX_FLOWER_TERPENES,thc:thcOut,cbd:cbdOut,totalCannabinoids,meta,reportedTotal};
}

// PDF text items carry x/y positions. Rows are rebuilt by position so two-column tables survive.
export function pdfItemsToLines(items){
 const rows=[];
 (items||[]).forEach(item=>{
  const str=String(item.str||'').trim();if(!str)return;
  const x=Number(item.transform&&item.transform[4])||0,y=Number(item.transform&&item.transform[5])||0;
  let row=rows.find(r=>Math.abs(r.y-y)<=2.5);if(!row){row={y,items:[]};rows.push(row);}
  row.items.push({str,x,width:Number(item.width)||0});
 });
 return rows.sort((a,b)=>b.y-a.y).map(row=>{
  let line='',cursor=null;
  row.items.sort((a,b)=>a.x-b.x).forEach(cell=>{
   if(cursor!=null){const gap=cell.x-cursor,avg=Math.max(2,cell.width/Math.max(cell.str.length,1));line+=gap>Math.max(9,avg*2.2)?'\t':' ';}
   line+=cell.str;cursor=cell.x+cell.width;
  });
  return line.trim();
 }).filter(Boolean).join('\n');
}
function columnLines(items,width,side){
 const mid=width/2;
 return pdfItemsToLines((items||[]).filter(item=>{const x=Number(item.transform&&item.transform[4])||0;return side==='left'?x<mid:x>=mid;}));
}
function cellsOf(line){return line.split(/\t+/).map(x=>x.trim()).filter(Boolean);}
const UNIT_ONLY=/^\(?(%|mg\s*\/\s*k?g|ppm|(?:[uµμ]g|mcg)\s*\/\s*g|wt\s*%|% ?w\/w)\)?$/i;
// Reads a table header (and a units-only row beneath it, where a lab prints one) to find the
// result column and its unit, so a detection limit is never taken for a measurement.
function pdfHeader(cells,next){
 if(cells.length<2||!NAME_HDR.test(cells[0]))return null;
 const units=next&&next.length&&next.every(c=>UNIT_ONLY.test(c))?next:null;
 // A two-column table repeats its header across the row; only the first block describes the columns.
 const repeat=cells.findIndex((c,i)=>i>0&&NAME_HDR.test(c)),cols=cells.slice(0,repeat>0?repeat:cells.length);
 const candidates=cols.map((label,i)=>({i,label,unit:unitOf(label)||(units?unitOf(units[i-1]||''):'')})).filter(c=>c.i>0&&!LIMIT_COL.test(c.label));
 const pick=candidates.find(c=>c.unit==='%')||candidates.find(c=>c.unit)||candidates.find(c=>/result|conc|amount|mass/i.test(c.label));
 return pick?{valIdx:pick.i,unit:pick.unit||'%',unitsRow:!!units,columns:cols.length}:null;
}
// Side-by-side tables repeat an analyte name further along the same line; only those are split down the middle.
function tableSides(items){
 const known=c=>{const cn=canon(c.replace(/^[-–—•\s]+/,''));return !!(LOOKUP[cn]||AMBIGUOUS[cn]);};
 return pdfItemsToLines(items).split(/\r?\n/).map(cellsOf).some(cells=>cells.slice(1).some(c=>NAME_HDR.test(c)||known(c)))?['left','right']:['full'];
}
export function pdfTerpeneRows(items,width){
 const read=sides=>{
  const out=[];
  sides.forEach(side=>{
   const lines=(side==='full'?pdfItemsToLines(items):columnLines(items,width,side)).split(/\r?\n/).map(cellsOf);let header=null;
   lines.forEach((cells,n)=>{
    const found=pdfHeader(cells,lines[n+1]);if(found){header=found;return;}
    if(cells.length<2)return;
    const rawName=cells[0].replace(/^[-–—•\s]+/,'').trim(),cn=canon(rawName);
    if(!LOOKUP[cn]&&!AMBIGUOUS[cn])return;
    let value=null,unit='%';
    if(header&&cells.length>header.valIdx){unit=header.unit;value=toPercent(numFrom(cells[header.valIdx]),unit);}
    else{
     // No usable header: a cell that states its own unit is preferred, then the first value after the name.
     const stated=cells.slice(1).filter(c=>unitOf(c)&&numFrom(c)!=null),cell=stated.find(c=>unitOf(c)==='%')||stated[0];
     unit=cell?unitOf(cell):'%';value=toPercent(numFrom(cell||cells[1]),unit);
    }
    if(value!=null&&value>0){out.push(rawName+'\t'+value+' %');out.unit=out.unit&&out.unit!=='%'?out.unit:unit;}
   });
  });
  return out;
 };
 return read(tableSides(items));
}
// Analytes the lab measured that the Spectrum does not use (squalene, anisole). They are listed for the grower,
// so nothing on the report disappears without a word.
function pdfUnusedRows(items,width){
 const out=[],per={'mg/g':10,ppm:10000};
 tableSides(items).forEach(side=>{
  const lines=(side==='full'?pdfItemsToLines(items):columnLines(items,width,side)).split(/\r?\n/).map(cellsOf);let header=null,rows=[],terpenes=0;
  const close=()=>{if(terpenes>=2)out.push(...rows);header=null;rows=[];terpenes=0;};
  lines.forEach((cells,n)=>{
   const found=pdfHeader(cells,lines[n+1]);if(found){close();header=found;return;}
   if(!header||(cells.length&&cells.every(c=>UNIT_ONLY.test(c))))return;
   const value=cells.length>header.valIdx?numFrom(cells[header.valIdx]):null;if(value==null){close();return;}
   const name=cells[0].replace(/^[-–—•\s]+/,'').trim(),cn=canon(name);
   if(LOOKUP[cn]||AMBIGUOUS[cn]){terpenes++;return;}
   if(value>0&&/[a-z]{3}/i.test(name)&&!/total/i.test(name)&&!cannabinoidKind(cn))rows.push(name+'\t'+(+(value/(per[header.unit]||1)).toFixed(4))+' %');
  });
  close();
 });
 return out;
}
function pdfCannabinoidRows(items,width){
 const out=[];
 ['left','right'].forEach(side=>{
  const lines=columnLines(items,width,side).split(/\r?\n/).map(cellsOf);let header=null;
  lines.forEach((cells,n)=>{
   const found=pdfHeader(cells,lines[n+1]);if(found){header=found;return;}
   if(cells.length<2)return;
   const raw=cells[0].trim(),rc=canon(raw),kind=rc==='total'?'total':cannabinoidKind(rc);if(!kind)return;
   const nums=cells.slice(1).flatMap(c=>[...c.matchAll(/[0-9]*\.?[0-9]+/g)].map(m=>parseFloat(m[0])));
   // "CBD  0.4  <LOQ  <LOQ" holds a reporting limit, not a result.
   const limited=cells.slice(1).some(c=>/<\s*LOQ|ND|N\/D/i.test(c));
   let value;
   if(limited)value=0;
   // With a header, the result column and its unit are known. A total row has no limit cell, so it is read from the right.
   else if(header&&cells.length===header.columns)value=toPercent(numFrom(cells[header.valIdx]),header.unit);
   else if(header&&kind==='total'&&cells.length-(header.columns-header.valIdx)>0)value=toPercent(numFrom(cells[cells.length-(header.columns-header.valIdx)]),header.unit);
   else value=nums.length>=3?nums[1]:nums.length?nums[0]:null;
   if(value!=null&&value<=100)out.push((rc==='total'?'Total Cannabinoids':raw)+'\t'+value+' %');
  });
 });
 return out;
}
function adminLines(text){
 const one=re=>{const m=String(text||'').match(re);return m?m[1].trim():'';};
 const strain=one(/(?:Strain|Cultivar|Product Name|Sample Name)\s*:\s*([^\n;\t]+)/i),sample=one(/Sample(?:\s*ID)?\s*[:#]\s*([^\s;]+)/i),harvest=one(/Harvest(?:\/Production)?\s*Date\s*:\s*([0-9/.\-]+)/i),lot=one(/(?:Harvest Process Lot|Lot(?:\s*(?:#|No\.?|Number))?|Batch(?:\s*(?:#|No\.?|Number))?)\s*:\s*([^;\n\t]+)/i);
 return [strain&&'Strain: '+strain,sample&&'Sample: '+sample,harvest&&'Harvest: '+harvest,lot&&'Lot: '+lot].filter(Boolean);
}
function totalTerpeneLine(text){
 const n=String(text||'').replace(/\s+/g,' ');
 const m=n.match(/([0-9]*\.?[0-9]+)\s*%\s*Total Terpenes/i)||n.match(/Total Terpenes\s*:?\s*([0-9]*\.?[0-9]+)\s*%/i);
 return m?'Total Terpenes\t'+m[1]+' %':'';
}
// pages: [{items,width}] in document order. Returns the reconstructed text and the page it came from.
export function extractFromPages(source){
 const key=greekKey(source.map(p=>pdfItemsToLines(p.items)).join('\n'));
 const pages=key.size?source.map(p=>({...p,items:p.items.map(i=>({...i,str:applyGreek(i.str||'',key)}))})):source;
 const scored=pages.map((p,i)=>{const full=pdfItemsToLines(p.items),rows=pdfTerpeneRows(p.items,p.width);
  return {page:i+1,items:p.items,width:p.width,full,rows,score:rows.length*8+(/\bTerpenes?\b/i.test(full)?20:0)+(/Total Terpenes/i.test(full)?15:0)+(/mg\s*\/\s*g/i.test(full)?3:0)};});
 const best=scored.slice().sort((a,b)=>b.score-a.score)[0],all=scored.map(p=>p.full).join('\n\n');
 if(!best||best.rows.length<2)return {text:all,page:null,textLength:all.replace(/\s/g,'').length};
 const total=[...pdfUnusedRows(best.items,best.width),totalTerpeneLine(best.full)].filter(Boolean).join('\n');
 const text=[...adminLines(all),...pdfCannabinoidRows(scored[0].items,scored[0].width),...best.rows,...(total?[total]:[])].join('\n');
 return {text,page:best.page,unit:best.rows.unit||'%',textLength:all.replace(/\s/g,'').length};
}

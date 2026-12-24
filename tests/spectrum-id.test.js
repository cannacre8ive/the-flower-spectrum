import test from 'node:test';
import assert from 'node:assert/strict';
import {TERPENES,STRAINS,classify,blendName} from '../src/engine.js';
import {TERPENES as LIBRARY} from '../src/education-data.js';
import {parseCOA,pdfItemsToLines,extractFromPages,missingFromTotal,LOOKUP,canon} from '../src/coa.js';
import {LABELS,labelSVG,spectrumCode} from '../src/labels.js';
import {socialSVG,PHOTO_FORMAT} from '../src/social-designs.js';
const flowerOf=(values,name)=>{const c=classify(values),panel=Object.entries(values).sort((a,b)=>b[1]-a[1]);return {name,values,c,panel,totalTerp:panel.reduce((a,p)=>a+p[1],0)};};
test('the engine models every terpene in the library with matching parameters',()=>{
 assert.equal(TERPENES.length,38);
 for(const t of LIBRARY){const e=TERPENES.find(x=>x.key===t.key);assert.ok(e,t.key);assert.equal(e.profile,t.profile);assert.deepEqual(e.also||[],t.also||[]);assert.equal(e.potency??null,t.potency??null);assert.ok(LOOKUP[canon(t.label)]);}
});
test('a table with LOD and LOQ columns reads the result column, not a detection limit',()=>{
 const r=parseCOA(['# fixture','Analyte              LOD      LOQ      Result (%)','β-Caryophyllene      0.003    0.010    0.740','D-Limonene           0.003    0.010    0.610','(E)-β-Ocimene        0.003    0.010    0.090','1,8-Cineole          0.003    0.010    0.050','Total Terpenes                         3.040'].join('\n'));
 assert.deepEqual(r.values,{caryophyllene:.74,limonene:.61,ocimene:.09,eucalyptol:.05});assert.equal(r.reportedTotal,3.04);assert.equal(r.unmapped.length,0);
});
test('isomers are summed, non-detects dropped, unknown and ambiguous analytes surfaced',()=>{
 const r=parseCOA('β-Farnesene 0.43 %\ncis-β-Farnesene 0.99 %\nLinalool ND\nAnisole 0.27 %\nTerpinene 0.10 %\nα-Pinene 1.4 mg/g\nTHCa 31.3 %\nΔ9-THC 1.52 %\nStrain: Test Flower');
 assert.equal(r.values.farnesene_b,1.42);assert.equal(r.values.linalool,undefined);assert.ok(Math.abs(r.values.pinene_a-.14)<1e-9);
 assert.deepEqual(r.unmapped.map(u=>u.raw),['Anisole','Terpinene']);assert.equal(r.thc,28.97);assert.equal(r.meta.product,'Test Flower');
});
test('a report without a terpene panel yields no values',()=>{assert.deepEqual(parseCOA('THCa 24.1 %\nCBD ND\nMoisture 11.2 %').values,{});});
test('two-column PDF tables are rebuilt by position and the terpene page is chosen',()=>{
 const item=(str,x,y)=>({str,transform:[1,0,0,1,x,y],width:str.length*5});
 const cover=[item('Certificate of Analysis',40,700),item('Strain: Lemon Test',40,680)];
 const panel=[item('Terpenes',40,700),item('δ-Limonene',40,650),item('0.87 %',200,650),item('Linalool',320,650),item('0.44 %',480,650),item('β-Myrcene',40,630),item('0.14 %',200,630),item('β-Caryophyllene',320,630),item('0.31 %',480,630),item('4.06 % Total Terpenes',40,600)];
 assert.ok(pdfItemsToLines(panel).includes('δ-Limonene\t0.87 %'));
 const found=extractFromPages([{items:cover,width:612},{items:panel,width:612}]),r=parseCOA(found.text);
 assert.equal(found.page,2);assert.deepEqual(r.values,{limonene:.87,myrcene:.14,linalool:.44,caryophyllene:.31});assert.equal(r.meta.product,'Lemon Test');
 assert.equal(extractFromPages([{items:cover,width:612}]).page,null);
});
test('PDF tables use the header to find the result column and convert mg/g',()=>{
 const item=(str,x,y)=>({str,transform:[1,0,0,1,x,y],width:str.length*5});
 const row=(y,...cells)=>cells.map((c,i)=>item(c,40+i*110,y));
 const read=items=>parseCOA(extractFromPages([{items,width:612}]).text).values;
 // The percent sign appears only in the header; LOD and LOQ come first.
 assert.deepEqual(read([item('Terpenes',40,700),...row(670,'Analyte','LOD','LOQ','Result (%)'),...row(650,'Limonene','0.003','0.010','0.870'),...row(630,'Linalool','0.003','0.010','0.440')]),{limonene:.87,linalool:.44});
 assert.deepEqual(read([item('Terpenes',40,700),...row(670,'Analyte','LOQ','Result (mg/g)'),...row(650,'Limonene','0.2','8.7'),...row(630,'Linalool','0.2','4.4')]),{limonene:.87,linalool:.44});
 // Units printed on their own row beneath the column names.
 assert.deepEqual(read([item('Terpenes',40,700),...row(670,'Analyte','LOQ','Mass','Mass'),...[['%',150],['mg/g',260],['%',370]].map(([u,x])=>item(u,x,655)),...row(640,'Limonene','0.02','8.7','0.87'),...row(620,'Linalool','0.02','4.4','0.44')]),{limonene:.87,linalool:.44});
 // A non-detect in the result column is not replaced by the reporting limit beside it.
 assert.deepEqual(read([item('Terpenes',40,700),...row(670,'Analyte','LOQ','Result (%)'),...row(650,'Limonene','0.02','0.87'),...row(630,'Linalool','0.02','0.44'),...row(610,'Myrcene','0.02','<LOQ')]),{limonene:.87,linalool:.44});
});
// A two-column panel laid out like a real ChemHistory page, with Greek letters written as the given symbols.
const panelPage=([a,b,g,d],{total='2.42',split=false}={})=>{
 const item=(str,x,y)=>({str,transform:[1,0,0,1,x,y],width:str.length*4}),items=[item('Terpenes',40,720)];
 const name=(text,x,y)=>{const at=split?[...text].findIndex(c=>[a,b,g,d].includes(c)):-1;if(at<0)return [item(text,x,y)];
  const x1=x+at*4;return [at&&item(text.slice(0,at),x,y),item(text[at],x1,y),item(text.slice(at+1),x1+4,y)].filter(Boolean);};
 const row=(y,left,right)=>[[left,40],[right,320]].forEach(([[n,v],x])=>{const nd=v==='<LOQ';items.push(...name(n,x,y),item(v,x+120,y),item(nd?v:(v*10).toFixed(1),x+170,y),item('0.02',x+220,y));});
 [40,320].forEach(x=>{['Analyte','Mass','Mass','LOQ'].forEach((h,i)=>items.push(item(h,x+(i?70+i*50:0),700)));['%','mg/g','%'].forEach((u,i)=>items.push(item(u,x+120+i*50,688)));});
 [[[a+' -Humulene','0.07'],[d+' -Limonene','0.10']],[['(-) - '+b+' -Pinene','0.05'],[b+' -Caryophyllene','0.29']],[[a+' -Pinene','0.13'],[g+' -Terpinene','0.06']],[['Linalool','0.08'],['Squalene','0.16']],[[b+' -Myrcene','1.08'],['cis- '+b+' -Farnesene','0.29']],[[a+' -Terpineol','<LOQ'],[a+' -Farnesene','0.11']]].forEach(([l,r],i)=>row(670-i*18,l,r));
 items.push(item(total+'%',40,520),item('Total Terpenes',40,505));return [{items,width:612}];
};
const PANEL={humulene:.07,limonene:.1,pinene_b:.05,caryophyllene:.29,pinene_a:.13,gterpinene:.06,linalool:.08,myrcene:1.08,farnesene_b:.29,farnesene_a:.11};
test('Greek letters garbled by the PDF font are worked out from the report itself',()=>{
 for(const split of [false,true])for(const letters of ['αβγδ','žſƀƁ','\uE061\uE062\uE067\uE064','ɑßɣẟ']){
  const r=parseCOA(extractFromPages(panelPage([...letters],{split})).text);
  assert.deepEqual(r.values,PANEL,letters);assert.equal(missingFromTotal(r),0);
 }
 assert.deepEqual(parseCOA('ž-Humulene 0.07 %\nſ-Myrcene 1.08 %\nž-Pinene 0.13 %\nſ-Pinene 0.05 %').values,{humulene:.07,myrcene:1.08,pinene_a:.13,pinene_b:.05});
});
test('a letter the report cannot prove is listed for review, never guessed',()=>{
 // One symbol stands in for every Greek letter, so α and β cannot be told apart.
 for(const letters of ['□□□□','����']){
  const r=parseCOA(extractFromPages(panelPage([...letters])).text);
  assert.deepEqual(r.values,{humulene:.07,limonene:.1,caryophyllene:.29,linalool:.08,myrcene:1.08},letters);
  assert.deepEqual(r.unmapped.map(u=>u.value).sort(),[.05,.06,.11,.13,.16,.29]);assert.equal(missingFromTotal(r),0);
 }
 const r=parseCOA('ž-Pinene 0.13 %\nLinalool 0.20 %\nValencene 0.10 %');assert.equal(r.values.pinene_a,undefined);assert.equal(r.unmapped.length,1);
});
test('compounds the Spectrum does not use are listed, and a shortfall against the lab total is reported',()=>{
 const r=parseCOA(extractFromPages(panelPage([...'αβγδ'])).text);assert.deepEqual(r.unmapped.map(u=>[u.raw,u.value]),[['Squalene',.16]]);
 assert.equal(missingFromTotal(parseCOA(extractFromPages(panelPage([...'αβγδ'],{total:'3.10'})).text)),.68);
 assert.equal(missingFromTotal(parseCOA('Linalool 0.44 %\nMyrcene 0.30 %')),0);
 const item=(str,x,y)=>({str,transform:[1,0,0,1,x,y],width:str.length*5}),row=(y,...cells)=>cells.map((c,i)=>item(c,40+i*180,y));
 const single=parseCOA(extractFromPages([{items:[item('Terpenes',40,700),...row(670,'Analyte','LOQ','Result (mg/g)'),...row(650,'Limonene','0.2','8.7'),...row(630,'Squalene','0.2','1.6'),...row(610,'Linalool','0.2','4.4')],width:612}]).text);
 assert.deepEqual(single.values,{limonene:.87,linalool:.44});assert.deepEqual(single.unmapped.map(u=>[u.raw,u.value]),[['Squalene',.16]]);
});
test('the Spectrum ID code is ten digits with the leader at 9',()=>{
 for(const s of STRAINS){const c=classify(s.values),code=spectrumCode(c);assert.match(code,/^FS·\d{10}$/);assert.ok(code.includes('9'));}
 assert.equal(spectrumCode(classify({limonene:1})).slice(3)[2],'9');
});
test('every label renders at print size, escapes names and carries no NaN',()=>{
 const f=flowerOf({limonene:.87,linalool:.44,caryophyllene:.31},'A < B & C');
 for(const l of LABELS)for(const dark of [false,true]){const svg=labelSVG(l.id,f,{farm:'<Farm>',dark});assert.ok(svg.includes(`width="${l.size[0]}" height="${l.size[1]}"`));assert.ok(svg.includes('A &lt; B &amp; C'));assert.ok(!svg.includes('NaN'));assert.ok(svg.includes(blendName(f.c)));}
});
test('social designs accept an uploaded flower without historical wording',()=>{
 const strain={name:'Lemon Test',values:{limonene:.87,linalool:.44,caryophyllene:.31},aroma:'Citrus-forward.',panel:[['D-Limonene',.87],['Linalool',.44],['β-Caryophyllene',.31]],thc:null};
 const options={farm:'Farm',handle:'@farm',footer:'From the lab report',stat:{value:'1.62%',label:'total terpenes',line:'1.62% terpenes'},dropKicker:'New drop',photo:'data:image/jpeg;base64,AAAA'};
 for(const id of ['highlight','drop','spotlight','fingerprint','voice','photo']){const svg=socialSVG(id,strain,options);assert.ok(!svg.includes('Historical'));assert.ok(!svg.includes('null'));assert.ok(!svg.includes('NaN'));assert.ok(svg.includes('From the lab report'));}
 const photo=socialSVG('photo',strain,options);assert.ok(photo.includes(`width="${PHOTO_FORMAT.size[0]}" height="${PHOTO_FORMAT.size[1]}"`));assert.ok(photo.includes('<image href="data:image/jpeg'));
});
test('the Grape Diamonds example reads cleanly and renders the profile feature',async()=>{
 const {readFileSync}=await import('node:fs');const {PROFILE_FORMAT}=await import('../src/social-designs.js');
 const r=parseCOA(readFileSync(new URL('../public/assets/demo/grape-diamonds-terpenes.txt',import.meta.url),'utf8'));
 assert.equal(Object.keys(r.values).length,12);assert.equal(r.unmapped.length,0);assert.equal(r.reportedTotal,2.17);assert.equal(r.thc,17.96);assert.equal(r.meta.product,'Grape Diamonds');
 const total=Object.values(r.values).reduce((a,b)=>a+b,0);assert.ok(Math.abs(total-2.17)<1e-9);
 const flower=flowerOf(r.values,'Grape Diamonds'),c=flower.c;assert.equal(c.ranked[0].key,'earthy_dank');assert.equal(c.confidence,'Leaning');
 const svg=socialSVG('profile',flower,{farm:'Ideal Cannabis',handle:'@idealcannabis',footer:'From the lab report · Aroma model, not an effects claim'});
 assert.ok(svg.includes(`width="${PROFILE_FORMAT.size[0]}" height="${PROFILE_FORMAT.size[1]}"`));assert.ok(svg.includes('Why it lands here'));assert.ok(svg.includes('A confident lean'));assert.ok(!svg.includes('NaN'));assert.ok(!svg.includes('undefined'));
});
test('the kit buyer sheet uses only terpene values and leaves commercial fields for the farm',async()=>{
 const {readFileSync}=await import('node:fs');const {kitBuyerSheet,kitBuyerDocument,buyerDocument}=await import('../src/buyer-sheet.js');
 const r=parseCOA(readFileSync(new URL('../public/assets/demo/grape-diamonds-terpenes.txt',import.meta.url),'utf8'));
 const f={...flowerOf(r.values,'Grape <Diamonds>'),aroma:'Earthy-forward.',code:'FS·4912313033'};
 const html=kitBuyerSheet(f,{farm:'Ideal Cannabis',thc:r.thc,reportedTotal:r.reportedTotal});
 assert.ok(html.includes('Grape &lt;Diamonds&gt;'));assert.ok(html.includes('2.17%'));assert.ok(html.includes('17.96'));assert.ok(html.includes('Why it reads earthy'));assert.ok(html.includes('Add before sending'));
 assert.ok(!html.includes('NaN'));assert.ok(!html.includes('undefined'));assert.ok(!html.includes('Historical sample'));
 const doc=kitBuyerDocument(f,{farm:'Ideal Cannabis'});assert.ok(doc.startsWith('<!doctype html>'));assert.ok(doc.includes('contenteditable="true"'));assert.ok(doc.includes('.chemovar-sheet{'));
 assert.ok(buyerDocument(STRAINS[0],'Farm').includes('.chemovar-sheet{'));
});
test('percent, mg/g and ppm reports of the same flower read as the same values',()=>{
 const want={limonene:.87,linalool:.44,myrcene:.14};
 const item=(str,x,y)=>({str,transform:[1,0,0,1,x,y],width:str.length*5}),row=(y,...cells)=>cells.map((c,i)=>item(c,40+i*110,y));
 const pdf=(head,rows,units)=>{const f=extractFromPages([{width:612,items:[item('Terpenes',40,700),...row(670,...head),...(units?units.map((u,i)=>item(u,40+(i+1)*110,655)):[]),...rows.flatMap((r,i)=>row(640-i*20,...r))]}]);return {...parseCOA(f.text),unit:f.unit};};
 const pct=[['Limonene','0.02','0.87'],['Linalool','0.02','0.44'],['Myrcene','0.02','0.14']],mgg=[['Limonene','0.2','8.7'],['Linalool','0.2','4.4'],['Myrcene','0.2','1.4']],ppm=[['Limonene','200','8,700'],['Linalool','200','4400'],['Myrcene','200','1400']];
 for(const [head,rows,unit,units] of [[['Analyte','LOQ','Result (%)'],pct,'%'],[['Analyte','LOQ','Result (mg/g)'],mgg,'mg/g'],...['ppm','mg/kg','µg/g','μg/g','ug/g','mcg/g'].map(u=>[['Analyte','LOQ',`Result (${u})`],ppm,'ppm']),[['Analyte','LOQ','Result'],ppm,'ppm',['µg/g','µg/g']],[['Analyte','LOQ','Result'],mgg,'mg/g',['mg/g','mg/g']]]){
  const r=pdf(head,rows,units);assert.deepEqual(r.values,want,head.join()+(units||''));assert.equal(r.unit,unit);assert.equal(r.implausible,false);
 }
 for(const text of ['Analyte\tLOQ (mg/g)\tResult (mg/g)\nLimonene\t0.2\t8.7\nLinalool\t0.2\t4.4\nMyrcene\t0.2\t1.4','Terpene,Result (ppm)\nLimonene,8700\nLinalool,4400\nMyrcene,1400','Analyte,Result (mg/g)\nLimonene,8.7\nLinalool,4.4\nMyrcene,1.4','Limonene 8,700 ppm\nLinalool 4400 µg/g\nMyrcene 1.4 mg/g','Limonene,0.87\nLinalool,0.44\nMyrcene,0.14'])assert.deepEqual(parseCOA(text).values,want,text);
 assert.deepEqual(parseCOA('Analyte,Result %\n1,8-Cineole,0.05\nLimonene,0.87').values,{eucalyptol:.05,limonene:.87});
});
test('a value under the reporting limit is a non-detect, not the limit itself',()=>{
 assert.deepEqual(parseCOA('Myrcene <0.02 %\nLimonene 0.87 %\nLinalool 0.44 %').values,{limonene:.87,linalool:.44});
 const item=(str,x,y)=>({str,transform:[1,0,0,1,x,y],width:str.length*5}),row=(y,...cells)=>cells.map((c,i)=>item(c,40+i*110,y));
 const f=extractFromPages([{width:612,items:[item('Terpenes',40,700),...row(670,'Analyte','LOQ','Result (%)'),...row(650,'Limonene','0.02','0.87'),...row(630,'Linalool','0.02','0.44'),...row(610,'Myrcene','0.02','<0.02'),...row(590,'Terpinolene','0.02','<LOQ (0.02)')]}]);
 assert.deepEqual(parseCOA(f.text).values,{limonene:.87,linalool:.44});
});
test('a total no flower can reach is flagged instead of drawn',()=>{
 assert.equal(parseCOA('Limonene 8700\nLinalool 4400').implausible,true);
 assert.equal(parseCOA('Limonene 8.7\nLinalool 4.4').implausible,true);
 assert.equal(parseCOA('Limonene 2.4 %\nLinalool 1.9 %\nMyrcene 1.6 %').implausible,false);
});
test('THC is read in the unit its table states',()=>{
 const item=(str,x,y)=>({str,transform:[1,0,0,1,x,y],width:str.length*4}),row=(y,...cells)=>cells.map((c,i)=>item(c,320+i*70,y));
 const terps=[item('Terpenes',40,700),item('Limonene',40,650),item('0.87 %',200,650),item('Linalool',40,630),item('0.44 %',200,630)];
 const thc=(head,...rows)=>parseCOA(extractFromPages([{width:612,items:[...row(700,...head),...rows.flatMap((r,i)=>row(680-i*20,...r))]},{width:612,items:terps}]).text).thc;
 assert.equal(thc(['Analyte','LOQ','Mass %','mg/g'],['THCa','0.4','31.30','313.0'],['Δ9-THC','0.4','1.52','15.2']),28.97);
 assert.equal(thc(['Analyte','LOQ','mg/g','Mass %'],['THCa','0.4','313.0','31.30'],['Δ9-THC','0.4','15.2','1.52']),28.97);
 assert.equal(thc(['Analyte','LOQ','mg/g'],['THCa','0.4','313.0'],['Δ9-THC','0.4','15.2']),28.97);
});

// Turns terpene values into everything the designs need. Shared by the Spectrum ID tool and the strain showcase.
import {PROFILES,classify,bandSegments} from './engine.js';
import {profileContent} from './content.js';
import {LABELS as TERPENE_LABELS} from './coa.js';
import {spectrumCode} from './labels.js';
export function aromaLine(c){
 const segs=bandSegments(c),lead=profileContent[PROFILES.findIndex(p=>p.key===segs[0].key)];
 const notes=lead.notes.replace(/\.$/,'').split('. ').join(', ').toLowerCase();
 const support=segs.slice(1).map(s=>profileContent[PROFILES.findIndex(p=>p.key===s.key)].name.toLowerCase());
 return `${lead.name}-forward: ${notes}.`+(support.length?` ${support.join(' and ').replace(/^./,m=>m.toUpperCase())} in support.`:'');
}
export function describe(values,name){
 const kept=Object.fromEntries(Object.entries(values).filter(([,v])=>v>0)),c=classify(kept);if(!c)return null;
 const panel=Object.entries(kept).sort((a,b)=>b[1]-a[1]).map(([k,v])=>[TERPENE_LABELS[k]||k,v]);
 return {id:'your-flower',name,values:kept,c,panel,totalTerp:panel.reduce((a,p)=>a+p[1],0),aroma:aromaLine(c),code:spectrumCode(c),leadIndex:PROFILES.findIndex(p=>p.key===c.ranked[0].key)};
}

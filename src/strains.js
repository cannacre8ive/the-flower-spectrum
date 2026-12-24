// The showcase flowers: five real batches, each with its lab terpene panel and a studio photograph.
// Values are transcribed from the ChemHistory reports and checked against the printed page. Only the numbers are
// published; the reports themselves carry grower contact and license details and stay private.
import {describe} from './describe.js';
import {profileContent} from './content.js';
import {socialSVG} from './social-designs.js';
const RAW=[
 {id:'grape-diamonds',name:'Grape Diamonds',harvest:'07/21/2021',total:2.17,
  values:{myrcene:.93,caryophyllene:.24,ocimene:.24,linalool:.18,farnesene_b:.17,humulene:.09,farnesene_a:.09,limonene:.07,bisabolol:.06,valencene:.04,phytol:.03,caryophyllene_oxide:.03},
  focus:'50% 30%',align:'xMidYMin',alt:'Grape Diamonds cola, white with trichomes and copper pistils, against a charcoal studio backdrop'},
 {id:'frosted-cherry-cookies',name:'Frosted Cherry Cookies',harvest:'05/12/2021',total:1.70,
  values:{myrcene:.59,pinene_a:.23,caryophyllene:.22,limonene:.17,pinene_b:.12,farnesene_b:.07,humulene:.05,linalool:.05,nerolidol:.05,bisabolol:.03,fenchol:.03,terpineol:.03,farnesene_a:.03},
  focus:'50% 40%',align:'xMidYMid',alt:'Frosted Cherry Cookies flower with a tangle of bright orange pistils over frosted dark leaves'},
 {id:'grapefruit-slushie',name:'Grapefruit Slushie',harvest:'06/30/2021',total:1.89,
  values:{terpinolene:.54,farnesene_b:.33,myrcene:.27,limonene:.17,caryophyllene:.11,pinene_b:.08,ocimene:.08,guaiol:.07,pinene_a:.05,linalool:.05,humulene:.04,farnesene_a:.04,phytol:.03,terpineol:.03},
  focus:'50% 45%',align:'xMidYMid',alt:'A single dense Grapefruit Slushie bud, lime green and orange, on crinkled black'},
 {id:'tiger-bomb',name:'Tiger Bomb',harvest:'06/08/2021',total:2.88,
  values:{limonene:.62,farnesene_b:.59,linalool:.35,pinene_b:.16,nerolidol:.15,fenchol:.14,pinene_a:.13,terpineol:.12,caryophyllene:.11,farnesene_a:.11,myrcene:.09,geranyl_acetate:.08,ocimene:.06,valencene:.04,humulene:.04,phytol:.03,camphene:.03},
  focus:'50% 22%',align:'xMidYMin',alt:'Tiger Bomb plant top with silvered fan leaves emerging from black'},
 {id:'kush-mints',name:'Kush Mints',harvest:'07/18/2023',total:3.17,
  values:{limonene:.91,linalool:.50,myrcene:.35,caryophyllene:.28,farnesene_b:.19,pinene_b:.14,farnesene_a:.14,valencene:.11,fenchol:.10,terpineol:.10,humulene:.09,bisabolol:.04,nerolidol:.04,terpinolene:.03,phytol:.03,camphene:.03},
  focus:'50% 50%',align:'xMidYMid',alt:'Macro of Kush Mints: violet leaf tips, thick white trichomes and curling orange pistils'}
];
export const SHOWCASE=RAW.map(r=>({...describe(r.values,r.name),...r,photo:`/assets/strains/${r.id}.jpg`,thumb:`/assets/strains/${r.id}-640.jpg`}));
// The five posts every kit opens with, in posting order.
export const KIT_FIVE=['photo','highlight','drop','fingerprint','spotlight'];
export function kitArt(s,format,{farm='Ideal Cannabis',handle='@idealcannabis'}={}){
 return socialSVG(format,s,{farm,handle,profileCopy:profileContent[s.leadIndex],footer:'From the lab report · Aroma model, not an effects claim',stat:{value:s.total.toFixed(2)+'%',label:'total terpenes · lab report',line:s.total.toFixed(2)+'% terpenes'},dropKicker:'New drop',photo:s.photo,photoLed:true,photoAlign:s.align});
}

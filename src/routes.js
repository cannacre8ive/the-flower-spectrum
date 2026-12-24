// One source for every page address, its search title and description.
// The build writes a real HTML file per page from this list; the router reads the same list.
export const SITE='https://www.flowerspectrum.com';
export const SITE_NAME='Flower Spectrum';
export const PAGES=[
 {key:'home',path:'/',label:'Home',
  title:'Flower Spectrum | A free terpene fingerprint for your flower',
  description:'Upload a lab report with a terpene panel and get your flower’s Spectrum ID: an aroma fingerprint, label art, social graphics and a short clip. Free, and your file never leaves your browser.',
  heading:'Flower Spectrum: a free terpene fingerprint for your flower'},
 {key:'id',path:'/spectrum-id',label:'Your Spectrum ID',
  title:'Find your Spectrum ID | Flower Spectrum',
  description:'A free tool for growers. Drop in a lab report with terpene results, check the values, and download an aroma fingerprint, labels, social graphics and a short clip.',
  heading:'Find your flower’s Spectrum ID'},
 {key:'strains',path:'/strains',label:'Strain kits',
  title:'Five finished strain kits | Flower Spectrum',
  description:'Five real strains, each with a studio photograph, an aroma fingerprint, five social graphics and a finished jar label. See what one lab report turns into.',
  heading:'Strain kits: five finished examples'},
 {key:'labels',path:'/labels',label:'Printed labels',
  title:'Embossed, foil and spot gloss jar labels | Flower Spectrum',
  description:'Premium cannabis jar labels for QP and 1 oz jars: raised spot gloss, sculpted embossing and champagne foil, built around each strain’s aroma fingerprint.',
  heading:'Printed labels for QP and 1 oz jars'},
 {key:'spectrum',path:'/spectrum',label:'Spectrum explorer',
  title:'Spectrum explorer: ten aroma profiles | Flower Spectrum',
  description:'Explore the ten aroma profiles behind every fingerprint, from Gas to Tropical, and compose your own by adjusting terpene values.',
  heading:'Spectrum explorer: ten aroma profiles'},
 {key:'terpenes',path:'/terpenes',label:'Terpene library',
  title:'Terpene library: 38 terpenes explained | Flower Spectrum',
  description:'Search 38 terpene cards by name, aroma or profile. See what each terpene smells like and which aroma profiles it supports.',
  heading:'Terpene library: 38 terpenes explained'},
 {key:'studio',path:'/studio',label:'Social studio',
  title:'Social studio: shareable strain graphics | Flower Spectrum',
  description:'Six social formats built from one flower’s terpene profile. Add your farm name and download full-resolution PNG or editable SVG.',
  heading:'Social studio: shareable strain graphics'},
 {key:'buyers',path:'/buyers',label:'Buyer sheets',
  title:'Buyer sheets: the chemovar on one page | Flower Spectrum',
  description:'A one-page chemovar sheet for wholesale buyers: identity, reported chemistry, aroma read and the full terpene panel.',
  heading:'Buyer sheets: the chemovar on one page'}
];
// The compose view is a mode of the explorer: it has its own address but shares the explorer's search listing.
export const COMPOSE={route:'spectrum/compose',path:'/spectrum/compose'};
export const pageOf=key=>PAGES.find(p=>p.key===key)||PAGES[0];
export const pathOf=route=>route===COMPOSE.route?COMPOSE.path:pageOf(route.split('/')[0]).path;
export function routeOfPath(pathname){
 const clean=(pathname||'/').replace(/\/index\.html$/,'/').replace(/\/+$/,'')||'/';
 if(clean===COMPOSE.path)return COMPOSE.route;
 const page=PAGES.find(p=>p.path===clean);return page?page.key:null;
}

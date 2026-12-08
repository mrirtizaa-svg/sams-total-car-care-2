// One source of truth. All amounts below are unapproved CAD reference prices, never live prices.
export const types=['Car','SUV','Pickup'];
export const typeLabels={Car:'Car / Sedan',SUV:'SUV / Van',Pickup:'Pickup truck'};
export const specialty=['Motorcycle','Tractor','RV','Commercial fleet','Other'];
const make=(id,name,category,price,description,photo,verified=true,from=false)=>({id,name,category,price,description,photo,verified,from,priceVerified:false,confirmedAt:null,duration:id==='krown'?90:null,tax:'HST extra; confirm',availability:verified?'Core offering; scope and eligibility to confirm':'Reference offering; owner confirmation required'});
export const catalogue=[
make('krown','Krown rust protection','Rust protection',[149.95,169.95,179.95],'Help protect against moisture, road salt and corrosion with preventative rust care.','sams-ram-white'),
make('detailing/full','Full vehicle detail','Detailing',[200,200,220],'A considered refresh of your vehicle, inside and out. Exact package contents require confirmation.','sams-solstice',false),
make('detailing/interior','Interior detail','Detailing',[120,135,145],'Care for the cabin you spend time in, with the scope matched to your vehicle.','sams-f150-interior',false),
make('clay-bar-wax','Clay bar & wax','Detailing',[110,100,110],'Explore paint surface decontamination and wax care; exact process requires confirmation.','sams-reflection',false),
make('ceramic-coating','Ceramic coating','Ceramic coating',[499,549,599],'Explore coating options for gloss, paint care and easier maintenance.','sams-civic',true,true),
make('tires','Tire swap & balance','Tires',[60,70,80],'Reference service only. Ask Sam’s to confirm availability and vehicle eligibility.','sams-tireshop',false),
make('detailing','Automotive detailing','Detailing',null,'Interior and exterior vehicle care. Ask Sam’s to confirm the right package.','sams-solstice2'),
make('products','Krown car-care products','Retail',null,'Ask about suitable products and current in-store availability.','sams-shelf'),
make('gift-certificates','Gift certificates','Retail',null,'Enquire about availability, denominations and terms.','sams-giftcards',false),
make('fleet','Farm, fleet & specialty enquiry','Specialty',null,'Ask about service suitability for your equipment or specialty vehicle.','sams-tractor',false)];
export const promotions=[{service:'detailing/full',reference:180,active:false},{service:'clay-bar-wax',reference:90,active:false},{service:'krown',reference:'$15 off',active:false},{service:'products',reference:'CAA Atlantic 20%',active:false}];
export const addOn={name:'Salt Eliminator wash',price:29.95,verified:false,active:false};
export const byId=id=>catalogue.find(s=>s.id===id);
export const names=Object.fromEntries(catalogue.map(s=>[s.id,s.name]));
export const samplePrice=(id,type)=>byId(id)?.price?.[types.indexOf(type)]??null;
export const money=n=>new Intl.NumberFormat('en-CA',{style:'currency',currency:'CAD'}).format(n);
export function exposure(year,parking,driving,currentYear=new Date().getFullYear()){const age=Math.max(0,currentYear-Number(year));const points=(age<=3?0:age<=9?1:2)+({heated:0,garage:1,outside:2}[parking]??0)+({rarely:0,weekly:1,daily:2}[driving]??0);return {age,points,level:points<=1?'Low':points<=3?'Moderate':points<=5?'High':'Severe'};}

// No production service is authorized yet. Only the established Krown offering
// has a reference duration suitable for the isolated booking demonstration.
// Other packages remain quote-only until scope, eligibility and duration are approved.
export function bookingPolicy(id){const s=byId(id);return {service:id,vehicleTypes:s?.price?types:[],demoInstant:id==='krown',demoDuration:id==='krown'?90:null,productionInstant:false,approvedDuration:null,providerReference:null,priceVerified:!!s?.priceVerified,ownerVerified:false,availability:s?.availability||'Unknown'};}
export function bookingLink(id,vehicle,extra={}){return (bookingPolicy(id).demoInstant&&(!vehicle||types.includes(vehicle))?'/booking':'/contact')+'?'+new URLSearchParams({service:id,...(vehicle?{vehicle}:{}),...extra});}

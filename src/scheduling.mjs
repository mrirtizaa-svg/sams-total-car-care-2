import {dateOptions,sampleTimes} from './assistant.mjs';
import {bookingPolicy,byId,types} from '../public/catalog.mjs';
// Deliberately conservative, isolated single-resource model. Not real workshop availability.
export const timezone='America/Moncton';
export const durationFor=service=>bookingPolicy(service).demoDuration||90;
const minutes=t=>Number(t.slice(0,2))*60+Number(t.slice(3));
const reserved=r=>['confirmed','approved','ready'].includes(r.appointmentStatus)&&r.date&&r.time;
export function canBook(records,{service,vehicle,date,time},excludeId){
 if(!bookingPolicy(service).demoInstant||!types.includes(vehicle))return false;
 if(!dateOptions().includes(date)||!sampleTimes.includes(time))return false;
 const start=minutes(time),end=start+durationFor(service)+15;
 if(end>17*60)return false;
 return !records.some(r=>r.id!==excludeId&&reserved(r)&&r.date===date&&start<minutes(r.time)+durationFor(r.service)+15&&end>minutes(r.time));
}
export function availability(records,service,vehicle,excludeId){return dateOptions().map(date=>({date,times:sampleTimes.filter(time=>canBook(records,{service,vehicle,date,time},excludeId))}));}

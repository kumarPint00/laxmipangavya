import type {Entry} from "./cms-types";
export function clinicDetails(entry?:Entry){
 const data=entry?.data||{};
 const text=(k:string,fallback:string)=>typeof data[k]==="string"&&String(data[k]).trim()?String(data[k]).trim():fallback;
 const phone=(k:string,fallback:string)=>{const s=text(k,fallback);return /^\+?[0-9 ]{7,18}$/.test(s)?s:fallback};
 const email=text("email","clinic@laxmipanchagavya.com");
 return {phone:phone("phone","+918919453812"),whatsapp:phone("whatsapp","+919901222925"),email:/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)?email:"clinic@laxmipanchagavya.com",address:text("address","Vigneshwara Apartments, Balaji Nagar, Kukatpally, Hyderabad 500072"),hours:text("hours","Everyday: 11:00 AM – 7:00 PM")};
}
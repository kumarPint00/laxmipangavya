import "server-only";
import { env,supa } from "./server-db";

type Grant={user_id:string;role:"owner"|"editor";created_at:string};
function safeText(value:unknown,max=256){return typeof value==="string"&&value.trim()?value.trim().slice(0,max):null}
function safeDate(value:unknown){return typeof value==="string"&&Number.isFinite(Date.parse(value))?value:null}
export async function adminDirectory(page:number){
 const size=20;
 const grants:Grant[]=await supa("/rest/v1/admin_users?select=user_id,role,created_at&order=created_at.desc,user_id.asc&limit="+(size+1)+"&offset="+((page-1)*size));
 const key=env("SUPABASE_SERVICE_ROLE_KEY"),base=env("SUPABASE_URL").replace(/\/$/,"");
 async function details(g:Grant){
  const fallback={user_id:g.user_id,role:g.role,granted_at:g.created_at,email:null,name:null,account_created_at:null,last_sign_in_at:null,email_confirmed:null,status:"Details unavailable"};
  try{
   const res=await fetch(base+"/auth/v1/admin/users/"+encodeURIComponent(g.user_id),{headers:{apikey:key,Authorization:"Bearer "+key},cache:"no-store",signal:AbortSignal.timeout(5000)});
   if(!res.ok)return fallback;
   const u=await res.json();if(u.id!==g.user_id)return fallback;
   const meta=u.user_metadata&&typeof u.user_metadata==="object"?u.user_metadata:{};
   const confirmed=!!safeDate(u.email_confirmed_at);
   const banned=typeof u.banned_until==="string"&&Date.parse(u.banned_until)>Date.now();
   return {...fallback,email:safeText(u.email),name:safeText(meta.full_name,120)||safeText(meta.name,120),account_created_at:safeDate(u.created_at),last_sign_in_at:safeDate(u.last_sign_in_at),email_confirmed:confirmed,status:banned?"Suspended":confirmed?"Email verified":"Email unverified"};
  }catch{return fallback}
 }
 const rows=[];
 for(let i=0;i<Math.min(grants.length,size);i+=5){rows.push(...await Promise.all(grants.slice(i,Math.min(i+5,size)).map(details)))}
 return {rows,hasMore:grants.length>size,page};
}

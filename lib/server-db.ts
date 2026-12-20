import "server-only";
import { cookies } from "next/headers";
import { createHmac } from "node:crypto";
import type { Entry,Kind } from "./cms-types";
export function configured(){return !!(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY && process.env.SUPABASE_ANON_KEY && process.env.RATE_LIMIT_SECRET)}
export function env(name:string){const value=process.env[name];if(!value)throw new Error("Service not configured");return value;}
export async function supa(path:string, init:RequestInit={}, auth?:string){
 const key=env("SUPABASE_SERVICE_ROLE_KEY");
 const r=await fetch(env("SUPABASE_URL").replace(/\/$/,"")+path,{...init,cache:"no-store",headers:{apikey:key,Authorization:"Bearer "+(auth||key),"Content-Type":"application/json",...init.headers}});
 if(!r.ok)throw new Error("Database request failed: "+r.status);
 const text=await r.text();return text?JSON.parse(text):null;
}
export async function authRequest(path:string,init:RequestInit={},token?:string){
 const key=env("SUPABASE_ANON_KEY");
 return fetch(env("SUPABASE_URL").replace(/\/$/,"")+"/auth/v1/"+path,{...init,cache:"no-store",headers:{apikey:key,Authorization:"Bearer "+(token||key),"Content-Type":"application/json",...init.headers}});
}
export async function admin(){
 if(!configured())return null;
 const token=(await cookies()).get("clinic_session")?.value;
 if(!token)return null;
 const r=await authRequest("user",{},token);
 if(!r.ok)return null;
 const u=await r.json();
 const rows=await supa("/rest/v1/admin_users?user_id=eq."+encodeURIComponent(u.id)+"&select=role");
 return rows?.[0]?{id:u.id,role:rows[0].role,email:u.email}:null;
}
export async function published(kind:Kind):Promise<Entry[]> {
 if(!configured())return [];
 return supa("/rest/v1/cms_entries?published=eq.true&kind=eq."+kind+"&order=sort_order.asc,created_at.desc&limit=200");
}
export async function limit(req:Request,scope:string,max:number){
 const ip=req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown";
 const bucket=createHmac("sha256",env("RATE_LIMIT_SECRET")).update(scope+":"+ip).digest("hex");
 return !!(await supa("/rest/v1/rpc/consume_rate_limit",{method:"POST",body:JSON.stringify({p_bucket:bucket,p_max:max})}));
}
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin || req.headers.get("sec-fetch-site") === "cross-site") return false;
  try {
    // A reverse proxy may supply an internal URL to Next.js.
    if (origin === new URL(req.url).origin) return true;
    const site = process.env.SITE_URL;
    if (!site) return false;
    const target = new URL(site);
    return target.protocol === "https:" && origin === target.origin;
  } catch {
    return false;
  }
}
export const emailPattern=/^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export function safeImage(s:string){if(!s)return true;if(/^\/(?!\/)[a-zA-Z0-9_./-]+$/.test(s))return true;try{return new URL(s).protocol==="https:"}catch{return false}}

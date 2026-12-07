import { NextResponse } from "next/server";
import { admin,sameOrigin,supa,safeImage } from "@/lib/server-db";
import { kinds, type Kind } from "@/lib/cms-types";
import { adminDirectory } from "@/lib/admin-directory";
const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function reply(error:string,status:number){return NextResponse.json({error},{status})}
export async function GET(req:Request){try{
 const user=await admin();if(!user)return reply("Unauthorized",401);
 const kind=new URL(req.url).searchParams.get("kind")||"dashboard";
 if(kind==="dashboard"){const tables=["enquiries","subscribers","cms_entries"];const rows=await Promise.all(tables.map(t=>supa("/rest/v1/"+t+"?select=id&limit=1000")));return NextResponse.json({counts:Object.fromEntries(tables.map((t,i)=>[t,rows[i].length])),recent:await supa("/rest/v1/enquiries?order=created_at.desc&limit=10")})}
 if(kind==="enquiries"||kind==="subscribers")return NextResponse.json({rows:await supa("/rest/v1/"+kind+"?order=created_at.desc&limit=200")});
 if(kind==="admins"){if(user.role!=="owner")return reply("Forbidden",403);const page=Number(new URL(req.url).searchParams.get("page")||"1");if(!Number.isSafeInteger(page)||page<1||page>10000)return reply("Invalid page",400);return NextResponse.json(await adminDirectory(page),{headers:{"Cache-Control":"private, no-store"}})}
 if(!kinds.includes(kind as Kind))return reply("Unknown module",400);
 return NextResponse.json({rows:await supa("/rest/v1/cms_entries?kind=eq."+kind+"&order=sort_order.asc,created_at.desc&limit=200")});
 }catch{return reply("Data unavailable",503)}}
export async function POST(req:Request){try{
 if(!sameOrigin(req))return reply("Forbidden",403);const user=await admin();if(!user)return reply("Unauthorized",401);
 const b=await req.json();const kind=b.kind;const id=b.id;
 if(id&&!uuid.test(id))return reply("Invalid ID",400);
 const headers={Prefer:"return=representation"};
 if(kind==="admins"){
 if(user.role!=="owner")return reply("Forbidden",403);
 if(!uuid.test(b.user_id)||b.user_id===user.id)return reply("Invalid user or self-modification",400);
 if(b.action==="delete"){await supa("/rest/v1/admin_users?user_id=eq."+b.user_id,{method:"DELETE"});return NextResponse.json({ok:true})}
 if(!["owner","editor"].includes(b.role))return reply("Invalid role",400);
 await supa("/rest/v1/admin_users?on_conflict=user_id",{method:"POST",headers:{Prefer:"resolution=merge-duplicates"},body:JSON.stringify({user_id:b.user_id,role:b.role})});return NextResponse.json({ok:true})
 }
 if(kind==="enquiries"||kind==="subscribers"){
 if(!id)return reply("ID required",400);
 if(b.action==="delete"){if(user.role!=="owner")return reply("Forbidden",403);await supa("/rest/v1/"+kind+"?id=eq."+id,{method:"DELETE"});return NextResponse.json({ok:true})}
 const patch=kind==="enquiries"&&["new","contacted","closed"].includes(b.status)?{status:b.status}:kind==="subscribers"&&typeof b.active==="boolean"?{active:b.active}:null;
 if(!patch)return reply("Invalid change",400);await supa("/rest/v1/"+kind+"?id=eq."+id,{method:"PATCH",body:JSON.stringify(patch)});return NextResponse.json({ok:true})
 }
 if(!kinds.includes(kind as Kind))return reply("Unknown module",400);
 const filter="/rest/v1/cms_entries?id=eq."+id+"&kind=eq."+kind;
 if(b.action==="delete"){if(!id)return reply("ID required",400);await supa(filter,{method:"DELETE"});return NextResponse.json({ok:true})}
 if(typeof b.title!=="string"||!b.title.trim()||b.title.length>200||typeof b.description!=="string"||b.description.length>10000||typeof b.image_url!=="string"||!safeImage(b.image_url)||!b.data||typeof b.data!=="object"||Array.isArray(b.data)||JSON.stringify(b.data).length>10000||!Number.isInteger(b.sort_order)||Math.abs(b.sort_order)>100000)return reply("Invalid content",400);
 const record={kind,title:b.title.trim(),description:b.description,image_url:b.image_url,data:b.data,sort_order:b.sort_order,published:b.published===true,updated_at:new Date().toISOString()};
 await supa(id?filter:"/rest/v1/cms_entries",{method:id?"PATCH":"POST",headers,body:JSON.stringify(record)});return NextResponse.json({ok:true});
 }catch{return reply("Save failed",503)}}

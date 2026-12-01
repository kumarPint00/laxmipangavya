import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { admin,env,sameOrigin } from "@/lib/server-db";
export async function POST(req:Request){try{
 if(!sameOrigin(req)||!await admin())return NextResponse.json({error:"Forbidden"},{status:403});
 const form=await req.formData();const f=form.get("file");
 const extensions:Record<string,string>={"image/jpeg":"jpg","image/png":"png","image/webp":"webp","image/gif":"gif"};
 if(!(f instanceof File)||!extensions[f.type]||f.size>4194304||f.size===0)return NextResponse.json({error:"Choose a JPEG, PNG, WEBP or GIF under 4 MB"},{status:400});
 const bytes=new Uint8Array(await f.arrayBuffer());
 const valid=f.type==="image/jpeg"?bytes[0]===255&&bytes[1]===216&&bytes[2]===255:f.type==="image/png"?bytes.slice(0,8).join(",")==="137,80,78,71,13,10,26,10":f.type==="image/gif"?new TextDecoder().decode(bytes.slice(0,6)).match(/^GIF8[79]a$/):new TextDecoder().decode(bytes.slice(0,4))==="RIFF"&&new TextDecoder().decode(bytes.slice(8,12))==="WEBP";
 if(!valid)return NextResponse.json({error:"Invalid image bytes"},{status:400});
 const key=env("SUPABASE_SERVICE_ROLE_KEY"),base=env("SUPABASE_URL").replace(/\/$/,""),path=randomUUID()+"."+extensions[f.type];
 const r=await fetch(base+"/storage/v1/object/clinic-media/"+path,{method:"POST",headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":f.type},body:bytes});
 if(!r.ok)return NextResponse.json({error:"Upload failed"},{status:503});
 return NextResponse.json({url:base+"/storage/v1/object/public/clinic-media/"+path});
 }catch{return NextResponse.json({error:"Upload unavailable"},{status:503})}}

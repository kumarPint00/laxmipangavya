import { NextResponse } from "next/server";
import { configured,emailPattern,limit,sameOrigin,supa } from "@/lib/server-db";
export async function POST(req:Request){try{
 if(!sameOrigin(req))return NextResponse.json({error:"Forbidden"},{status:403});
 if(!configured())return NextResponse.json({error:"Subscriptions temporarily unavailable"},{status:503});
 if(!await limit(req,"newsletter",6))return NextResponse.json({error:"Try again later"},{status:429});
 const b=await req.json(),email=typeof b.email==="string"?b.email.trim().toLowerCase():"";
 if(email.length>254||!emailPattern.test(email)||b.consent!==true)return NextResponse.json({error:"A valid email and consent are required"},{status:400});
 await supa("/rest/v1/subscribers?on_conflict=email",{method:"POST",headers:{Prefer:"resolution=ignore-duplicates"},body:JSON.stringify({email})});
 return NextResponse.json({message:"Subscription received"});
 }catch{return NextResponse.json({error:"Subscription unavailable"},{status:503})}}

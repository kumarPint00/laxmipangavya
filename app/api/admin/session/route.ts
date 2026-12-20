import { NextResponse } from "next/server";
import { admin,authRequest,configured,limit,sameOrigin,supa } from "@/lib/server-db";
export async function GET(){try{const user=await admin();return NextResponse.json({user,configured:configured()})}catch{return NextResponse.json({user:null,configured:configured()},{status:503})}}
export async function POST(req:Request){
 if(!sameOrigin(req))return NextResponse.json({error:"Forbidden"},{status:403});
 try{
 if(!configured())return NextResponse.json({error:"Admin setup is incomplete"},{status:503});
 if(!await limit(req,"login",12))return NextResponse.json({error:"Too many attempts"},{status:429});
 const b=await req.json();if(typeof b.email!=="string"||typeof b.password!=="string"||b.password.length>256)return NextResponse.json({error:"Invalid credentials"},{status:400});
 const r=await authRequest("token?grant_type=password",{method:"POST",body:JSON.stringify({email:b.email,password:b.password})});
 if(!r.ok)return NextResponse.json({error:"Invalid credentials"},{status:401});
 const s=await r.json();const rows=await supa("/rest/v1/admin_users?user_id=eq."+encodeURIComponent(s.user.id)+"&select=role");
 if(!rows?.length)return NextResponse.json({error:"Admin access required"},{status:403});
 const out=NextResponse.json({ok:true});out.cookies.set("clinic_session",s.access_token,{httpOnly:true,secure:process.env.NODE_ENV==="production",sameSite:"strict",path:"/",maxAge:Math.min(s.expires_in||3600,3600)});return out;
 }catch{return NextResponse.json({error:"Sign-in unavailable"},{status:503})}
}
export async function DELETE(req:Request){if(!sameOrigin(req))return NextResponse.json({error:"Forbidden"},{status:403});const out=NextResponse.json({ok:true});out.cookies.delete("clinic_session");return out}

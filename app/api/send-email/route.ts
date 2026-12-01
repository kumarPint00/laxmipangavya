import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { configured,emailPattern,limit,sameOrigin,supa } from "@/lib/server-db";
export async function POST(req:Request){
 if(!sameOrigin(req))return NextResponse.json({error:"Forbidden"},{status:403});
 try{
 if(!configured())return NextResponse.json({error:"Online enquiries are temporarily unavailable. Please call the clinic."},{status:503});
 if(!await limit(req,"enquiry",8))return NextResponse.json({error:"Too many requests. Please try later."},{status:429});
 const b=await req.json();const get=(key:string,max:number)=>typeof b[key]==="string"?b[key].trim().slice(0,max):"";
 const name=get("name",120),email=get("email",254),phone=get("phone",32),subject=get("subject",160).replace(/[\r\n]/g," "),message=get("message",3000);
 if(b.consent!==true||!name||!message||(!email&&!phone)||(email&&!emailPattern.test(email))||(phone&&!/^\+?[0-9 ()-]{7,32}$/.test(phone)))return NextResponse.json({error:"Provide consent, a name, valid contact details and message."},{status:400});
 const record={name,email:email||null,phone:phone||null,subject:subject||"General enquiry",message};
 await supa("/rest/v1/enquiries",{method:"POST",body:JSON.stringify(record)});
 if(process.env.EMAIL_USER&&process.env.EMAIL_PASS&&process.env.EMAIL_TO){
 try{await nodemailer.createTransport({service:"gmail",auth:{user:process.env.EMAIL_USER,pass:process.env.EMAIL_PASS},connectionTimeout:5000,greetingTimeout:5000,socketTimeout:5000}).sendMail({from:process.env.EMAIL_USER,to:process.env.EMAIL_TO,subject:"New clinic enquiry",text:"A new enquiry is available in your secure admin dashboard."})}catch{console.error("Internal notification delivery failed")}
 }
 return NextResponse.json({message:"Enquiry received"});
 }catch{return NextResponse.json({error:"Unable to receive enquiry. Please call the clinic."},{status:503})}
}

import { NextResponse } from "next/server";
import { published,configured } from "@/lib/server-db";
import { kinds,type Kind } from "@/lib/cms-types";
export async function GET(req:Request){try{const kind=new URL(req.url).searchParams.get("kind");if(kind&&!kinds.includes(kind as Kind))return NextResponse.json({error:"Unknown content"},{status:400});if(!configured())return NextResponse.json({configured:false,rows:[],content:{}});if(kind)return NextResponse.json({configured:true,rows:await published(kind as Kind)});const content=Object.fromEntries(await Promise.all(kinds.map(async k=>[k,await published(k)])));return NextResponse.json({configured:true,content})}catch{return NextResponse.json({error:"Content unavailable"},{status:503})}}

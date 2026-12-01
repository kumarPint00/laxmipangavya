import "server-only";
import type { Metadata } from "next";
import { published } from "./server-db";
export async function pageMetadata(path:string,title:string,description:string):Promise<Metadata>{
 const rows=await published("seo").catch(()=>[]);
 const record=rows.find(r=>r.data.path===path);
 const pageTitle=record?.title||title,pageDescription=record?.description||description;
 const keywords=typeof record?.data.keywords==="string"?record.data.keywords.split(",").map(s=>s.trim()).filter(Boolean):undefined;
 const canonical=process.env.SITE_URL?new URL(path,process.env.SITE_URL).toString():undefined;
 return {title:pageTitle,description:pageDescription,keywords,...(canonical?{alternates:{canonical}}:{}),openGraph:{title:pageTitle,description:pageDescription,...(canonical?{url:canonical}:{})}};
}
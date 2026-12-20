export const kinds = ["banners","products","conditions","benefits","testimonials","company","contact","seo","media"] as const;
export type Kind = typeof kinds[number];
export type Entry = {id:string;kind:Kind;title:string;description:string;image_url:string;data:Record<string,unknown>;published:boolean;sort_order:number;created_at:string;updated_at:string};
export const labels: Record<Kind,string> = {banners:"Banners",products:"Products",conditions:"Health conditions",benefits:"Ayurveda information",testimonials:"Testimonials",company:"Company information",contact:"Contact details",seo:"SEO metadata",media:"Media library"};

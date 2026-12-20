import ContactClient from "./ContactClient";import {pageMetadata} from "@/lib/seo";
export const dynamic="force-dynamic";
export async function generateMetadata(){return pageMetadata("/contact","Contact | Lakshmi Panchagavya","Contact the clinic or submit an enquiry.")}
export default function Page(){return <ContactClient/>}

import HomeClient from "./HomeClient";import {pageMetadata} from "@/lib/seo";
export const dynamic="force-dynamic";
export async function generateMetadata(){return pageMetadata("/","Lakshmi Panchagavya Ayurvedic Clinic","Clinic information and Ayurvedic wellness services in Hyderabad.")}
export default function Page(){return <HomeClient/>}

"use client";
import {useState,type FormEvent} from "react";
export default function EnquiryForm({newsletter=false}:{newsletter?:boolean}){
 const [status,setStatus]=useState(""),[busy,setBusy]=useState(false);
 async function submit(e:FormEvent<HTMLFormElement>){e.preventDefault();const form=e.currentTarget;const body=Object.fromEntries(new FormData(form));setBusy(true);setStatus("");try{const r=await fetch(newsletter?"/api/newsletter":"/api/send-email",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({...body,consent:body.consent==="on"})});const data=await r.json();setStatus(data.message||data.error||"Request failed");if(r.ok)form.reset()}catch{setStatus("Network error. Please try again.")}finally{setBusy(false)}}
 const input="w-full px-4 py-3 rounded-lg border border-amber-300 text-amber-950 bg-white";
 return <form onSubmit={submit} className="space-y-3 text-left max-w-xl mx-auto">
 {!newsletter&&<label className="block">Name<input className={input} name="name" required maxLength={120}/></label>}
 <label className="block">Email<input className={input} name="email" type="email" required maxLength={254}/></label>
 {!newsletter&&<><label className="block">Phone<input className={input} name="phone" type="tel" maxLength={32}/></label><label className="block">Message<textarea className={input} name="message" required maxLength={3000} rows={4}/></label><p className="text-sm">Please do not include medical records or sensitive health details.</p></>}
 <label className="flex items-start gap-2 text-sm"><input type="checkbox" name="consent" required/>I agree to the <a className="underline" href="/privacy">privacy notice</a>{newsletter?" and to receive wellness updates.":" and to be contacted about my enquiry."}</label>
 <button disabled={busy} className="bg-amber-900 text-white px-6 py-3 rounded-lg disabled:opacity-50">{busy?"Submitting…":newsletter?"Subscribe":"Send enquiry"}</button>
 <p role="status" className="text-sm">{status}</p></form>
}

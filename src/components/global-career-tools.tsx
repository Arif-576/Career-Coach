"use client";

import { FormEvent, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { BookOpen, BriefcaseBusiness, Home, LoaderCircle, Mic, MicOff, Send, Sparkles, X } from "lucide-react";
import { LanguagePicker, useLanguage } from "@/components/language-provider";

type Recognition = { lang:string; interimResults:boolean; onresult:((event:{results:ArrayLike<ArrayLike<{transcript:string}>>})=>void)|null; onerror:(()=>void)|null; onend:(()=>void)|null; start:()=>void; stop:()=>void };
type VoiceWindow = Window & { SpeechRecognition?:new()=>Recognition; webkitSpeechRecognition?:new()=>Recognition };
const voiceLocales:Record<string,string>={en:"en-IN",ta:"ta-IN",hi:"hi-IN",te:"te-IN",kn:"kn-IN",ml:"ml-IN"};

export function GlobalCareerTools() {
  const path=usePathname();
  const { language, t }=useLanguage();
  const lastTextTarget=useRef<HTMLInputElement|HTMLTextAreaElement|null>(null);
  const [recording,setRecording]=useState(false);
  const [voiceNotice,setVoiceNotice]=useState("");
  const [open,setOpen]=useState(false);
  const [question,setQuestion]=useState("");
  const [answer,setAnswer]=useState("");
  const [busy,setBusy]=useState(false);

  useEffect(()=>{
    const remember=(event:FocusEvent)=>{const target=event.target;if(target instanceof HTMLInputElement||target instanceof HTMLTextAreaElement)lastTextTarget.current=target};
    document.addEventListener("focusin",remember);
    return ()=>document.removeEventListener("focusin",remember);
  },[]);

  function dictate() {
    if(recording){setRecording(false);return}
    const view=window as VoiceWindow;
    const Constructor=view.SpeechRecognition||view.webkitSpeechRecognition;
    const target=lastTextTarget.current;
    if(!Constructor){setVoiceNotice("Voice typing isn’t available in this browser. Use the text field or try a recent Chrome or Edge.");return}
    if(!target||!target.isConnected||target.disabled||target.readOnly){setVoiceNotice("Tap a text field first, then use the microphone.");return}
    const recognition=new Constructor(); recognition.lang=voiceLocales[language]||"en-IN"; recognition.interimResults=false;
    recognition.onresult=(event)=>{
      const text=Array.from(event.results).map(row=>row[0].transcript).join(" ");
      const start=target.selectionStart??target.value.length, end=target.selectionEnd??target.value.length;
      const next=`${target.value.slice(0,start)}${start>0?" ":""}${text}${target.value.slice(end)}`;
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(target),"value")?.set?.call(target,next);
      target.dispatchEvent(new Event("input",{bubbles:true})); target.focus(); setRecording(false); setVoiceNotice("");
    };
    recognition.onerror=()=>{setRecording(false);setVoiceNotice("We couldn’t hear that. Check microphone permission and try again.")};
    recognition.onend=()=>setRecording(false);
    setRecording(true);setVoiceNotice("");recognition.start();
  }

  async function ask(event:FormEvent) {
    event.preventDefault(); if(!question.trim()||busy)return;
    setBusy(true);setAnswer("");
    try {
      const response=await fetch(`/api/coach?page=${encodeURIComponent(path)}`,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({mode:"coach",tone:"coach",input:question.trim()})});
      const data=await response.json(); if(!response.ok)throw new Error(data.error||"Nova couldn’t reply right now.");
      setAnswer(data.result.response||"Let’s choose one useful next step.");
    } catch(error){setAnswer(error instanceof Error?error.message:"Nova couldn’t reply right now. Try again.");}
    finally{setBusy(false)}
  }

  return <>
    <div className="global-career-tools"><LanguagePicker/><button className={`global-mic ${recording?"is-recording":""}`} type="button" onClick={dictate} aria-label={recording?"Stop voice input":"Speak into the focused text field"} title={t("Voice input")}>{recording?<MicOff size={16}/>:<Mic size={16}/>}<span>{recording?t("Listening…"):t("Voice")}</span></button></div>
    {voiceNotice&&<div className="voice-notice" role="status">{voiceNotice}<button type="button" onClick={()=>setVoiceNotice("")} aria-label="Dismiss"><X size={14}/></button></div>}
    <button className="nova-float" type="button" onClick={()=>setOpen(value=>!value)} aria-expanded={open}><Sparkles size={18}/><span>{t("Ask Nova")}</span></button>
    {open&&<section className="nova-popover" role="dialog" aria-label="Nova career mentor">
      <header><span className="nova-pop-icon"><Sparkles size={16}/></span><div><b>Nova</b><small>{t("Here to help with this page")}</small></div><button type="button" onClick={()=>setOpen(false)} aria-label={t("Close")}><X size={17}/></button></header>
      <div className="nova-prompts"><button type="button" onClick={()=>setQuestion(t("Help me choose one useful next step for this week."))}>{t("Plan my week")}</button><button type="button" onClick={()=>setQuestion(t("Explain what I can do on this page."))}>{t("Explain this page")}</button></div>
      {answer&&<p className="nova-answer" aria-live="polite">{answer}</p>}
      <form onSubmit={ask}><label className="sr-only" htmlFor="nova-global-question">{t("Ask Nova")}</label><textarea id="nova-global-question" rows={3} maxLength={4000} value={question} onChange={event=>setQuestion(event.target.value)} placeholder={t("What are you working toward?")}/><div><small>{t("Nova uses your saved career context.")}</small><button type="submit" disabled={busy||!question.trim()} aria-label={t("Send")}>{busy?<LoaderCircle size={16} className="spin"/>:<Send size={16}/>}</button></div></form>
    </section>}
    <nav className="mobile-career-nav" aria-label={t("Quick navigation")}><Link href="/dashboard"><Home size={18}/><span>{t("Home")}</span></Link><Link href="/applications"><BriefcaseBusiness size={18}/><span>{t("Jobs")}</span></Link><button type="button" onClick={()=>setOpen(true)}><Sparkles size={18}/><span>{t("Ask Nova")}</span></button><Link href="/learning"><BookOpen size={18}/><span>{t("Learn")}</span></Link></nav>
  </>;
}

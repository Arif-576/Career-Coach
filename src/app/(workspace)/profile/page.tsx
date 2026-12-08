"use client";
import { useCallback, useEffect, useState } from "react";
import { ArrowRight, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { AccountActions } from "@/components/account-actions";
import { ThemePicker, useLanguage } from "@/components/language-provider";

type Profile = { name: string; age: string; country: string; education: string; currentRole: string; experience: string; dreamCareer: string; skills: string; interests: string; weeklyHours: number };
const emptyProfile: Profile = { name: "", age: "", country: "", education: "", currentRole: "", experience: "", dreamCareer: "", skills: "", interests: "", weeklyHours: 5 };

export default function Profile() {
  const [form, setForm] = useState<Profile>(emptyProfile);
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const load = useCallback(async () => {
    setLoading(true); setError("");
    try {
      const response = await fetch("/api/profile");
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not load your profile.");
      const p = data.profile;
      if (p) setForm({ name: p.display_name || "", age: p.age == null ? "" : String(p.age), country: p.country || "", education: p.education || "", currentRole: p.current_role || "", experience: p.experience || "", dreamCareer: p.dream_career || "", skills: (Array.isArray(p.skills) ? p.skills : []).join(", "), interests: (Array.isArray(p.interests) ? p.interests : []).join(", "), weeklyHours: p.weekly_hours || 5 });
    } catch { setError("We couldn’t load your profile. Check your connection and try again."); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { void load(); }, [load]);
  function change(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) { setForm(current => ({ ...current, [e.target.name]: e.target.value })); }
  async function save(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); setBusy(true); setMessage(""); setError("");
    try {
      const response = await fetch("/api/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, name: form.name.trim(), dreamCareer: form.dreamCareer.trim(), age: form.age ? Number(form.age) : null, skills: form.skills.split(",").map(x => x.trim()).filter(Boolean), interests: form.interests.split(",").map(x => x.trim()).filter(Boolean), weeklyHours: Number(form.weeklyHours) }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not save your profile.");
      setMessage("Your profile is up to date.");
    } catch (e) { setError(e instanceof Error && e.message ? e.message : "We couldn’t save your profile. Check your connection and try again."); }
    finally { setBusy(false); }
  }
  const fields: { label: string; name: keyof Profile; type?: string }[] = [{label:"Name",name:"name"},{label:"Age",name:"age",type:"number"},{label:"Country",name:"country"},{label:"Education",name:"education"},{label:"Current role",name:"currentRole"},{label:"Experience",name:"experience"},{label:"Dream career",name:"dreamCareer"},{label:"Skills, separated by commas",name:"skills"},{label:"Interests, separated by commas",name:"interests"}];
  return <div className="page-wrap"><header className="topbar"><div className="crumb">CAREERNOVA <span>›</span> PROFILE &amp; PREFERENCES</div></header><section className="tool-intro profile-intro"><div className="eyebrow">YOUR PROFILE</div><h1>Your context, your call.</h1><p>Keep Nova’s guidance grounded in who you are and where you want to go.</p></section><section className="tool-card profile-card"><h2>Career context</h2>{loading ? <div className="loading-state" role="status"><LoaderCircle className="spin"/> Loading your profile…</div> : <form onSubmit={save}><div className="profile-form-grid">{fields.map(({label,name,type})=><label className="field" key={name}>{label}<input name={name} type={type||"text"} value={form[name]} onChange={change} required={name==="name"||name==="dreamCareer"} min={name==="age"?13:undefined} max={name==="age"?120:undefined} maxLength={typeof form[name]==="string"?name==="skills"||name==="interests"?3000:200:undefined}/></label>)}<label className="field">Hours per week<input name="weeklyHours" type="number" min={1} max={60} value={form.weeklyHours} onChange={change} required/></label></div>{error&&<p className="form-error" role="alert">{error}<button type="button" className="button button-secondary" onClick={load}>Reload profile</button></p>}{message&&<p className="profile-message" role="status">{message}</p>}<button className="button button-primary tool-submit" type="submit" disabled={busy||!form.name.trim()||!form.dreamCareer.trim()}>{busy?<><LoaderCircle className="spin" size={15}/> Saving…</>:<>Save profile <ArrowRight size={14}/></>}</button></form>}</section><section className="tool-card resume-settings-card"><h2>Resume</h2><p>Upload or update a resume in Resume Studio. Nova can use it to tailor your career plan and role reviews.</p><Link className="button button-secondary" href="/resume">Open Resume Studio <ArrowRight size={14}/></Link></section><ProfilePreferences/><AccountActions/></div>;
}

function ProfilePreferences(){
 const {language}=useLanguage();
 const [prefs,setPrefs]=useState({dailyPlan:true,weeklyReview:true,useCareerMemory:true});
 const [error,setError]=useState("");
 useEffect(()=>{fetch("/api/profile").then(r=>r.json()).then(d=>{const p=d.profile;if(p)setPrefs({dailyPlan:p.notification_preferences?.dailyPlan!==false,weeklyReview:p.notification_preferences?.weeklyReview!==false,useCareerMemory:p.privacy_preferences?.useCareerMemory!==false})}).catch(()=>setError("Settings could not be loaded."))},[]);
 async function update(key:"dailyPlan"|"weeklyReview"|"useCareerMemory",value:boolean){const next={...prefs,[key]:value};setPrefs(next);setError("");const body=key==="useCareerMemory"?{privacyPreferences:{useCareerMemory:value}}:{notificationPreferences:{dailyPlan:next.dailyPlan,weeklyReview:next.weeklyReview}};try{const r=await fetch("/api/profile",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});if(!r.ok)throw Error();}catch{setPrefs(prefs);setError("Could not save that setting. Please try again.")}}
 return <section className="tool-card profile-preferences"><h2>Preferences</h2><div className="profile-preference-grid"><ThemePicker/><div className="field"><span>Language</span><p>Current language: {language.toUpperCase()}. Use the selector in the top bar to change it.</p></div></div><h3>Home reminders</h3><label className="preference-toggle"><span><b>Daily plan</b><small>Show your next career actions on Home.</small></span><input type="checkbox" checked={prefs.dailyPlan} onChange={e=>void update("dailyPlan",e.target.checked)}/></label><label className="preference-toggle"><span><b>Weekly review</b><small>Show your progress summary on Home.</small></span><input type="checkbox" checked={prefs.weeklyReview} onChange={e=>void update("weeklyReview",e.target.checked)}/></label><h3>Privacy</h3><label className="preference-toggle"><span><b>Use saved career memories in AI feedback</b><small>When off, Nova won’t send your saved stories and notes to interview feedback or application-prep prompts. Profile details still help personalize the plan.</small></span><input type="checkbox" checked={prefs.useCareerMemory} onChange={e=>void update("useCareerMemory",e.target.checked)}/></label>{error&&<p role="alert" className="form-error">{error}</p>}</section>
}

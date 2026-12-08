"use client";

import { FormEvent, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, BriefcaseBusiness, Check, LoaderCircle, Mic, Sparkles, UploadCloud } from "lucide-react";
import { useLanguage } from "@/components/language-provider";

type Plan = {
  profile: { currentRole: string; careerGoal: string; country: string; education: string; experience: string; skills: string[]; interests: string[] };
  analysis: { summary: string; careerReadiness: number; skillsScore: number; strengths: string[]; gaps: string[]; opportunities: string[]; risks: string[]; actions: { title: string; reason: string; priority: string }[]; salaryOutlook: string };
  matches: { matches: { title: string; score: number; salary: string; difficulty: string; skills: string[]; description: string }[] };
  roadmap: { goal: string; horizon: string; firstStep: string; milestones: { title: string; period: string; why: string; tasks: { title: string; description: string; minutes: number; deliverable: string }[] }[] };
  courses: { title: string; provider: string; url: string; skill: string; cost: string; why: string }[];
};

type Recognition = { lang: string; interimResults: boolean; onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start: () => void; };
type VoiceWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
const localeTag: Record<string, string> = { en:"en-IN",ta:"ta-IN",hi:"hi-IN",te:"te-IN",kn:"kn-IN",ml:"ml-IN" };

export function GuidedOnboarding() {
  const { language, t } = useLanguage();
  const [name, setName] = useState("");
  const [goal, setGoal] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [listening, setListening] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [plan, setPlan] = useState<Plan | null>(null);
  const goalRef = useRef<HTMLTextAreaElement>(null);

  function startVoice() {
    const view = window as VoiceWindow;
    const Constructor = view.SpeechRecognition || view.webkitSpeechRecognition;
    if (!Constructor) { setError("Voice typing is not available in this browser. You can type here or upload your resume."); return; }
    const recognition = new Constructor();
    recognition.lang = localeTag[language] || "en-IN";
    recognition.interimResults = false;
    recognition.onresult = (event) => setGoal((current) => [current.trim(), ...Array.from(event.results).map((r) => r[0].transcript)].filter(Boolean).join(" "));
    recognition.onerror = () => { setListening(false); setError("We couldn’t hear that. Check microphone access, then try again."); };
    recognition.onend = () => setListening(false);
    goalRef.current?.focus(); setError(""); setListening(true); recognition.start();
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file && goal.trim().length < 20) { setError("Upload a resume or tell Nova a little about the work you want to do."); return; }
    setBusy(true); setError(""); setPlan(null);
    try {
      const data = new FormData();
      if (file) data.append("resume", file);
      data.append("voiceGoal", goal);
      data.append("name", name);
      data.append("language", language);
      const response = await fetch("/api/onboarding", { method: "POST", body: data });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Nova couldn’t build your plan yet.");
      setPlan(result.plan as Plan);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (value) { setError(value instanceof Error ? value.message : "Nova couldn’t finish your plan. Try again."); }
    finally { setBusy(false); }
  }

  if (plan) return <main className="guided-onboarding plan-results">
    <header className="guided-header"><Link className="brand" href="/dashboard"><span className="brand-mark">c</span>careernova<span className="brand-ai">AI</span></Link><span className="private-note"><Check size={13}/> Your plan is private</span></header>
    <section className="plan-welcome"><div className="eyebrow"><Sparkles size={14}/> NOVA CAREER BRIEF</div><h1>{t("Your career snapshot")}</h1><p>{plan.analysis.summary}</p><div className="plan-score"><strong>{plan.analysis.careerReadiness}</strong><span>/100 · Career readiness</span><span className="score-note">A starting signal, not a hiring prediction</span></div></section>
    <div className="plan-grid">
      <section className="plan-card"><div className="plan-card-title"><BriefcaseBusiness size={17}/><h2>{t("Top career paths")}</h2></div>{plan.matches.matches.length ? plan.matches.matches.slice(0,3).map((role)=><article className="plan-role" key={role.title}><div><b>{role.title}</b><small>{role.difficulty} · {role.score}% evidence alignment</small><p>{role.description}</p></div><Link aria-label={`Explore ${role.title} roles`} href={`/applications?role=${encodeURIComponent(role.title)}`}><ArrowRight size={15}/></Link></article>) : <p>We need another conversation to narrow down roles.</p>}</section>
      <section className="plan-card"><div className="plan-card-title"><Sparkles size={17}/><h2>{t("Skills to build")}</h2></div><ul className="plan-list">{plan.analysis.gaps.slice(0,5).map((gap)=><li key={gap}>{gap}</li>)}</ul><h3>What you already bring</h3><div className="skill-pills">{plan.analysis.strengths.slice(0,5).map((skill)=><span key={skill}>{skill}</span>)}</div></section>
      <section className="plan-card roadmap-result"><div className="plan-card-title"><Check size={17}/><h2>{t("Your 90-day roadmap")}</h2></div><div className="plan-first-step"><small>FIRST STEP</small><b>{plan.roadmap.firstStep}</b></div>{plan.roadmap.milestones.slice(0,4).map((milestone)=><article className="plan-milestone" key={milestone.title}><span>{milestone.period}</span><div><b>{milestone.title}</b><p>{milestone.why}</p>{milestone.tasks.slice(0,2).map((task)=><small key={task.title}>{task.title} · {task.minutes} min</small>)}</div></article>)}</section>
      <section className="plan-card"><div className="plan-card-title"><BookOpen size={17}/><h2>{t("Recommended learning")}</h2></div>{plan.courses.length ? plan.courses.slice(0,4).map((course)=><a className="plan-course" href={course.url} target="_blank" rel="noreferrer" key={course.title}><div><b>{course.title}</b><small>{course.provider} · {course.cost} · {course.skill}</small><p>{course.why}</p></div><ArrowRight size={14}/></a>) : <p>Nova didn’t find a course it could confidently recommend yet. Explore the learning library for now.</p>}<Link className="quiet-link" href="/learning">Browse all learning <ArrowRight size={13}/></Link></section>
    </div>
    <section className="plan-outlook"><b>Salary outlook</b><p>{plan.analysis.salaryOutlook}</p><small>Directional context only. Validate against current local job listings.</small></section>
    <Link className="button button-primary button-large plan-continue" href="/dashboard">Go to my career home <ArrowRight size={15}/></Link>
  </main>;

  return <main className="guided-onboarding">
    <header className="guided-header"><Link className="brand" href="/"><span className="brand-mark">c</span>careernova<span className="brand-ai">AI</span></Link><span className="private-note"><Check size={13}/> Private by default</span></header>
    <section className="guided-hero"><span className="nova-orb"><Sparkles size={21}/></span><div className="eyebrow">YOUR CAREER, WITH NOVA</div><h1>{t("Your career, made clearer")}</h1><p>{t("Start with a resume or tell Nova what you want next.")}</p></section>
    <form className="guided-card" onSubmit={submit}>
      <label className="field">{t("What should we call you? (optional)")}<input value={name} onChange={(event)=>setName(event.target.value)} maxLength={100} placeholder="Your name"/></label>
      <label className="field">{t("What would you like to do next?")}<textarea ref={goalRef} value={goal} onChange={(event)=>setGoal(event.target.value)} maxLength={5000} rows={4} placeholder="I’m studying biology and exploring health technology roles. I like helping people and solving problems…"/></label>
      <button className={`voice-prompt ${listening?"is-listening":""}`} type="button" onClick={startVoice}><Mic size={16}/>{listening?t("Listening…"):"Speak instead of type"}</button>
      <div className="upload-or"><span>OR</span></div>
      <label className="resume-drop"><UploadCloud size={20}/><b>{file ? file.name : t("Upload your resume")}</b><small>PDF or text · up to 4 MB · processed for your plan, not saved as a file</small><input type="file" accept=".pdf,.txt,.md,text/plain,application/pdf" onChange={(event)=>setFile(event.target.files?.[0] || null)}/></label>
      <p className="resume-privacy-note">Nova sends extracted resume text to its AI service to create your plan. Your uploaded file is not stored by CareerNova; the profile and plan details are saved to your account.</p>
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="button button-primary button-large guided-submit" type="submit" disabled={busy}>{busy?<><LoaderCircle className="spin" size={16}/> Nova is mapping your next steps…</>:<><Sparkles size={15}/>{t("Build my career plan")}<ArrowRight size={15}/></>}</button>
      <p className="guided-time">Usually under a minute. You can edit anything Nova suggests.</p>
    </form>
  </main>;
}

"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Check, Clock3, LoaderCircle, Sparkles, TrendingUp } from "lucide-react";

type Mission = { id:string; title:string; rationale:string; action_href:string; estimated_minutes:number; status:"pending"|"completed"|"skipped" };
type Report = { summary:string; rolesAdded:number; stageChanges:number; fitReviews:number; missionsCompleted:number; actionsLogged:number; previousWeekActions:number };
export function DailyLoop() {
  const [missions,setMissions]=useState<Mission[]>([]);
  const [report,setReport]=useState<Report|null>(null);
  const [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState<string|null>(null);
  const [error,setError]=useState("");
  const [preferences,setPreferences]=useState({dailyPlan:true,weeklyReview:true});
  const load=useCallback(async()=>{
    setLoading(true);setError("");
    try {
      const [missionResponse,reportResponse,profileResponse]=await Promise.all([fetch("/api/missions"),fetch("/api/weekly-report"),fetch("/api/profile")]);
      const [missionData,reportData,profileData]=await Promise.all([missionResponse.json(),reportResponse.json(),profileResponse.json()]);
      if(!missionResponse.ok)throw Error(missionData.error);
      if(!reportResponse.ok)throw Error(reportData.error);
      setMissions(Array.isArray(missionData.missions)?missionData.missions:[]);
      setReport(reportData.report);
      if(profileResponse.ok&&profileData.profile?.notification_preferences)setPreferences({...preferences,...profileData.profile.notification_preferences});
    } catch { setError("We couldn’t load your progress. Check your connection and try again."); }
    finally { setLoading(false); }
  },[]);
  useEffect(()=>{void load()},[load]);
  async function update(mission:Mission,status:"completed"|"skipped") {
    setBusy(mission.id);setError("");
    try {
      const response=await fetch("/api/missions",{method:"PATCH",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:mission.id,status})});
      const data=await response.json();if(!response.ok)throw Error(data.error);
      setMissions((current)=>current.map((item)=>item.id===mission.id?data.mission:item));
      if(status==="completed"){const weekly=await fetch("/api/weekly-report");const weeklyData=await weekly.json();if(weekly.ok)setReport(weeklyData.report);}
    } catch(value) { setError(value instanceof Error?value.message:"Could not update this action."); }
    finally { setBusy(null); }
  }
  return <section className="daily-loop">
    {preferences.dailyPlan&&<div className="daily-panel">
      <div className="daily-heading"><div><div className="eyebrow"><Sparkles size={12}/> TODAY’S CAREER PLAN</div><h2>Small moves. Real momentum.</h2></div><span className="mission-count">{missions.filter((mission)=>mission.status==="completed").length}/{missions.length} complete</span></div>
      {loading?<div className="daily-loading"><LoaderCircle className="spin" size={15}/> Finding your next moves…</div>:<div className="mission-list">
        {missions.map((mission)=><article className={`mission-row ${mission.status}`} key={mission.id}>
          <button aria-label={`${mission.status==="completed"?"Mark incomplete":"Complete"}: ${mission.title}`} className={`mission-check ${mission.status==="completed"?"done":""}`} onClick={()=>void update(mission,mission.status==="completed"?"skipped":"completed")} disabled={busy===mission.id}>{busy===mission.id?<LoaderCircle className="spin" size={13}/>:mission.status==="completed"?<Check size={13}/>:null}</button>
          <div className="mission-content"><b>{mission.title}</b><p>{mission.rationale}</p><span><Clock3 size={11}/>{mission.estimated_minutes} min</span></div>
          <Link href={mission.action_href} className="mission-open" aria-label={`Open ${mission.title}`}><ArrowRight size={14}/></Link>
        </article>)}
        {!missions.length&&<p className="daily-loading">Add one target role and Nova can suggest a useful next action.</p>}
      </div>}
      {error&&<div><p className="form-error" role="alert">{error}</p><button className="button button-secondary" onClick={()=>void load()} disabled={loading}>Try again</button></div>}
    </div>}
    {preferences.weeklyReview&&<div className="weekly-panel"><div className="weekly-top"><span className="weekly-icon"><TrendingUp size={16}/></span><span className="eyebrow">WEEKLY SEARCH REVIEW</span></div>
      {report&&<><h3>{report.summary}</h3><div className="weekly-stats"><Stat value={report.rolesAdded} label="roles added"/><Stat value={report.stageChanges} label="stage moves"/><Stat value={report.fitReviews} label="fit reviews"/><Stat value={report.missionsCompleted} label="actions done"/></div><div className="weekly-compare">{report.actionsLogged===0?"Start with one useful step this week.":`${report.actionsLogged} actions this week · ${report.previousWeekActions} last week`}</div></>}
    </div>}
  </section>;
}
function Stat({value,label}:{value:number;label:string}){return <div><b>{value}</b><span>{label}</span></div>}

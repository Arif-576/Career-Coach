"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { LucideIcon } from "lucide-react";
import { LayoutDashboard, Compass, Map, FileText, Mic2, Target, BookOpen, Settings, Sparkles, Menu, X, UserRound, BriefcaseBusiness, BarChart3, HeartPulse, Users, Trophy, ChevronDown } from "lucide-react";
import { useLanguage } from "@/components/language-provider";

const primaryLinks = [
  { href:"/dashboard", label:"Overview", icon:LayoutDashboard },
  { href:"/applications", label:"Job search", icon:BriefcaseBusiness },
  { href:"/insights", label:"Search analytics", icon:BarChart3 },
  { href:"/interview-intelligence", label:"Interview intelligence", icon:Mic2 },
  { href:"/network", label:"Network", icon:Users },
  { href:"/outcomes", label:"Offers & outcomes", icon:Trophy },
];
const toolLinks = [
  { href:"/career-os", label:"Career memory", icon:HeartPulse },
  { href:"/career", label:"Career explorer", icon:Compass },
  { href:"/roadmap", label:"My roadmap", icon:Map },
  { href:"/resume", label:"Resume studio", icon:FileText },
  { href:"/interview", label:"Interview practice", icon:Mic2 },
  { href:"/goals", label:"Goals & progress", icon:Target },
  { href:"/learning", label:"Learning library", icon:BookOpen },
];
type NavItem = { href:string; label:string; icon:LucideIcon };
function NavLink({ item, path, onNavigate }: { item:NavItem; path:string; onNavigate:()=>void }) {
  const { t } = useLanguage();
  return <Link onClick={onNavigate} href={item.href} className={`side-link ${path===item.href?"active":""}`} aria-current={path===item.href?"page":undefined}><item.icon size={17}/>{t(item.label)}</Link>;
}

export function Sidebar() {
  const path=usePathname(), [open,setOpen]=useState(false), moreActive=toolLinks.some((item)=>path===item.href), {t}=useLanguage();
  function close(){setOpen(false)}
  return <>
    <button className="mobile-menu" onClick={()=>setOpen(!open)} aria-label={open?t("Close navigation"):t("Open navigation")} aria-expanded={open} aria-controls="workspace-sidebar">{open?<X/>:<Menu/>}</button>
    {open&&<button className="sidebar-scrim" aria-label={t("Close navigation")} onClick={close}/>}
    <aside id="workspace-sidebar" className={`sidebar ${open?"sidebar-open":""}`}>
      <Link href="/dashboard" className="brand side-brand" onClick={close}><span className="brand-mark">c</span>careernova<span className="brand-ai">AI</span></Link>
      <button className="sidebar-close" onClick={close} aria-label={t("Close navigation")}><X size={16}/></button>
      <div className="side-workspace"><div className="workspace-avatar">C</div><div><b>{t("Your career workspace")}</b><small>{t("Private workspace")}</small></div></div>
      <div className="side-caption">{t("WORKSPACE")}</div>
      <nav aria-label={t("Main navigation")}>
        {primaryLinks.map((item)=><NavLink key={item.href} item={item} path={path} onNavigate={close}/>)}
        <details className="side-tools" open={moreActive||undefined}><summary>{t("Career tools")}<ChevronDown size={14}/></summary><div>{toolLinks.map((item)=><NavLink key={item.href} item={item} path={path} onNavigate={close}/>)}</div></details>
      </nav>
      <div className="side-bottom">
        <div className="nova-card"><div className="nova-spark"><Sparkles size={14}/></div><b>{t("One useful step at a time.")}</b><p>{t("Your next job-search action is ready when you are.")}</p><Link href="/dashboard" onClick={close}>{t("See today’s plan")} <span>→</span></Link></div>
        <Link onClick={close} className={`side-link ${path==="/profile"?"active":""}`} href="/profile"><Settings size={16}/>{t("Settings")}</Link>
        <Link onClick={close} href="/profile" className="side-user"><div className="user-avatar"><UserRound size={15}/></div><div><b>{t("Profile & settings")}</b><small>{t("Manage your details")}</small></div></Link>
      </div>
    </aside>
  </>;
}

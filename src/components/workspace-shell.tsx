"use client";
import {usePathname} from "next/navigation";
import {Sidebar} from "@/components/sidebar";
import {ProductAnalytics} from "@/components/product-analytics";

export function WorkspaceShell({children}:{children:React.ReactNode}){
  const pathname=usePathname();
  if(pathname==="/onboarding")return <><ProductAnalytics/>{children}</>;
  return <div className="workspace"><ProductAnalytics/><Sidebar/><main className="workspace-main">{children}</main></div>;
}

"use client";

import { usePathname } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { ProductAnalytics } from "@/components/product-analytics";
import { GlobalCareerTools } from "@/components/global-career-tools";

export function WorkspaceShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname === "/onboarding") {
    return <><ProductAnalytics /><GlobalCareerTools />{children}</>;
  }
  return <div className="workspace">
    <ProductAnalytics />
    <Sidebar />
    <main className="workspace-main">{children}</main>
    <GlobalCareerTools />
  </div>;
}

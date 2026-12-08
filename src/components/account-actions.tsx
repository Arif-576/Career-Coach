"use client";

import { useState } from "react";
import { Download, LoaderCircle, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";

export function AccountActions() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function deleteAccount() {
    const typed = window.prompt("This permanently deletes your CareerNova account and saved career data. Type DELETE to continue.");
    if (typed !== "DELETE") return;
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/account", { method: "DELETE" });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Account deletion could not be completed.");
      localStorage.removeItem("careernova-language");
      localStorage.removeItem("careernova-theme");
      router.replace("/sign-in?account=deleted");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Account deletion failed. Please try again."); }
    finally { setBusy(false); }
  }

  return <section className="account-actions-card"><div><h2>Account and data</h2><p>Keep a copy of your information or permanently remove your account.</p></div><div className="account-action-buttons"><a className="button button-secondary" href="/api/account"><Download size={15}/> Export my data</a><button className="button account-delete-button" type="button" onClick={() => void deleteAccount()} disabled={busy}>{busy ? <LoaderCircle size={15} className="spin"/> : <Trash2 size={15}/>} Delete account</button></div>{message && <p role="alert" className="form-error">{message}</p>}</section>;
}

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import AuthActions from "@/components/auth-actions";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api";
type Application = {
  id: number; businessName: string; description: string | null; contactPhone: string;
  businessAddress: string; status: "PENDING" | "APPROVED" | "REJECTED";
  reviewNotes: string | null; createdAt: string; applicantName: string;
  applicantEmail: string | null; applicantPhone: string | null;
};

export default function AdminApplicationsPage() {
  const [items, setItems] = useState<Application[]>([]);
  const [error, setError] = useState("");
  const [notes, setNotes] = useState<Record<number, string>>({});
  const [busy, setBusy] = useState<number | null>(null);

  async function request(path: string, options: RequestInit = {}) {
    const token = sessionStorage.getItem("foodx_access_token");
    if (!token) { window.location.href = "/login"; throw new Error("Please log in with an administrator account."); }
    const response = await fetch(`${API}${path}`, { ...options, headers: {
      "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...options.headers,
    }});
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(data.message || "Request failed.");
    return data;
  }

  async function load() {
    try { setItems(await request("/restaurants/admin/applications")); }
    catch (e) { setError(e instanceof Error ? e.message : "Unable to load applications."); }
  }

  async function review(item: Application, status: "APPROVED" | "REJECTED") {
    if (status === "APPROVED" && !window.confirm(`Approve ${item.businessName} and create its restaurant listing?`)) return;
    setBusy(item.id); setError("");
    try {
      await request(`/restaurants/admin/applications/${item.id}/review`, {
        method: "PATCH", body: JSON.stringify({ status, reviewNotes: notes[item.id] ?? "" }),
      });
      await load();
    } catch (e) { setError(e instanceof Error ? e.message : "Unable to review application."); }
    finally { setBusy(null); }
  }

  useEffect(() => { void load(); }, []);

  return <main className="min-h-screen bg-[#f5f4f1] px-5 py-10">
    <div className="mx-auto max-w-5xl">
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-black/5 bg-[#f5f4f1]/95 py-4 backdrop-blur"><Link href="/" className="text-2xl font-black">food<span className="text-orange-600">x</span></Link><div className="flex items-center gap-5"><span className="text-sm font-semibold text-neutral-500">Administration</span><AuthActions compact /></div></header>
      <p className="mt-14 text-xs font-bold uppercase tracking-[.2em] text-orange-700">Vendor onboarding</p>
      <h1 className="mt-3 text-3xl font-black tracking-tight">Restaurant applications</h1>
      <p className="mt-2 text-neutral-500">Review applicants before their restaurants become visible on FoodX.</p>
      {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error}</p>}
      <div className="mt-8 space-y-4">
        {items.length === 0 ? <div className="rounded-2xl bg-white p-8 text-neutral-500">No applications found, or the list could not be loaded.</div> : items.map(item => <article key={item.id} className="rounded-2xl border border-black/5 bg-white p-7 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="text-xl font-extrabold">{item.businessName}</h2><p className="mt-1 text-sm text-neutral-500">Applicant: {item.applicantName} · {item.applicantEmail || item.applicantPhone || "No contact"}</p></div><span className={`rounded-full px-3 py-1 text-xs font-bold ${item.status === "PENDING" ? "bg-amber-50 text-amber-800" : item.status === "APPROVED" ? "bg-green-50 text-green-800" : "bg-red-50 text-red-700"}`}>{item.status}</span></div>
          <p className="mt-4 text-sm leading-6 text-neutral-700">{item.description || "No business description provided."}</p>
          <p className="mt-2 text-sm"><strong>Phone:</strong> {item.contactPhone}</p><p className="mt-1 text-sm"><strong>Address:</strong> {item.businessAddress}</p>
          {item.status === "PENDING" ? <><label className="mt-5 block text-sm font-semibold">Review notes (optional)<textarea value={notes[item.id] ?? ""} onChange={e=>setNotes(current=>({...current,[item.id]:e.target.value}))} rows={2} className="mt-2 w-full rounded-xl border border-neutral-200 p-3 font-normal" /></label><div className="mt-4 flex flex-wrap gap-3"><button disabled={busy === item.id} onClick={()=>void review(item,"APPROVED")} className="rounded-full bg-green-700 px-5 py-2.5 text-sm font-bold text-white disabled:opacity-50">Approve & create restaurant</button><button disabled={busy === item.id} onClick={()=>void review(item,"REJECTED")} className="rounded-full border border-red-200 px-5 py-2.5 text-sm font-bold text-red-700 disabled:opacity-50">Reject</button></div></> : item.reviewNotes && <p className="mt-4 rounded-xl bg-neutral-50 p-3 text-sm text-neutral-600">Review notes: {item.reviewNotes}</p>}
        </article>)}
      </div>
    </div>
  </main>;
}

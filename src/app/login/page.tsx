"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api";

export default function LoginPage() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  useEffect(() => {
    let active = true;
    const token = sessionStorage.getItem("foodx_access_token");
    if (!token) { setCheckingSession(false); return; }
    async function validateSession() {
      try {
        const response = await fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } });
        if (!response.ok) throw new Error("Session expired");
        const profile = await response.json();
        if (profile?.role === "ADMIN") {
          window.location.replace("/admin/applications");
          return;
        }
        const vendorResponse = await fetch(`${API}/vendor/dashboard`, { headers: { Authorization: `Bearer ${token}` } });
        window.location.replace(vendorResponse.ok ? "/vendor/dashboard" : "/");
      } catch {
        sessionStorage.removeItem("foodx_access_token");
        if (active) setCheckingSession(false);
      }
    }
    void validateSession();
    return () => { active = false; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to log in.");
      sessionStorage.setItem("foodx_access_token", data.accessToken);
      const profileResponse = await fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${data.accessToken}` } });
      const profile = profileResponse.ok ? await profileResponse.json() : null;
      if (profile?.role === "ADMIN") {
        window.location.href = "/admin/applications";
      } else {
        const vendorResponse = await fetch(`${API}/vendor/dashboard`, {
          headers: { Authorization: `Bearer ${data.accessToken}` },
        });
        window.location.href = vendorResponse.ok ? "/vendor/dashboard" : "/";
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[radial-gradient(ellipse_at_top_left,_#fff1e9,_#f5f4f1_55%)] px-5 py-12">
      <section className="w-full max-w-md rounded-[2rem] border border-black/5 bg-white p-9 shadow-[0_24px_80px_-36px_rgba(25,23,20,.28)] sm:p-10">
        <Link href="/" className="text-2xl font-black tracking-tight">food<span className="text-orange-600">x</span></Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[.2em] text-orange-700">Good to have you back</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Log in to FoodX.</h1>
        <p className="mt-2 text-sm leading-6 text-neutral-500">Use the email address or phone number linked to your account.</p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          <label className="block text-sm font-semibold">Email or phone number<input required value={identifier} onChange={e=>setIdentifier(e.target.value)} className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal outline-none focus:border-orange-500" /></label>
          <label className="block text-sm font-semibold">Password<input required type="password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal outline-none focus:border-orange-500" /></label>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <button disabled={loading} className="w-full rounded-full bg-neutral-950 px-5 py-3.5 font-bold text-white transition hover:bg-orange-700 disabled:opacity-60">{loading ? "Signing in…" : "Log in"}</button>
        </form>
        <p className="mt-6 text-center text-sm text-neutral-500">New to FoodX? <Link href="/signup" className="font-bold text-orange-700">Create an account</Link></p>
      </section>
    </main>
  );
}

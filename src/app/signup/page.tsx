"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api";

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const response = await fetch(`${API}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email: email || undefined, phone: phone || undefined, password }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Unable to create your account.");
      sessionStorage.setItem("foodx_access_token", data.accessToken);
      window.location.href = "/";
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
        <p className="mt-10 text-xs font-bold uppercase tracking-[.2em] text-orange-700">Create your account</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Welcome to FoodX.</h1>
        <p className="mt-2 text-sm leading-6 text-neutral-500">Create an account to discover restaurants and place orders.</p>
        <form onSubmit={submit} className="mt-7 space-y-4">
          <label className="block text-sm font-semibold">Full name<input required minLength={2} value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal outline-none focus:border-orange-500" /></label>
          <label className="block text-sm font-semibold">Email address <span className="font-normal text-neutral-400">(optional if phone is provided)</span><input type="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal outline-none focus:border-orange-500" /></label>
          <label className="block text-sm font-semibold">Phone number <span className="font-normal text-neutral-400">(optional if email is provided)</span><input type="tel" value={phone} onChange={e=>setPhone(e.target.value)} className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal outline-none focus:border-orange-500" /></label>
          <label className="block text-sm font-semibold">Password<input required minLength={8} type="password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal outline-none focus:border-orange-500" /></label>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          <button disabled={loading} className="w-full rounded-full bg-neutral-950 px-5 py-3.5 font-bold text-white transition hover:bg-orange-700 disabled:opacity-60">{loading ? "Creating account…" : "Create account"}</button>
        </form>
        <p className="mt-6 text-center text-sm text-neutral-500">Already have an account? <Link href="/login" className="font-bold text-orange-700">Log in</Link></p>
      </section>
    </main>
  );
}

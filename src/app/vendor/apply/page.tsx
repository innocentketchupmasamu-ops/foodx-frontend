"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api";

export default function VendorApplicationPage() {
  const [businessName, setBusinessName] = useState("");
  const [description, setDescription] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    const token = sessionStorage.getItem("foodx_access_token");
    if (!token) {
      window.location.href = "/login";
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`${API}/restaurants/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ businessName, description, contactPhone, businessAddress }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(", ") : data.message || "Unable to submit your application.");
      setSuccess("Your application has been submitted. FoodX will review it and update its status.");
      setBusinessName("");
      setDescription("");
      setContactPhone("");
      setBusinessAddress("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top_left,_#fff1e9,_#f5f4f1_55%)] px-5 py-12">
      <section className="mx-auto w-full max-w-2xl rounded-[2rem] border border-black/5 bg-white p-8 shadow-[0_24px_80px_-36px_rgba(25,23,20,.28)] sm:p-11">
        <Link href="/" className="text-2xl font-black tracking-tight">food<span className="text-orange-600">x</span></Link>
        <p className="mt-10 text-xs font-bold uppercase tracking-[.2em] text-orange-700">FoodX restaurant partners</p>
        <h1 className="mt-3 text-3xl font-black tracking-tight">Apply to become a vendor.</h1>
        <p className="mt-3 leading-7 text-neutral-500">Tell us about your restaurant. Applications are reviewed by the FoodX team before a restaurant can be listed.</p>
        <form onSubmit={submit} className="mt-8 space-y-5">
          <label className="block text-sm font-semibold">Restaurant / business name
            <input required minLength={2} maxLength={120} value={businessName} onChange={e => setBusinessName(e.target.value)} className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal outline-none focus:border-orange-500" />
          </label>
          <label className="block text-sm font-semibold">About your business <span className="font-normal text-neutral-400">(optional)</span>
            <textarea maxLength={1000} rows={4} value={description} onChange={e => setDescription(e.target.value)} className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal outline-none focus:border-orange-500" />
          </label>
          <label className="block text-sm font-semibold">Business contact phone
            <input required type="tel" minLength={7} maxLength={20} value={contactPhone} onChange={e => setContactPhone(e.target.value)} placeholder="+260..." className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal outline-none focus:border-orange-500" />
          </label>
          <label className="block text-sm font-semibold">Business address / location
            <textarea required minLength={5} maxLength={250} rows={3} value={businessAddress} onChange={e => setBusinessAddress(e.target.value)} placeholder="Area, street and identifiable location" className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal outline-none focus:border-orange-500" />
          </label>
          {error && <p role="alert" className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
          {success && <p role="status" className="rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">{success}</p>}
          <button disabled={loading} className="w-full rounded-full bg-neutral-950 px-5 py-3.5 font-bold text-white transition hover:bg-orange-700 disabled:opacity-60">{loading ? "Submitting…" : "Submit application"}</button>
        </form>
        <p className="mt-6 text-center text-sm text-neutral-500">Already have an account? <Link href="/login" className="font-bold text-orange-700">Log in</Link></p>
      </section>
    </main>
  );
}

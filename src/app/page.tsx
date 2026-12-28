"use client";

import { useEffect, useState } from "react";
import AuthActions from "@/components/auth-actions";
import Link from "next/link";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api";
type Restaurant = { id: number; name: string; slug: string; description: string | null; address: string; availableProducts: number | string };

export default function HomePage() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [restaurantsLoading, setRestaurantsLoading] = useState(true);
  const [vendorAccess, setVendorAccess] = useState(false);

  useEffect(() => {
    let active = true;
    fetch(`${API}/restaurants`)
      .then(async response => {
        if (!response.ok) throw new Error("Could not load restaurants");
        return response.json();
      })
      .then(data => { if (active) setRestaurants(Array.isArray(data) ? data : []); })
      .catch(() => { if (active) setRestaurants([]); })
      .finally(() => { if (active) setRestaurantsLoading(false); });

    const token = sessionStorage.getItem("foodx_access_token");
    if (token) {
      fetch(`${API}/vendor/dashboard`, { headers: { Authorization: `Bearer ${token}` } })
        .then(response => { if (active && response.ok) setVendorAccess(true); })
        .catch(() => undefined);
    }
    return () => { active = false; };
  }, []);
  return (
    <main className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-black/5 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-8">
          <a href="/" className="text-2xl font-black tracking-tight">food<span className="text-orange-600">x</span></a>
          <nav className="hidden items-center gap-8 text-sm font-medium text-neutral-600 md:flex">
            <a href="#restaurants" className="hover:text-orange-600">Explore restaurants</a>
            <a href="#how-it-works" className="hover:text-orange-600">How it works</a>
            <a href={vendorAccess ? "/vendor/dashboard" : "/vendor/apply"} className="hover:text-orange-600">{vendorAccess ? "Vendor dashboard" : "Become a vendor"}</a>
          </nav>
          <div className="flex items-center gap-3">
            <AuthActions />
            <a href="/signup" className="rounded-full bg-neutral-950 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-orange-700">Get started</a>
          </div>
        </div>
      </header>

      <section className="relative overflow-hidden bg-[#171717] text-white">
        <div className="absolute -right-24 -top-32 h-96 w-96 rounded-full bg-orange-600/30 blur-3xl" />
        <div className="absolute -bottom-44 left-1/3 h-96 w-96 rounded-full bg-amber-500/15 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-5 py-20 md:grid-cols-[1.1fr_.9fr] md:items-center md:py-28 lg:px-8">
          <div>
            <p className="mb-6 inline-flex rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-semibold uppercase tracking-[.2em] text-orange-300">Your city. Your food. Your choice.</p>
            <h1 className="max-w-2xl text-5xl font-black leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">Good food is closer than you think.</h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-neutral-300">Discover restaurants around you, order what you love, and collect it fresh when it’s ready.</p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <a href="#restaurants" className="rounded-full bg-orange-600 px-7 py-4 text-center text-sm font-bold text-white transition hover:bg-orange-500">Explore restaurants <span aria-hidden>↗</span></a>
              <a href={vendorAccess ? "/vendor/dashboard" : "/vendor/apply"} className="rounded-full border border-white/20 px-7 py-4 text-center text-sm font-bold text-white transition hover:bg-white/10">{vendorAccess ? "Manage your restaurant" : "Partner with FoodX"}</a>
            </div>
            <div className="mt-10 flex items-center gap-5 text-sm text-neutral-400">
              <span>✓ Easy ordering</span><span>✓ Secure payments</span><span>✓ Convenient collection</span>
            </div>
          </div>
          <div className="relative mx-auto w-full max-w-lg">
            <div className="rounded-[2rem] border border-white/10 bg-white/5 p-4 shadow-2xl backdrop-blur">
              <div className="rounded-[1.5rem] bg-[#f5eee8] p-5 text-neutral-900">
                <div className="flex items-center justify-between"><span className="text-xs font-bold uppercase tracking-widest text-neutral-500">Today’s picks</span><span className="rounded-full bg-green-100 px-3 py-1 text-xs font-bold text-green-800">Collect nearby</span></div>
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <div className="flex h-36 items-end rounded-2xl bg-gradient-to-br from-orange-200 to-amber-500 p-4"><span className="text-3xl">🍔</span></div>
                  <div className="flex h-36 items-end rounded-2xl bg-gradient-to-br from-lime-100 to-green-500 p-4"><span className="text-3xl">🥗</span></div>
                  <div className="flex h-36 items-end rounded-2xl bg-gradient-to-br from-red-100 to-red-400 p-4"><span className="text-3xl">🍗</span></div>
                  <div className="flex h-36 items-end rounded-2xl bg-gradient-to-br from-yellow-100 to-orange-400 p-4"><span className="text-3xl">🍟</span></div>
                </div>
                <div className="mt-5 flex items-center justify-between"><div><p className="font-bold">A little something for everyone.</p><p className="mt-1 text-xs text-neutral-500">Browse. Order. Collect.</p></div><span className="text-2xl">→</span></div>
              </div>
            </div>
            <div className="absolute -bottom-5 -left-5 rounded-2xl bg-white px-5 py-4 text-neutral-900 shadow-xl"><p className="text-xs text-neutral-500">Your next meal</p><p className="mt-1 font-extrabold">Just a few taps away.</p></div>
          </div>
        </div>
      </section>

      <section id="restaurants" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div><p className="text-sm font-bold uppercase tracking-[.2em] text-orange-600">Find your next favourite</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Restaurants to explore</h2><p className="mt-3 text-neutral-500">Explore restaurants currently approved and active on FoodX.</p></div>
          <span className="text-sm font-semibold text-neutral-500">{restaurants.length} active {restaurants.length === 1 ? "restaurant" : "restaurants"}</span>
        </div>
        {restaurantsLoading ? (
          <p className="mt-9 text-sm text-neutral-500">Loading restaurants…</p>
        ) : restaurants.length === 0 ? (
          <div className="mt-9 rounded-3xl border border-dashed border-neutral-300 bg-white px-6 py-12 text-center">
            <h3 className="text-lg font-bold">No restaurants available yet</h3>
            <p className="mt-2 text-sm text-neutral-500">Approved restaurants will appear here when they are active on FoodX.</p>
          </div>
        ) : (
          <div className="mt-9 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {restaurants.map((restaurant) => (
              <Link href={`/restaurants/${restaurant.slug}`} key={restaurant.id} className="group block overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-xl focus:outline-none focus:ring-2 focus:ring-orange-500">
                <div className="flex h-48 items-end justify-between bg-gradient-to-br from-orange-100 via-amber-50 to-stone-100 p-6">
                  <span className="text-5xl">🍽️</span>
                  <span className="rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-neutral-700">{Number(restaurant.availableProducts)} menu items available</span>
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-extrabold">{restaurant.name}</h3>
                  <p className="mt-2 text-sm text-neutral-500">{restaurant.description || "Explore this restaurant's menu."}</p>
                  <p className="mt-5 border-t border-neutral-100 pt-4 text-sm text-neutral-500">{restaurant.address}</p>
                </div>
              <div className="flex items-center justify-between border-t border-neutral-100 px-6 py-4 text-sm font-bold text-orange-700">View menu <span aria-hidden>→</span></div>
              </Link>
            ))}
          </div>
        )}
      </section>

      <section id="how-it-works" className="border-y border-black/5 bg-white py-20">
        <div className="mx-auto max-w-7xl px-5 lg:px-8">
          <div className="max-w-2xl"><p className="text-sm font-bold uppercase tracking-[.2em] text-orange-600">Simple from start to finish</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Your food, on your schedule.</h2></div>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {[["01","Discover","Find restaurants and explore their menus."],["02","Order & pay","Choose your favourites and pay online or at collection."],["03","Collect","Get notified when your order is ready and collect it." ]].map(([number,title,description]) => <div key={number} className="rounded-3xl bg-[#faf9f7] p-7"><p className="text-sm font-black text-orange-600">{number}</p><h3 className="mt-5 text-xl font-extrabold">{title}</h3><p className="mt-3 leading-7 text-neutral-500">{description}</p></div>)}
          </div>
        </div>
      </section>

      <footer className="bg-[#171717] text-white"><div className="mx-auto flex max-w-7xl flex-col gap-4 px-5 py-10 sm:flex-row sm:items-center sm:justify-between lg:px-8"><a href="/" className="text-2xl font-black">food<span className="text-orange-500">x</span></a><p className="text-sm text-neutral-400">Good food. Great local businesses. Easy collection.</p><p className="text-xs text-neutral-500">© {new Date().getFullYear()} FoodX</p></div></footer>
    </main>
  );
}

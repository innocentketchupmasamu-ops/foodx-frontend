"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import AuthActions from "@/components/auth-actions";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api";

type Product = { id: number; name: string; description: string | null; priceNgwee: number; imageUrl: string | null };
type Category = { id: number; name: string; sortOrder: number; products: Product[] };
type Restaurant = { id: number; name: string; slug: string; description: string | null; phone: string; address: string; categories: Category[] };

export default function RestaurantPage() {
  const params = useParams<{ slug: string }>();
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    fetch(`${API}/restaurants/${encodeURIComponent(params.slug)}`)
      .then(async response => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.message || "Unable to load this restaurant.");
        return data as Restaurant;
      })
      .then(data => { if (active) setRestaurant(data); })
      .catch(err => { if (active) setError(err instanceof Error ? err.message : "Unable to load this restaurant."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [params.slug]);

  return (
    <main className="min-h-screen bg-[#faf9f7]">
      <header className="sticky top-0 z-20 border-b border-black/5 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link href="/" className="text-2xl font-black tracking-tight">food<span className="text-orange-600">x</span></Link>
          <AuthActions />
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-8">
        <Link href="/" className="text-sm font-semibold text-neutral-500 hover:text-orange-700">← Back to restaurants</Link>
        {loading ? <p className="py-24 text-center text-neutral-500">Loading restaurant menu…</p> :
        error || !restaurant ? <section className="mx-auto max-w-xl py-24 text-center"><h1 className="text-2xl font-black">Restaurant unavailable</h1><p className="mt-3 text-neutral-500">{error || "This restaurant could not be found."}</p><Link href="/" className="mt-6 inline-flex rounded-full bg-neutral-950 px-6 py-3 text-sm font-bold text-white">Browse restaurants</Link></section> :
        <>
          <section className="mt-6 overflow-hidden rounded-3xl bg-[#171717] px-7 py-12 text-white sm:px-12 sm:py-16">
            <p className="text-xs font-bold uppercase tracking-[.2em] text-orange-300">FoodX restaurant</p>
            <h1 className="mt-3 max-w-3xl text-4xl font-black tracking-tight sm:text-5xl">{restaurant.name}</h1>
            <p className="mt-4 max-w-2xl leading-7 text-neutral-300">{restaurant.description || "Explore the menu and find something you love."}</p>
            <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm text-neutral-300"><span>Collection only</span><span>{restaurant.address}</span>{restaurant.phone && <span>{restaurant.phone}</span>}</div>
          </section>
          <section className="py-12">
            <div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-sm font-bold uppercase tracking-[.18em] text-orange-600">Made fresh for you</p><h2 className="mt-2 text-3xl font-black tracking-tight">Explore the menu</h2></div><span className="text-sm text-neutral-500">{restaurant.categories.reduce((total, category) => total + category.products.length, 0)} available items</span></div>
            {restaurant.categories.length === 0 ? <p className="mt-8 rounded-2xl border border-dashed border-neutral-300 bg-white p-10 text-center text-neutral-500">This restaurant hasn’t added its menu yet.</p> :
              <div className="mt-8 space-y-10">{restaurant.categories.map(category => <section key={category.id}><h3 className="mb-4 text-xl font-extrabold">{category.name}</h3>
                {category.products.length === 0 ? <p className="text-sm text-neutral-400">No available items in this category.</p> :
                  <div className="grid gap-4 md:grid-cols-2">{category.products.map(product => <article key={product.id} className="flex gap-4 rounded-2xl border border-black/5 bg-white p-4 shadow-sm">
                    {product.imageUrl ? <img src={product.imageUrl} alt={product.name} className="h-28 w-28 shrink-0 rounded-xl object-cover" /> : <div className="flex h-28 w-28 shrink-0 items-center justify-center rounded-xl bg-orange-50 text-3xl">🍽️</div>}
                    <div className="flex min-w-0 flex-1 flex-col"><h4 className="font-bold">{product.name}</h4><p className="mt-1 line-clamp-2 text-sm leading-5 text-neutral-500">{product.description || "Freshly prepared by the restaurant."}</p><p className="mt-auto pt-3 font-extrabold text-orange-700">K {(product.priceNgwee / 100).toFixed(2)}</p></div>
                  </article>)}</div>}
              </section>)}</div>}
          </section>
        </>}
      </div>
    </main>
  );
}

"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import AuthActions from "@/components/auth-actions";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api";
type Category = { id: number; name: string; sortOrder: number; isActive: boolean; productCount: number };
type Product = { id: number; name: string; description: string | null; priceNgwee: number; imageUrl: string | null; isAvailable: boolean; categoryId: number; categoryName?: string };
type Restaurant = { id: number; name: string; slug: string; description: string | null; phone: string; address: string; status: string };

export default function VendorDashboardPage() {
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [categoryName, setCategoryName] = useState("");
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [productPrice, setProductPrice] = useState("");
  const [productCategory, setProductCategory] = useState("");
  const [productImage, setProductImage] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  async function request(path: string, options: RequestInit = {}) {
    const token = sessionStorage.getItem("foodx_access_token");
    if (!token) { window.location.href = "/login"; throw new Error("Please log in."); }
    const response = await fetch(`${API}${path}`, {
      ...options,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...options.headers },
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) throw new Error(Array.isArray(data.message) ? data.message.join(", ") : data.message || "Request failed.");
    return data;
  }

  async function load() {
    try {
      const data = await request("/vendor/dashboard");
      setRestaurant(data.restaurant);
      setName(data.restaurant.name);
      setDescription(data.restaurant.description ?? "");
      setPhone(data.restaurant.phone);
      setAddress(data.restaurant.address);
      setCategories(data.categories);
      setProducts(data.products);
      if (data.categories.length && !productCategory) setProductCategory(String(data.categories[0].id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load dashboard.");
    } finally { setLoading(false); }
  }

  useEffect(() => { void load(); }, []);

  async function saveRestaurant(event: FormEvent) {
    event.preventDefault(); setSaving(true); setError(""); setMessage("");
    try {
      await request("/vendor/restaurant", { method: "PATCH", body: JSON.stringify({ name, description, phone, address }) });
      setMessage("Restaurant details saved.");
      await load();
    } catch (err) { setError(err instanceof Error ? err.message : "Could not save details."); }
    finally { setSaving(false); }
  }

  async function addCategory(event: FormEvent) {
    event.preventDefault(); setSaving(true); setError(""); setMessage("");
    try {
      const category = await request("/vendor/categories", { method: "POST", body: JSON.stringify({ name: categoryName, sortOrder: categories.length }) });
      setCategories(current => [...current, { ...category, productCount: 0 }]);
      setCategoryName(""); setProductCategory(String(category.id)); setMessage("Menu category added.");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not add category."); }
    finally { setSaving(false); }
  }

  async function addProduct(event: FormEvent) {
    event.preventDefault(); setSaving(true); setError(""); setMessage("");
    try {
      const product = await request("/vendor/products", { method: "POST", body: JSON.stringify({
        name: productName, description: productDescription, priceNgwee: Math.round(Number(productPrice) * 100),
        categoryId: Number(productCategory), imageUrl: productImage || undefined,
      }) });
      setProducts(current => [...current, product]);
      setProductName(""); setProductDescription(""); setProductPrice(""); setProductImage("");
      setMessage("Product added to your menu.");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not add product."); }
    finally { setSaving(false); }
  }

  async function toggleAvailability(product: Product) {
    setError(""); setMessage("");
    try {
      const updated = await request(`/vendor/products/${product.id}`, { method: "PATCH", body: JSON.stringify({ isAvailable: !product.isAvailable }) });
      setProducts(current => current.map(item => item.id === product.id ? { ...item, ...updated } : item));
      setMessage("Product availability updated.");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not update product."); }
  }

  async function editProduct(product: Product) {
    const nextName = window.prompt("Product name", product.name);
    if (nextName === null) return;
    const nextPrice = window.prompt("Price in ZMW", (product.priceNgwee / 100).toFixed(2));
    if (nextPrice === null) return;
    const price = Number(nextPrice);
    if (!nextName.trim() || !Number.isFinite(price) || price <= 0) {
      setError("Enter a valid product name and price.");
      return;
    }
    const nextDescription = window.prompt("Description", product.description ?? "");
    if (nextDescription === null) return;
    try {
      const updated = await request(`/vendor/products/${product.id}`, {
        method: "PATCH",
        body: JSON.stringify({ name: nextName.trim(), priceNgwee: Math.round(price * 100), description: nextDescription }),
      });
      setProducts(current => current.map(item => item.id === product.id ? { ...item, ...updated } : item));
      setMessage("Product details updated.");
      setError("");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not update product."); }
  }

  async function deleteProduct(product: Product) {
    if (!window.confirm(`Remove ${product.name} from your menu?`)) return;
    try {
      await request(`/vendor/products/${product.id}`, { method: "DELETE" });
      setProducts(current => current.filter(item => item.id !== product.id));
      setMessage("Product removed.");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not remove product."); }
  }

  if (loading) return <main className="min-h-screen bg-[#faf9f7] p-8 text-neutral-600">Loading your restaurant dashboard…</main>;

  if (!restaurant) return (
    <main className="min-h-screen bg-[#faf9f7] px-5 py-16">
      <section className="mx-auto max-w-xl rounded-3xl bg-white p-8 shadow-sm">
        <Link href="/" className="text-2xl font-black">food<span className="text-orange-600">x</span></Link>
        <h1 className="mt-8 text-2xl font-black">Vendor dashboard unavailable</h1>
        <p className="mt-3 leading-7 text-neutral-600">{error || "Your account does not yet have an approved restaurant with owner or manager access."}</p>
        <Link href="/vendor/apply" className="mt-6 inline-flex rounded-full bg-neutral-950 px-5 py-3 font-semibold text-white">Apply to become a vendor</Link>
      </section>
    </main>
  );

  return (
    <main className="min-h-screen bg-[#f5f4f1]">
      <header className="sticky top-0 z-20 border-b border-black/5 bg-white/95 shadow-sm backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-5">
          <Link href="/" className="text-2xl font-black">food<span className="text-orange-600">x</span></Link>
          <div className="flex items-center gap-5"><div className="text-right"><p className="font-bold">{restaurant.name}</p><p className="text-xs text-neutral-500">Restaurant owner dashboard</p></div><AuthActions compact /></div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-10">
        <div><p className="text-sm font-bold uppercase tracking-[.18em] text-orange-600">Vendor workspace</p><h1 className="mt-2 text-3xl font-black tracking-tight">Manage your restaurant</h1><p className="mt-2 text-neutral-500">Update your business details and keep your menu current.</p></div>
        {error && <p role="alert" className="mt-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {message && <p role="status" className="mt-6 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">{message}</p>}
        <div className="mt-8 grid gap-6 lg:grid-cols-[.85fr_1.15fr]">
          <section className="rounded-2xl border border-black/5 bg-white p-7 shadow-sm">
            <h2 className="text-xl font-extrabold">Restaurant profile</h2>
            <form onSubmit={saveRestaurant} className="mt-5 space-y-4">
              <label className="block text-sm font-semibold">Restaurant name<input required minLength={2} value={name} onChange={e=>setName(e.target.value)} className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal" /></label>
              <label className="block text-sm font-semibold">Description<textarea rows={3} value={description} onChange={e=>setDescription(e.target.value)} className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal" /></label>
              <label className="block text-sm font-semibold">Contact phone<input required value={phone} onChange={e=>setPhone(e.target.value)} className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal" /></label>
              <label className="block text-sm font-semibold">Restaurant address<textarea required rows={3} value={address} onChange={e=>setAddress(e.target.value)} className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal" /></label>
              <button disabled={saving} className="rounded-full bg-neutral-950 px-6 py-3 text-sm font-bold text-white disabled:opacity-60">{saving ? "Saving…" : "Save profile"}</button>
            </form>
          </section>
          <div className="space-y-6">
            <section className="rounded-3xl border border-black/5 bg-white p-6">
              <div className="flex items-center justify-between"><h2 className="text-xl font-extrabold">Menu categories</h2><span className="text-sm text-neutral-500">{categories.length} categories</span></div>
              <div className="mt-4 flex flex-wrap gap-2">{categories.map(category=><span key={category.id} className="rounded-full bg-orange-50 px-4 py-2 text-sm font-semibold text-orange-800">{category.name} · {category.productCount}</span>)}</div>
              <form onSubmit={addCategory} className="mt-5 flex flex-col gap-3 sm:flex-row">
                <input required minLength={2} maxLength={80} placeholder="New category name" value={categoryName} onChange={e=>setCategoryName(e.target.value)} className="min-w-0 flex-1 rounded-xl border border-neutral-200 px-4 py-3 text-sm" />
                <button disabled={saving} className="rounded-full bg-neutral-950 px-5 py-3 text-sm font-bold text-white disabled:opacity-60">Add category</button>
              </form>
            </section>
            <section className="rounded-3xl border border-black/5 bg-white p-6">
              <h2 className="text-xl font-extrabold">Add a menu item</h2>
              {categories.length === 0 ? <p className="mt-4 text-sm text-neutral-500">Create a category before adding products.</p> : <form onSubmit={addProduct} className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="text-sm font-semibold">Product name<input required minLength={2} value={productName} onChange={e=>setProductName(e.target.value)} className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal" /></label>
                <label className="text-sm font-semibold">Category<select required value={productCategory} onChange={e=>setProductCategory(e.target.value)} className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal">{categories.filter(c=>c.isActive).map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
                <label className="text-sm font-semibold">Price (ZMW)<input required type="number" min="0.01" step="0.01" value={productPrice} onChange={e=>setProductPrice(e.target.value)} placeholder="e.g. 45.00" className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal" /></label>
                <label className="text-sm font-semibold">Image URL <span className="font-normal text-neutral-400">(optional)</span><input type="url" value={productImage} onChange={e=>setProductImage(e.target.value)} className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal" /></label>
                <label className="text-sm font-semibold sm:col-span-2">Description<textarea rows={2} value={productDescription} onChange={e=>setProductDescription(e.target.value)} className="mt-2 w-full rounded-xl border border-neutral-200 px-4 py-3 font-normal" /></label>
                <div className="sm:col-span-2"><button disabled={saving} className="rounded-full bg-orange-600 px-6 py-3 text-sm font-bold text-white disabled:opacity-60">Add product</button></div>
              </form>}
            </section>
            <section className="rounded-3xl border border-black/5 bg-white p-6">
              <div className="flex items-center justify-between"><h2 className="text-xl font-extrabold">Your menu</h2><span className="text-sm text-neutral-500">{products.length} items</span></div>
              {products.length === 0 ? <p className="mt-5 text-sm text-neutral-500">No products yet. Add your first menu item above.</p> : <div className="mt-4 divide-y divide-neutral-100">{products.map(product=><div key={product.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0"><p className="font-bold">{product.name}</p><p className="mt-1 text-xs text-neutral-500">{product.categoryName} · {product.description || "No description"}</p><p className="mt-1 text-sm font-bold text-orange-700">K {(product.priceNgwee / 100).toFixed(2)}</p></div>
                <div className="flex shrink-0 items-center gap-2"><button onClick={()=>void toggleAvailability(product)} className={`rounded-full px-3 py-2 text-xs font-bold ${product.isAvailable ? "bg-green-50 text-green-800" : "bg-neutral-100 text-neutral-600"}`}>{product.isAvailable ? "Available" : "Unavailable"}</button><button onClick={()=>void editProduct(product)} className="rounded-full border border-neutral-200 px-3 py-2 text-xs font-bold">Edit</button><button onClick={()=>void deleteProduct(product)} className="rounded-full border border-red-200 px-3 py-2 text-xs font-bold text-red-700">Remove</button></div>
              </div>)}</div>}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}

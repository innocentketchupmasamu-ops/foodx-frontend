import Link from "next/link";

export default function NotFound() {
  return <main className="flex min-h-screen flex-col items-center justify-center px-6 text-center"><p className="text-sm font-bold uppercase tracking-widest text-orange-600">404</p><h1 className="mt-3 text-4xl font-black">Page not found</h1><p className="mt-3 text-neutral-500">The page you're looking for doesn't exist.</p><Link href="/" className="mt-8 rounded-full bg-neutral-950 px-6 py-3 text-sm font-bold text-white">Back to FoodX</Link></main>;
}

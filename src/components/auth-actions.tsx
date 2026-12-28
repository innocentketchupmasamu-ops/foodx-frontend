"use client";

import { useEffect, useState } from "react";

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3000/api";

export default function AuthActions({ compact = false }: { compact?: boolean }) {
  const [signedIn, setSignedIn] = useState(false);
  const [destination, setDestination] = useState("/");

  useEffect(() => {
    let active = true;
    const token = sessionStorage.getItem("foodx_access_token");
    if (!token) return;
    fetch(`${API}/auth/me`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async response => {
        if (!response.ok) throw new Error("Session expired");
        return response.json();
      })
      .then(async profile => {
        if (!active) return;
        if (profile?.role === "ADMIN") {
          setDestination("/admin/applications");
        } else {
          const vendor = await fetch(`${API}/vendor/dashboard`, { headers: { Authorization: `Bearer ${token}` } });
          if (!active) return;
          setDestination(vendor.ok ? "/vendor/dashboard" : "/");
        }
        setSignedIn(true);
      })
      .catch(() => {
        sessionStorage.removeItem("foodx_access_token");
        if (active) setSignedIn(false);
      });
    return () => { active = false; };
  }, []);

  function logout() {
    sessionStorage.removeItem("foodx_access_token");
    window.location.assign("/");
  }

  if (!signedIn) {
    return <a href="/login" className={compact ? "rounded-full border border-neutral-200 px-4 py-2 text-sm font-semibold hover:bg-neutral-50" : "rounded-full px-4 py-2 text-sm font-semibold hover:bg-neutral-100"}>Log in</a>;
  }

  return (
    <div className="flex items-center gap-3">
      {destination !== "/" && <a href={destination} className="text-sm font-semibold text-neutral-700 hover:text-orange-700">{destination.startsWith("/admin") ? "Admin" : "Dashboard"}</a>}
      <button type="button" onClick={logout} className={compact ? "rounded-full bg-neutral-950 px-4 py-2 text-sm font-semibold text-white hover:bg-orange-700" : "rounded-full border border-neutral-200 px-4 py-2 text-sm font-semibold hover:border-red-200 hover:text-red-700"}>Log out</button>
    </div>
  );
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Car, LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export function Navbar() {
  const { user, logout, loading } = useAuth();
  const path = usePathname();
  const dash = user?.role === "admin" ? "/dashboard/admin" : user?.role === "owner" ? "/dashboard/owner" : "/dashboard/customer";

  return (
    <header className="border-b border-zinc-800 bg-zinc-950">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2 font-bold text-white">
          <Car className="h-6 w-6 text-emerald-500" />
          JLR <span className="text-emerald-500">Fleetlink</span>
        </Link>
        <nav className="flex gap-4 text-sm">
          <Link href="/" className={path === "/" ? "text-emerald-400" : "text-zinc-400"}>Home</Link>
          <Link href="/vehicles" className={path.startsWith("/vehicles") ? "text-emerald-400" : "text-zinc-400"}>Vehicles</Link>
          {user && <Link href={dash} className={path.startsWith("/dashboard") ? "text-emerald-400" : "text-zinc-400"}>Dashboard</Link>}
        </nav>
        <div className="flex items-center gap-2">
          {!loading && !user && (
            <>
              <Link href="/login"><Button variant="ghost" className="text-zinc-300">Login</Button></Link>
              <Link href="/register"><Button>Register</Button></Link>
            </>
          )}
          {user && (
            <>
              <span className="text-sm text-zinc-400">{user.fullName} ({user.role})</span>
              <Button variant="ghost" size="sm" onClick={logout}><LogOut className="h-4 w-4" /></Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
}

"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { Role } from "@/lib/api";

export function Guard({ role, children }: { role: Role; children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
    else if (user.role !== role) {
      router.replace(user.role === "admin" ? "/dashboard/admin" : user.role === "owner" ? "/dashboard/owner" : "/dashboard/customer");
    }
  }, [user, loading, role, router]);

  if (loading || !user || user.role !== role) return <p className="p-10 text-center text-zinc-400">Loading...</p>;
  return <>{children}</>;
}

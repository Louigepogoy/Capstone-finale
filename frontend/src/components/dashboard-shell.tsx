"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { Role } from "@/lib/api";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  Car,
  Calendar,
  Users,
  ShieldCheck,
  PlusCircle,
  ClipboardList,
} from "lucide-react";

const nav: Record<Role, { href: string; label: string; icon: React.ReactNode }[]> = {
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
    { href: "/dashboard/customer/bookings", label: "My Bookings", icon: <Calendar className="h-4 w-4" /> },
    { href: "/vehicles", label: "Browse Vehicles", icon: <Car className="h-4 w-4" /> },
  ],
  owner: [
    { href: "/dashboard/owner", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
    { href: "/dashboard/owner/vehicles", label: "My Fleet", icon: <Car className="h-4 w-4" /> },
    { href: "/dashboard/owner/add", label: "Add Vehicle", icon: <PlusCircle className="h-4 w-4" /> },
    { href: "/dashboard/owner/bookings", label: "Bookings", icon: <ClipboardList className="h-4 w-4" /> },
    { href: "/vehicles", label: "Public Catalog", icon: <ShieldCheck className="h-4 w-4" /> },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: <LayoutDashboard className="h-4 w-4" /> },
    { href: "/dashboard/admin/approvals", label: "Vehicle Approvals", icon: <ShieldCheck className="h-4 w-4" /> },
    { href: "/dashboard/admin/users", label: "User Verification", icon: <Users className="h-4 w-4" /> },
    { href: "/dashboard/admin/vehicles", label: "All Vehicles", icon: <Car className="h-4 w-4" /> },
    { href: "/dashboard/admin/bookings", label: "Bookings", icon: <Calendar className="h-4 w-4" /> },
    { href: "/vehicles", label: "Public Catalog", icon: <Car className="h-4 w-4" /> },
  ],
};

export function DashboardShell({
  role,
  title,
  subtitle,
  children,
}: {
  role: Role;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const path = usePathname();
  const { user } = useAuth();
  const links = nav[role];

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-8 px-4 py-8 lg:flex-row lg:py-10">
      <aside className="lg:w-56 lg:shrink-0">
        <p className="text-xs uppercase tracking-wider text-emerald-500">{role} portal</p>
        <p className="mt-1 font-medium text-white">{user?.fullName}</p>
        <nav className="mt-6 flex flex-row flex-wrap gap-1 lg:flex-col">
          {links.map((item) => {
            const overviewHref = `/dashboard/${role}`;
            const isActive =
              item.href === overviewHref
                ? path === item.href
                : path === item.href || path.startsWith(`${item.href}/`);
            return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition",
                isActive
                  ? "bg-emerald-900/40 text-emerald-300"
                  : "text-zinc-400 hover:bg-zinc-800 hover:text-white"
              )}
            >
              {item.icon}
              {item.label}
            </Link>
          );
          })}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <h1 className="text-2xl font-bold text-white">{title}</h1>
        {subtitle && <p className="mt-1 text-zinc-500">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}

export function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4">
      <p className="text-xs text-zinc-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-emerald-400">{value}</p>
    </div>
  );
}

"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { api, Vehicle } from "@/lib/api";
import { useApiLoad } from "@/hooks/use-api-load";
import { Guard } from "@/components/guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { VehicleGrid } from "@/components/vehicle-grid";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/error-banner";

function OwnerFleet() {
  const { user } = useAuth();
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [search, setSearch] = useState("");

  const { data: vehicles, loading, error } = useApiLoad<Vehicle[]>(
    async () => {
      if (!user) return [];
      return api.vehicles({ ownerId: String(user.id) });
    },
    [user?.id],
    []
  );

  const filtered = useMemo(() => {
    let list = filter === "all" ? vehicles : vehicles.filter((v) => v.status === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (v) =>
          v.make.toLowerCase().includes(q) ||
          v.model.toLowerCase().includes(q) ||
          v.licensePlate.toLowerCase().includes(q)
      );
    }
    return list;
  }, [vehicles, filter, search]);

  const counts = {
    all: vehicles.length,
    pending: vehicles.filter((v) => v.status === "pending").length,
    approved: vehicles.filter((v) => v.status === "approved").length,
    rejected: vehicles.filter((v) => v.status === "rejected").length,
  };

  return (
    <DashboardShell
      role="owner"
      title="My Fleet — All Vehicles"
      subtitle="Every vehicle you added — pending, approved, and rejected"
    >
      {loading && <p className="text-zinc-400">Loading your fleet...</p>}
      <ErrorBanner message={error} />

      <div className="mb-6 flex flex-wrap gap-2">
        {(["all", "pending", "approved", "rejected"] as const).map((f) => (
          <Button
            key={f}
            size="sm"
            variant={filter === f ? "default" : "outline"}
            className={filter !== f ? "text-zinc-300" : ""}
            onClick={() => setFilter(f)}
          >
            {f.charAt(0).toUpperCase() + f.slice(1)} ({counts[f]})
          </Button>
        ))}
        <Link href="/dashboard/owner/add" className="ml-auto">
          <Button size="sm">+ Add vehicle</Button>
        </Link>
      </div>

      <Input
        className="mb-6 max-w-md"
        placeholder="Search make, model, or plate..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      <VehicleGrid
        vehicles={filtered}
        showStatus
        linkToDetail
        emptyMessage="No vehicles match your filter. Add a vehicle to get started."
      />

      <p className="mt-8 text-sm text-zinc-500">
        Approved vehicles are visible on the{" "}
        <Link href="/" className="text-emerald-400 hover:underline">home page</Link> and{" "}
        <Link href="/vehicles" className="text-emerald-400 hover:underline">Browse Vehicles</Link> for all visitors.
      </p>
    </DashboardShell>
  );
}

export default function Page() {
  return (
    <Guard role="owner">
      <OwnerFleet />
    </Guard>
  );
}

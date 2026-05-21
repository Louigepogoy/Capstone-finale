"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { api, Vehicle } from "@/lib/api";
import { useApiLoad } from "@/hooks/use-api-load";
import { Guard } from "@/components/guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { VehicleGrid } from "@/components/vehicle-grid";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/error-banner";

function AdminVehicles() {
  const { token } = useAuth();
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");

  const { data: vehicles, loading, error } = useApiLoad<Vehicle[]>(
    () => api.vehicles(filter === "all" ? {} : { status: filter }),
    [filter],
    []
  );

  return (
    <DashboardShell role="admin" title="All Vehicles" subtitle="Browse every vehicle in the system">
      {loading && <p className="text-zinc-400">Loading...</p>}
      <ErrorBanner message={error} />

      <div className="mb-6 flex flex-wrap gap-2">
        {(["all", "pending", "approved", "rejected"] as const).map((f) => (
          <Button key={f} size="sm" variant={filter === f ? "default" : "outline"} className={filter !== f ? "text-zinc-300" : ""} onClick={() => setFilter(f)}>
            {f.charAt(0).toUpperCase() + f.slice(1)}
          </Button>
        ))}
      </div>

      <VehicleGrid vehicles={vehicles} showStatus linkToDetail emptyMessage="No vehicles found." />

      {token && filter !== "all" && (
        <p className="mt-6 text-sm text-zinc-500">Use the Approvals page to approve pending vehicles quickly.</p>
      )}
    </DashboardShell>
  );
}

export default function Page() {
  return (
    <Guard role="admin">
      <AdminVehicles />
    </Guard>
  );
}

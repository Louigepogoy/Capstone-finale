"use client";

import { useAuth } from "@/lib/auth";
import { api, Vehicle } from "@/lib/api";
import { useApiLoad } from "@/hooks/use-api-load";
import { Guard } from "@/components/guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/error-banner";
import { formatPHPPerDay } from "@/lib/currency";
import { VehicleGallery } from "@/components/vehicle-gallery";

function AdminApprovals() {
  const { token } = useAuth();
  const { data: pending, loading, error, reload } = useApiLoad<Vehicle[]>(
    () => api.vehicles({ status: "pending" }),
    [],
    []
  );

  return (
    <DashboardShell role="admin" title="Vehicle Approvals" subtitle="Approve or reject owner listings">
      {loading && <p className="text-zinc-400">Loading...</p>}
      <ErrorBanner message={error} />

      <div className="space-y-6">
        {pending.map((v) => (
          <Card key={v.id}>
            <CardContent className="pt-5">
              <div className="grid gap-6 lg:grid-cols-2">
                <VehicleGallery photos={v.photos} />
                <div>
                  <p className="text-lg font-medium text-white">{v.year} {v.make} {v.model}</p>
                  <p className="text-sm text-zinc-500">{formatPHPPerDay(Number(v.dailyRate))} · {v.licensePlate}</p>
                  {v.description && <p className="mt-2 text-sm text-zinc-400">{v.description}</p>}
                  {v.ownerName && <p className="text-xs text-zinc-600">Owner: {v.ownerName}</p>}
                  {token && (
                    <div className="mt-4 flex gap-2">
                      <Button size="sm" onClick={() => void api.setVehicleStatus(token, v.id, "approved").then(() => reload())}>Approve</Button>
                      <Button size="sm" variant="danger" onClick={() => void api.setVehicleStatus(token, v.id, "rejected").then(() => reload())}>Reject</Button>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
        {!loading && !pending.length && <p className="text-zinc-500">No vehicles waiting for approval.</p>}
      </div>
    </DashboardShell>
  );
}

export default function Page() {
  return (
    <Guard role="admin">
      <AdminApprovals />
    </Guard>
  );
}

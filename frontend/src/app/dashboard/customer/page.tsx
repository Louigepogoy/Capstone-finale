"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { api, Booking } from "@/lib/api";
import { useApiLoad } from "@/hooks/use-api-load";
import { Guard } from "@/components/guard";
import { DashboardShell, StatCard } from "@/components/dashboard-shell";
import { VehicleGrid } from "@/components/vehicle-grid";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/badge";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/error-banner";
import { formatPHP } from "@/lib/currency";

function CustomerOverview() {
  const { user, token } = useAuth();

  const { data: bookings, loading, error } = useApiLoad<Booking[]>(
    async () => (token ? api.bookings(token) : []),
    [token],
    []
  );

  const { data: vehicles } = useApiLoad(
    () => api.vehicles({ status: "approved" }),
    [],
    []
  );

  const active = bookings.filter((b) => ["pending", "confirmed", "active"].includes(b.status)).length;
  const completed = bookings.filter((b) => b.status === "completed").length;

  return (
    <DashboardShell role="customer" title="Customer Dashboard" subtitle="Book vehicles and track your rentals">
      {user?.verificationStatus !== "verified" && (
        <div className="mb-6 rounded-lg border border-amber-800 bg-amber-950/30 p-4 text-amber-200">
          License verification: <strong>{user?.verificationStatus}</strong> — admin must approve before you can book.
        </div>
      )}
      {loading && <p className="text-zinc-400">Loading...</p>}
      <ErrorBanner message={error} />

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Active bookings" value={active} />
        <StatCard label="Completed" value={completed} />
        <StatCard label="Fleet available" value={vehicles.length} />
      </div>

      <div className="mt-10 flex flex-wrap gap-3">
        <Link href="/vehicles"><Button>Browse all vehicles</Button></Link>
        <Link href="/dashboard/customer/bookings"><Button variant="outline" className="text-zinc-200">My bookings</Button></Link>
      </div>

      <h2 className="mt-10 text-lg font-semibold text-white">Recent bookings</h2>
      <div className="mt-4 space-y-3">
        {bookings.slice(0, 3).map((b) => (
          <Card key={b.id}>
            <CardHeader className="flex flex-row justify-between">
              <CardTitle className="text-base">{b.vehicleMake} {b.vehicleModel}</CardTitle>
              <Badge status={b.status} />
            </CardHeader>
            <CardContent className="text-sm text-zinc-400">
              {b.startDate} → {b.endDate} · {formatPHP(Number(b.totalPrice))}
            </CardContent>
          </Card>
        ))}
        {!bookings.length && <p className="text-zinc-500">No bookings yet.</p>}
      </div>

      <h2 className="mt-10 text-lg font-semibold text-white">Featured vehicles</h2>
      <div className="mt-4">
        <VehicleGrid vehicles={vehicles.slice(0, 3)} emptyMessage="No vehicles available." />
      </div>
    </DashboardShell>
  );
}

export default function Page() {
  return (
    <Guard role="customer">
      <CustomerOverview />
    </Guard>
  );
}

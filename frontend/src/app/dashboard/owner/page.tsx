"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { api, Booking, Vehicle } from "@/lib/api";
import { useApiLoad } from "@/hooks/use-api-load";
import { Guard } from "@/components/guard";
import { DashboardShell, StatCard } from "@/components/dashboard-shell";
import { Badge } from "@/components/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ErrorBanner } from "@/components/error-banner";
import { formatPHPPerDay } from "@/lib/currency";

function OwnerOverview() {
  const { user, token } = useAuth();

  const { data, loading, error } = useApiLoad(
    async () => {
      if (!token || !user) return { vehicles: [] as Vehicle[], bookings: [] as Booking[] };
      const [vehicles, bookings] = await Promise.all([
        api.vehicles({ ownerId: String(user.id) }),
        api.bookings(token),
      ]);
      return { vehicles, bookings };
    },
    [token, user?.id],
    { vehicles: [], bookings: [] }
  );

  const { vehicles, bookings } = data;
  const approved = vehicles.filter((v) => v.status === "approved").length;
  const pending = vehicles.filter((v) => v.status === "pending").length;
  const pendingBookings = bookings.filter((b) => b.status === "pending").length;

  return (
    <DashboardShell role="owner" title="Owner Dashboard" subtitle="Manage your fleet and rental requests">
      {loading && <p className="text-zinc-400">Loading...</p>}
      <ErrorBanner message={error} />

      <div className="grid gap-4 sm:grid-cols-4">
        <StatCard label="Total vehicles" value={vehicles.length} />
        <StatCard label="Approved" value={approved} />
        <StatCard label="Awaiting approval" value={pending} />
        <StatCard label="New booking requests" value={pendingBookings} />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/dashboard/owner/vehicles"><Button>Browse my fleet</Button></Link>
        <Link href="/dashboard/owner/add"><Button variant="outline" className="text-zinc-200">Add vehicle</Button></Link>
        <Link href="/dashboard/owner/bookings"><Button variant="outline" className="text-zinc-200">Bookings</Button></Link>
      </div>

      <h2 className="mt-10 text-lg font-semibold text-white">Your vehicles (preview)</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {vehicles.slice(0, 4).map((v) => (
          <Card key={v.id}>
            <CardContent className="flex items-center justify-between pt-4">
              <div>
                <p className="font-medium text-white">{v.year} {v.make} {v.model}</p>
                <p className="text-sm text-zinc-500">{formatPHPPerDay(Number(v.dailyRate))} · {v.licensePlate}</p>
              </div>
              <Badge status={v.status} />
            </CardContent>
          </Card>
        ))}
        {!vehicles.length && <p className="text-zinc-500">No vehicles yet. Add your first listing.</p>}
      </div>
    </DashboardShell>
  );
}

export default function Page() {
  return (
    <Guard role="owner">
      <OwnerOverview />
    </Guard>
  );
}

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
import { formatPHPWhole } from "@/lib/currency";

function AdminOverview() {
  const { token } = useAuth();

  const { data, loading, error } = useApiLoad(
    async () => {
      if (!token) return { stats: { totalUsers: 0, totalVehicles: 0, totalBookings: 0, pendingVehicles: 0, pendingVerifications: 0, totalRevenue: 0 }, pending: [] as Vehicle[], bookings: [] as Booking[] };
      const [stats, pending, bookings] = await Promise.all([
        api.stats(token),
        api.vehicles({ status: "pending" }),
        api.bookings(token),
      ]);
      return { stats, pending, bookings };
    },
    [token],
    { stats: { totalUsers: 0, totalVehicles: 0, totalBookings: 0, pendingVehicles: 0, pendingVerifications: 0, totalRevenue: 0 }, pending: [], bookings: [] }
  );

  const { stats, pending, bookings } = data;

  return (
    <DashboardShell role="admin" title="Admin Dashboard" subtitle="Platform overview and quick actions">
      {loading && <p className="text-zinc-400">Loading...</p>}
      <ErrorBanner message={error} />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard label="Users" value={stats.totalUsers} />
        <StatCard label="Vehicles" value={stats.totalVehicles} />
        <StatCard label="Bookings" value={stats.totalBookings} />
        <StatCard label="Vehicles pending" value={stats.pendingVehicles} />
        <StatCard label="Users to verify" value={stats.pendingVerifications ?? 0} />
        <StatCard label="Revenue" value={formatPHPWhole(Number(stats.totalRevenue))} />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link href="/dashboard/admin/approvals"><Button>Vehicle approvals ({pending.length})</Button></Link>
        <Link href="/dashboard/admin/users"><Button variant="outline" className="text-zinc-200">Verify users ({stats.pendingVerifications ?? 0})</Button></Link>
        <Link href="/dashboard/admin/vehicles"><Button variant="outline" className="text-zinc-200">All vehicles</Button></Link>
        <Link href="/vehicles"><Button variant="outline" className="text-zinc-200">Public catalog</Button></Link>
      </div>

      <h2 className="mt-10 text-lg font-semibold text-white">Pending vehicles</h2>
      <div className="mt-4 space-y-3">
        {pending.slice(0, 3).map((v) => (
          <Card key={v.id}>
            <CardContent className="flex justify-between pt-4">
              <span className="text-white">{v.year} {v.make} {v.model}</span>
              <Badge status={v.status} />
            </CardContent>
          </Card>
        ))}
        {!pending.length && <p className="text-zinc-500">No pending approvals.</p>}
        {pending.length > 3 && (
          <Link href="/dashboard/admin/approvals" className="text-sm text-emerald-400 hover:underline">View all pending →</Link>
        )}
      </div>

      <h2 className="mt-10 text-lg font-semibold text-white">Recent bookings</h2>
      <div className="mt-4 space-y-2">
        {bookings.slice(0, 5).map((b) => (
          <Card key={b.id}>
            <CardContent className="flex justify-between pt-4 text-sm">
              <span>{b.vehicleMake} {b.vehicleModel} — {b.customerName}</span>
              <Badge status={b.status} />
            </CardContent>
          </Card>
        ))}
      </div>
    </DashboardShell>
  );
}

export default function Page() {
  return (
    <Guard role="admin">
      <AdminOverview />
    </Guard>
  );
}

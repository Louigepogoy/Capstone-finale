"use client";

import { useAuth } from "@/lib/auth";
import { api, Booking } from "@/lib/api";
import { useApiLoad } from "@/hooks/use-api-load";
import { Guard } from "@/components/guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/badge";
import { ErrorBanner } from "@/components/error-banner";
import { formatPHP } from "@/lib/currency";

function AdminBookings() {
  const { token } = useAuth();
  const { data: bookings, loading, error } = useApiLoad<Booking[]>(
    async () => (token ? api.bookings(token) : []),
    [token],
    []
  );

  return (
    <DashboardShell role="admin" title="All Bookings" subtitle="Every rental request on the platform">
      {loading && <p className="text-zinc-400">Loading...</p>}
      <ErrorBanner message={error} />

      <div className="space-y-3">
        {bookings.map((b) => (
          <Card key={b.id}>
            <CardContent className="flex flex-wrap justify-between gap-3 pt-4">
              <div>
                <p className="font-medium text-white">{b.vehicleMake} {b.vehicleModel}</p>
                <p className="text-sm text-zinc-500">Customer: {b.customerName}</p>
                <p className="text-sm text-zinc-400">{b.startDate} → {b.endDate} · {formatPHP(Number(b.totalPrice))}</p>
              </div>
              <Badge status={b.status} />
            </CardContent>
          </Card>
        ))}
        {!loading && !bookings.length && <p className="text-zinc-500">No bookings yet.</p>}
      </div>
    </DashboardShell>
  );
}

export default function Page() {
  return (
    <Guard role="admin">
      <AdminBookings />
    </Guard>
  );
}

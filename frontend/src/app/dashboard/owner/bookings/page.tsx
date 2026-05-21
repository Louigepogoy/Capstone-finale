"use client";

import { useAuth } from "@/lib/auth";
import { api, Booking } from "@/lib/api";
import { useApiLoad } from "@/hooks/use-api-load";
import { Guard } from "@/components/guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/badge";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/error-banner";
import { formatPHP } from "@/lib/currency";

function OwnerBookings() {
  const { token } = useAuth();
  const { data: bookings, loading, error, reload } = useApiLoad<Booking[]>(
    async () => (token ? api.bookings(token) : []),
    [token],
    []
  );

  return (
    <DashboardShell role="owner" title="Booking Requests" subtitle="Manage customer rental requests for your vehicles">
      {loading && <p className="text-zinc-400">Loading...</p>}
      <ErrorBanner message={error} />

      <div className="space-y-4">
        {bookings.map((b) => (
          <Card key={b.id}>
            <CardContent className="flex flex-wrap items-center justify-between gap-4 pt-5">
              <div>
                <p className="font-medium text-white">{b.vehicleMake} {b.vehicleModel}</p>
                <p className="text-sm text-zinc-500">Customer: {b.customerName}</p>
                <p className="text-sm text-zinc-400">{b.startDate} → {b.endDate}</p>
                <p className="text-emerald-400 font-medium">{formatPHP(Number(b.totalPrice))}</p>
              </div>
              <div className="flex flex-col items-end gap-2">
                <Badge status={b.status} />
                {token && b.status === "pending" && (
                  <div className="flex gap-2">
                    <Button size="sm" onClick={() => void api.setBookingStatus(token, b.id, "confirmed").then(() => reload())}>Confirm</Button>
                    <Button size="sm" variant="danger" onClick={() => void api.setBookingStatus(token, b.id, "cancelled").then(() => reload())}>Decline</Button>
                  </div>
                )}
                {token && b.status === "confirmed" && (
                  <Button size="sm" onClick={() => void api.setBookingStatus(token, b.id, "active").then(() => reload())}>Mark active</Button>
                )}
                {token && b.status === "active" && (
                  <Button size="sm" onClick={() => void api.setBookingStatus(token, b.id, "completed").then(() => reload())}>Complete</Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
        {!loading && !bookings.length && <p className="text-zinc-500">No booking requests yet.</p>}
      </div>
    </DashboardShell>
  );
}

export default function Page() {
  return (
    <Guard role="owner">
      <OwnerBookings />
    </Guard>
  );
}

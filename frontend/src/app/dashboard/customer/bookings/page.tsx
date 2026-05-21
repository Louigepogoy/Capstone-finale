"use client";

import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { api, Booking } from "@/lib/api";
import { useApiLoad } from "@/hooks/use-api-load";
import { Guard } from "@/components/guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/badge";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/error-banner";
import { formatPHP } from "@/lib/currency";

function CustomerBookings() {
  const { token } = useAuth();
  const { data: bookings, loading, error, reload } = useApiLoad<Booking[]>(
    async () => (token ? api.bookings(token) : []),
    [token],
    []
  );

  return (
    <DashboardShell role="customer" title="My Bookings" subtitle="View and manage your rental requests">
      {loading && <p className="text-zinc-400">Loading...</p>}
      <ErrorBanner message={error} />
      <Link href="/vehicles"><Button className="mb-6">Book another vehicle</Button></Link>

      <div className="space-y-4">
        {bookings.map((b) => (
          <Card key={b.id}>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>{b.vehicleMake} {b.vehicleModel}</CardTitle>
              <Badge status={b.status} />
            </CardHeader>
            <CardContent className="flex flex-wrap items-center justify-between gap-3">
              <div className="text-sm text-zinc-400">
                <p>{b.startDate} → {b.endDate}</p>
                <p className="font-medium text-emerald-400">{formatPHP(Number(b.totalPrice))}</p>
                {b.licensePlate && <p className="text-zinc-500">Plate: {b.licensePlate}</p>}
              </div>
              {["pending", "confirmed"].includes(b.status) && token && (
                <Button variant="danger" size="sm" onClick={() => void api.setBookingStatus(token, b.id, "cancelled").then(() => reload())}>
                  Cancel booking
                </Button>
              )}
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
    <Guard role="customer">
      <CustomerBookings />
    </Guard>
  );
}

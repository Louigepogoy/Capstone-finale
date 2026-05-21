"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { api, Booking } from "@/lib/api";
import { Guard } from "@/components/guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/badge";
import { Button } from "@/components/ui/button";

function CustomerDash() {
  const { token } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);

  async function load() {
    if (!token) return;
    setBookings(await api.bookings(token));
  }

  useEffect(() => { load(); }, [token]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-white">My Bookings</h1>
        <Link href="/vehicles"><Button>Browse</Button></Link>
      </div>
      <div className="mt-6 space-y-4">
        {bookings.map((b) => (
          <Card key={b.id}>
            <CardHeader className="flex flex-row justify-between">
              <CardTitle>{b.vehicleMake} {b.vehicleModel}</CardTitle>
              <Badge status={b.status} />
            </CardHeader>
            <CardContent className="flex justify-between">
              <span className="text-zinc-400">{b.startDate} → {b.endDate} · ${b.totalPrice}</span>
              {["pending", "confirmed"].includes(b.status) && token && (
                <Button variant="danger" size="sm" onClick={() => api.setBookingStatus(token, b.id, "cancelled").then(load)}>Cancel</Button>
              )}
            </CardContent>
          </Card>
        ))}
        {!bookings.length && <p className="text-zinc-500">No bookings yet.</p>}
      </div>
    </div>
  );
}

export default function Page() {
  return <Guard role="customer"><CustomerDash /></Guard>;
}

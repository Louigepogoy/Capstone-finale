"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { api, Booking, Vehicle } from "@/lib/api";
import { Guard } from "@/components/guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function OwnerDash() {
  const { user, token } = useAuth();
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [form, setForm] = useState({ make: "", model: "", year: "2024", licensePlate: "", dailyRate: "", description: "" });

  async function load() {
    if (!token || !user) return;
    const [v, b] = await Promise.all([
      api.vehicles({ ownerId: String(user.id) }),
      api.bookings(token),
    ]);
    setVehicles(v);
    setBookings(b);
  }

  useEffect(() => { load(); }, [token, user]);

  async function addVehicle(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    await api.addVehicle(token, { ...form, year: Number(form.year), dailyRate: Number(form.dailyRate) });
    setForm({ make: "", model: "", year: "2024", licensePlate: "", dailyRate: "", description: "" });
    load();
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10">
      <h1 className="text-2xl font-bold text-white">Owner Dashboard</h1>

      <Card className="mt-6">
        <CardHeader><CardTitle>Add Vehicle</CardTitle></CardHeader>
        <CardContent>
          <form onSubmit={addVehicle} className="grid gap-3 sm:grid-cols-2">
            <div><Label>Make</Label><Input value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} required /></div>
            <div><Label>Model</Label><Input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} required /></div>
            <div><Label>Year</Label><Input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} required /></div>
            <div><Label>Plate</Label><Input value={form.licensePlate} onChange={(e) => setForm({ ...form, licensePlate: e.target.value })} required /></div>
            <div><Label>Daily $</Label><Input value={form.dailyRate} onChange={(e) => setForm({ ...form, dailyRate: e.target.value })} required /></div>
            <div className="sm:col-span-2"><Label>Description</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
            <Button type="submit" className="sm:col-span-2">Submit for Approval</Button>
          </form>
        </CardContent>
      </Card>

      <h2 className="mt-10 text-lg font-semibold text-white">My Vehicles</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {vehicles.map((v) => (
          <Card key={v.id}><CardContent className="pt-4 flex justify-between">
            <span>{v.year} {v.make} {v.model}</span><Badge status={v.status} />
          </CardContent></Card>
        ))}
      </div>

      <h2 className="mt-10 text-lg font-semibold text-white">Bookings</h2>
      <div className="mt-4 space-y-3">
        {bookings.map((b) => (
          <Card key={b.id}><CardContent className="pt-4 flex flex-wrap justify-between gap-2">
            <span>{b.vehicleMake} {b.vehicleModel} — {b.customerName} · ${b.totalPrice} <Badge status={b.status} /></span>
            {token && b.status === "pending" && (
              <span className="flex gap-2">
                <Button size="sm" onClick={() => api.setBookingStatus(token, b.id, "confirmed").then(load)}>Confirm</Button>
                <Button size="sm" variant="danger" onClick={() => api.setBookingStatus(token, b.id, "cancelled").then(load)}>Decline</Button>
              </span>
            )}
            {token && b.status === "confirmed" && <Button size="sm" onClick={() => api.setBookingStatus(token, b.id, "active").then(load)}>Active</Button>}
            {token && b.status === "active" && <Button size="sm" onClick={() => api.setBookingStatus(token, b.id, "completed").then(load)}>Complete</Button>}
          </CardContent></Card>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  return <Guard role="owner"><OwnerDash /></Guard>;
}

"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { useApiLoad } from "@/hooks/use-api-load";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/badge";
import { VehicleGallery } from "@/components/vehicle-gallery";
import { formatPHP, formatPHPPerDay } from "@/lib/currency";

export default function VehiclePage() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const router = useRouter();
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [msg, setMsg] = useState("");
  const [bookErr, setBookErr] = useState("");
  const [booking, setBooking] = useState(false);

  const vehicleId = Number(id);
  const dateKey = start && end ? `${start}-${end}` : "none";

  const { data: v, loading, error } = useApiLoad(
    () => api.vehicle(vehicleId, start && end ? { startDate: start, endDate: end } : undefined),
    [vehicleId, dateKey],
    { id: 0, make: "", model: "", year: 0, licensePlate: "", dailyRate: 0, status: "", ownerId: 0 }
  );
  const vehicle = v.id ? v : null;

  async function book(e: React.FormEvent) {
    e.preventDefault();
    if (!token || user?.role !== "customer") {
      router.push("/login");
      return;
    }
    if (user.verificationStatus !== "verified") {
      setBookErr("Your account must be verified by admin before booking.");
      return;
    }
    setBooking(true);
    setBookErr("");
    setMsg("");
    try {
      await api.book(token, { vehicleId, startDate: start, endDate: end });
      setMsg("Booking submitted!");
    } catch (e) {
      setBookErr(e instanceof Error ? e.message : "Booking failed");
    } finally {
      setBooking(false);
    }
  }

  if (loading) return <p className="p-10 text-center text-zinc-400">Loading...</p>;
  if (error || !vehicle) return <p className="p-10 text-center text-red-400">{error || "Vehicle not found"}</p>;

  const days = start && end ? Math.max(0, Math.ceil((+new Date(end) - +new Date(start)) / 86400000)) : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <div className="grid gap-8 lg:grid-cols-2">
        <VehicleGallery photos={vehicle.photos} />
        <div>
          <h1 className="text-3xl font-bold text-white">{vehicle.year} {vehicle.make} {vehicle.model}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            <Badge status={vehicle.status} />
            {vehicle.available === false && <Badge status="unavailable" />}
            <span className="text-2xl font-bold text-emerald-400">{formatPHPPerDay(Number(vehicle.dailyRate))}</span>
          </div>
          <p className="mt-4 text-zinc-400">{vehicle.description || "No description"}</p>
          <p className="text-sm text-zinc-500">Plate: {vehicle.licensePlate}</p>

          {vehicle.status === "approved" && (
            <Card className="mt-8 border-zinc-800">
              <CardHeader><CardTitle>Book this vehicle</CardTitle></CardHeader>
              <CardContent>
                {user?.role !== "customer" ? (
                  <p className="text-sm text-zinc-400">
                    <Link href="/login" className="text-emerald-400">Sign in as customer</Link> to book.
                  </p>
                ) : user.verificationStatus !== "verified" ? (
                  <p className="text-sm text-amber-400">Account verification pending. Admin must approve your license first.</p>
                ) : (
                  <form onSubmit={book} className="space-y-4">
                    <div><Label>Pick-up</Label><Input type="date" value={start} onChange={(e) => setStart(e.target.value)} required /></div>
                    <div><Label>Return</Label><Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} required /></div>
                    {days > 0 && <p className="text-emerald-400">Est. {formatPHP(days * Number(vehicle.dailyRate))} ({days} days)</p>}
                    {vehicle.available === false && start && end && (
                      <p className="text-sm text-red-400">Not available for selected dates.</p>
                    )}
                    {bookErr && <p className="text-sm text-red-400">{bookErr}</p>}
                    {msg && <p className="text-sm text-green-400">{msg}</p>}
                    <Button type="submit" disabled={booking || vehicle.available === false}>Request booking</Button>
                  </form>
                )}
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

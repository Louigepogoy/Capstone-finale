"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { api, Vehicle } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/badge";

export default function VehiclePage() {
  const { id } = useParams();
  const { user, token } = useAuth();
  const router = useRouter();
  const [v, setV] = useState<Vehicle | null>(null);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [msg, setMsg] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    api.vehicle(Number(id)).then(setV).catch(() => setErr("Not found"));
  }, [id]);

  async function book(e: React.FormEvent) {
    e.preventDefault();
    if (!token || user?.role !== "customer") { router.push("/login"); return; }
    try {
      await api.book(token, { vehicleId: Number(id), startDate: start, endDate: end });
      setMsg("Booking submitted!");
      setErr("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    }
  }

  if (!v) return <p className="p-10 text-center text-zinc-400">{err || "Loading..."}</p>;

  const days = start && end ? Math.max(0, Math.ceil((+new Date(end) - +new Date(start)) / 86400000)) : 0;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="text-3xl font-bold text-white">{v.year} {v.make} {v.model}</h1>
      <div className="mt-2 flex gap-2"><Badge status={v.status} /><span className="text-emerald-400 text-2xl font-bold">${v.dailyRate}/day</span></div>
      <p className="mt-4 text-zinc-400">{v.description || "No description"}</p>
      <p className="text-sm text-zinc-500">Plate: {v.licensePlate}</p>

      {v.status === "approved" && (
        <Card className="mt-8">
          <CardHeader><CardTitle>Book</CardTitle></CardHeader>
          <CardContent>
            {user?.role !== "customer" ? (
              <p className="text-sm text-zinc-400"><Link href="/login" className="text-emerald-400">Login as customer</Link> to book.</p>
            ) : (
              <form onSubmit={book} className="space-y-4">
                <div><Label>Start</Label><Input type="date" value={start} onChange={(e) => setStart(e.target.value)} required /></div>
                <div><Label>End</Label><Input type="date" value={end} onChange={(e) => setEnd(e.target.value)} required /></div>
                {days > 0 && <p className="text-emerald-400">Est. ${(days * v.dailyRate).toFixed(2)} ({days} days)</p>}
                {err && <p className="text-red-400 text-sm">{err}</p>}
                {msg && <p className="text-green-400 text-sm">{msg}</p>}
                <Button type="submit">Request Booking</Button>
              </form>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

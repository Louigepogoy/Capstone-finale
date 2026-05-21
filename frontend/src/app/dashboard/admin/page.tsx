"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { api, Booking, User, Vehicle } from "@/lib/api";
import { Guard } from "@/components/guard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/badge";
import { Button } from "@/components/ui/button";

function AdminDash() {
  const { token } = useAuth();
  const [stats, setStats] = useState({ totalUsers: 0, totalVehicles: 0, totalBookings: 0, pendingVehicles: 0, totalRevenue: 0 });
  const [pending, setPending] = useState<Vehicle[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  async function load() {
    if (!token) return;
    const [s, p, u, b] = await Promise.all([
      api.stats(token),
      api.vehicles({ status: "pending" }),
      api.users(token),
      api.bookings(token),
    ]);
    setStats(s);
    setPending(p);
    setUsers(u);
    setBookings(b);
  }

  useEffect(() => { load(); }, [token]);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-5">
        {[
          ["Users", stats.totalUsers],
          ["Vehicles", stats.totalVehicles],
          ["Bookings", stats.totalBookings],
          ["Pending", stats.pendingVehicles],
          ["Revenue", `$${stats.totalRevenue.toFixed(0)}`],
        ].map(([l, v]) => (
          <Card key={l as string}><CardContent className="pt-4"><p className="text-xs text-zinc-500">{l}</p><p className="text-xl font-bold text-emerald-400">{v}</p></CardContent></Card>
        ))}
      </div>

      <h2 className="mt-10 font-semibold text-white">Approve Vehicles</h2>
      <div className="mt-4 space-y-3">
        {pending.map((v) => (
          <Card key={v.id}><CardContent className="flex justify-between pt-4">
            <span>{v.year} {v.make} {v.model} — ${v.dailyRate}/day</span>
            {token && (
              <span className="flex gap-2">
                <Button size="sm" onClick={() => api.setVehicleStatus(token, v.id, "approved").then(load)}>Approve</Button>
                <Button size="sm" variant="danger" onClick={() => api.setVehicleStatus(token, v.id, "rejected").then(load)}>Reject</Button>
              </span>
            )}
          </CardContent></Card>
        ))}
        {!pending.length && <p className="text-zinc-500">No pending vehicles.</p>}
      </div>

      <h2 className="mt-10 font-semibold text-white">Users</h2>
      <div className="mt-4 overflow-x-auto rounded border border-zinc-800">
        <table className="w-full text-sm">
          <thead className="bg-zinc-900 text-zinc-400"><tr><th className="p-3 text-left">Name</th><th className="p-3 text-left">Email</th><th className="p-3 text-left">Role</th><th></th></tr></thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-zinc-800">
                <td className="p-3">{u.fullName}</td><td className="p-3">{u.email}</td><td className="p-3">{u.role}</td>
                <td className="p-3">{u.role !== "admin" && token && <Button size="sm" variant="danger" onClick={() => api.deleteUser(token, u.id).then(load)}>Delete</Button>}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mt-10 font-semibold text-white">Recent Bookings</h2>
      <div className="mt-4 space-y-2">
        {bookings.slice(0, 10).map((b) => (
          <Card key={b.id}><CardContent className="flex justify-between pt-4 text-sm">
            <span>{b.vehicleMake} {b.vehicleModel} — {b.customerName}</span><Badge status={b.status} />
          </CardContent></Card>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  return <Guard role="admin"><AdminDash /></Guard>;
}

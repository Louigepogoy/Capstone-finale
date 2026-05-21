"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api, Vehicle } from "@/lib/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/badge";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

export default function VehiclesPage() {
  const [list, setList] = useState<Vehicle[]>([]);
  const [search, setSearch] = useState("");
  const [err, setErr] = useState("");

  async function load(q?: string) {
    try {
      setList(await api.vehicles({ status: "approved", ...(q ? { search: q } : {}) }));
      setErr("");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Error");
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <h1 className="text-2xl font-bold text-white">Browse Vehicles</h1>
      <form className="mt-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); load(search); }}>
        <Input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="max-w-md" />
        <Button type="submit">Search</Button>
      </form>
      {err && <p className="mt-4 text-red-400">{err}</p>}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {list.map((v) => (
          <Link key={v.id} href={`/vehicles/${v.id}`}>
            <Card className="hover:border-emerald-700">
              <CardHeader className="flex flex-row justify-between">
                <CardTitle>{v.year} {v.make} {v.model}</CardTitle>
                <Badge status={v.status} />
              </CardHeader>
              <CardContent>
                <p className="text-xl font-bold text-emerald-400">${v.dailyRate}/day</p>
                <p className="text-sm text-zinc-500">{v.licensePlate}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
      {!err && !list.length && <p className="mt-8 text-zinc-500">No approved vehicles yet. Owners can list, admin must approve.</p>}
    </div>
  );
}

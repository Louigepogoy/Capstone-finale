"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { api } from "@/lib/api";
import { Guard } from "@/components/guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/badge";

const photoHint = "Paste public image URL for each required angle";

function AddVehicle() {
  const { user, token } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    make: "",
    model: "",
    year: "2024",
    licensePlate: "",
    dailyRate: "",
    description: "",
    photoOwnerSelfie: "",
    photoFront: "",
    photoBack: "",
    photoInterior: "",
    photoExtra: "",
  });
  const [err, setErr] = useState("");
  const [saving, setSaving] = useState(false);

  if (user && user.verificationStatus !== "verified") {
    return (
      <DashboardShell role="owner" title="Add Vehicle" subtitle="Verification required">
        <Card className="border-amber-900/50 bg-amber-950/20">
          <CardContent className="pt-6">
            <p className="text-amber-200">Your account must be verified by admin before listing vehicles.</p>
            <Badge status={user.verificationStatus || "pending"} />
            <p className="mt-2 text-sm text-zinc-500">Status: {user.verificationStatus}</p>
          </CardContent>
        </Card>
      </DashboardShell>
    );
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!token) return;
    setSaving(true);
    setErr("");
    try {
      await api.addVehicle(token, {
        make: form.make,
        model: form.model,
        year: Number(form.year),
        licensePlate: form.licensePlate,
        dailyRate: Number(form.dailyRate),
        description: form.description || undefined,
        photoOwnerSelfie: form.photoOwnerSelfie,
        photoFront: form.photoFront,
        photoBack: form.photoBack,
        photoInterior: form.photoInterior,
        photoExtra: form.photoExtra,
      });
      router.push("/dashboard/owner/vehicles");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed to add vehicle");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashboardShell role="owner" title="Add Vehicle" subtitle="Upload 5 photos — admin will review before listing goes live">
      <Card className="max-w-3xl">
        <CardHeader>
          <CardTitle>Vehicle details & photos</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
            <div><Label>Make</Label><Input value={form.make} onChange={(e) => setForm({ ...form, make: e.target.value })} required /></div>
            <div><Label>Model</Label><Input value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} required /></div>
            <div><Label>Year</Label><Input value={form.year} onChange={(e) => setForm({ ...form, year: e.target.value })} required /></div>
            <div><Label>License plate</Label><Input value={form.licensePlate} onChange={(e) => setForm({ ...form, licensePlate: e.target.value })} required /></div>
            <div><Label>Daily rate (₱ PHP)</Label><Input value={form.dailyRate} onChange={(e) => setForm({ ...form, dailyRate: e.target.value })} placeholder="2500" required /></div>
            <div className="sm:col-span-2"><Label>Description</Label><Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>

            <div className="sm:col-span-2 border-t border-zinc-800 pt-4">
              <p className="mb-3 text-sm font-medium text-emerald-400">5 required photos</p>
            </div>
            <div className="sm:col-span-2">
              <Label>1. Owner selfie with vehicle</Label>
              <Input value={form.photoOwnerSelfie} onChange={(e) => setForm({ ...form, photoOwnerSelfie: e.target.value })} placeholder="https://..." required />
              <p className="text-xs text-zinc-600">{photoHint}</p>
            </div>
            <div><Label>2. Front of car</Label><Input value={form.photoFront} onChange={(e) => setForm({ ...form, photoFront: e.target.value })} required /></div>
            <div><Label>3. Back of car</Label><Input value={form.photoBack} onChange={(e) => setForm({ ...form, photoBack: e.target.value })} required /></div>
            <div><Label>4. Inside / interior</Label><Input value={form.photoInterior} onChange={(e) => setForm({ ...form, photoInterior: e.target.value })} required /></div>
            <div><Label>5. Side or extra angle</Label><Input value={form.photoExtra} onChange={(e) => setForm({ ...form, photoExtra: e.target.value })} required /></div>

            {err && <p className="text-sm text-red-400 sm:col-span-2">{err}</p>}
            <Button type="submit" className="sm:col-span-2" disabled={saving}>
              {saving ? "Submitting..." : "Submit for approval"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </DashboardShell>
  );
}

export default function Page() {
  return (
    <Guard role="owner">
      <AddVehicle />
    </Guard>
  );
}

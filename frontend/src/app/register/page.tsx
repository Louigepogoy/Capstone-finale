"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const photoHint = "Paste image URL (e.g. from Imgur, Google Drive public link)";

export default function RegisterPage() {
  const { register } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    phone: "",
    role: "customer" as "customer" | "owner",
    licenseNumber: "",
    licenseFrontUrl: "",
    licenseBackUrl: "",
    selfieUrl: "",
  });
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    try {
      const u = await register({
        email: form.email,
        password: form.password,
        fullName: form.fullName,
        phone: form.phone || undefined,
        role: form.role,
        licenseNumber: form.licenseNumber,
        licenseFrontUrl: form.licenseFrontUrl,
        licenseBackUrl: form.licenseBackUrl,
        selfieUrl: form.selfieUrl,
      });
      router.push(u.role === "owner" ? "/dashboard/owner" : "/dashboard/customer");
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Failed");
    }
  }

  return (
    <div className="mx-auto max-w-lg px-4 py-12">
      <Card>
        <CardHeader>
          <CardTitle>Create account</CardTitle>
          <p className="text-sm text-zinc-500">License verification required — admin will approve before you can book or list vehicles.</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <div>
              <Label>Role</Label>
              <select
                className="mt-1 h-10 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 text-sm text-white"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value as "customer" | "owner" })}
              >
                <option value="customer">Customer — rent vehicles</option>
                <option value="owner">Owner — list vehicles</option>
              </select>
            </div>
            <div><Label>Full name</Label><Input value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} required /></div>
            <div><Label>Email</Label><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required /></div>
            <div><Label>Phone</Label><Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
            <div><Label>Password</Label><Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} minLength={6} required /></div>

            <hr className="border-zinc-800" />
            <p className="text-sm font-medium text-emerald-400">Driver&apos;s license verification</p>
            <div><Label>License number</Label><Input value={form.licenseNumber} onChange={(e) => setForm({ ...form, licenseNumber: e.target.value })} placeholder="N01-XX-XXXXXX" required /></div>
            <div><Label>License front photo URL</Label><Input value={form.licenseFrontUrl} onChange={(e) => setForm({ ...form, licenseFrontUrl: e.target.value })} placeholder="https://..." required /><p className="text-xs text-zinc-600">{photoHint}</p></div>
            <div><Label>License back photo URL</Label><Input value={form.licenseBackUrl} onChange={(e) => setForm({ ...form, licenseBackUrl: e.target.value })} placeholder="https://..." required /></div>
            <div><Label>Selfie holding license URL</Label><Input value={form.selfieUrl} onChange={(e) => setForm({ ...form, selfieUrl: e.target.value })} placeholder="https://..." required /><p className="text-xs text-zinc-600">Clear selfie with your face and license visible</p></div>

            {err && <p className="text-sm text-red-400">{err}</p>}
            <Button type="submit" className="w-full">Submit for verification</Button>
          </form>
          <p className="mt-4 text-center text-sm"><Link href="/login" className="text-emerald-400">Sign in</Link></p>
        </CardContent>
      </Card>
    </div>
  );
}

"use client";

import { useAuth } from "@/lib/auth";
import { api, User, VerificationStatus } from "@/lib/api";
import { useApiLoad } from "@/hooks/use-api-load";
import { Guard } from "@/components/guard";
import { DashboardShell } from "@/components/dashboard-shell";
import { Badge } from "@/components/badge";
import { Button } from "@/components/ui/button";
import { ErrorBanner } from "@/components/error-banner";

function AdminUsers() {
  const { token } = useAuth();
  const { data: users, loading, error, reload } = useApiLoad<User[]>(
    async () => (token ? api.users(token) : []),
    [token],
    []
  );

  const pending = users.filter((u) => u.verificationStatus === "pending" && u.role !== "admin");

  return (
    <DashboardShell role="admin" title="Users & Verification" subtitle="Verify customer and owner licenses">
      {loading && <p className="text-zinc-400">Loading...</p>}
      <ErrorBanner message={error} />

      {pending.length > 0 && (
        <div className="mb-8 space-y-4">
          <h2 className="text-lg font-semibold text-amber-400">Pending verification ({pending.length})</h2>
          {pending.map((u) => (
            <div key={u.id} className="rounded-xl border border-amber-900/50 bg-zinc-900/80 p-4">
              <div className="flex flex-wrap justify-between gap-4">
                <div>
                  <p className="font-medium text-white">{u.fullName} — {u.role}</p>
                  <p className="text-sm text-zinc-500">{u.email}</p>
                  <p className="text-sm text-zinc-400">License: {u.licenseNumber}</p>
                </div>
                <Badge status={u.verificationStatus || "pending"} />
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                {u.selfieUrl && (
                  <a href={u.selfieUrl} target="_blank" rel="noreferrer" className="block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={u.selfieUrl} alt="Selfie" className="aspect-video rounded-lg object-cover" />
                    <p className="mt-1 text-xs text-zinc-500">Selfie</p>
                  </a>
                )}
                {u.licenseFrontUrl && (
                  <a href={u.licenseFrontUrl} target="_blank" rel="noreferrer" className="block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={u.licenseFrontUrl} alt="License front" className="aspect-video rounded-lg object-cover" />
                    <p className="mt-1 text-xs text-zinc-500">License front</p>
                  </a>
                )}
                {u.licenseBackUrl && (
                  <a href={u.licenseBackUrl} target="_blank" rel="noreferrer" className="block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={u.licenseBackUrl} alt="License back" className="aspect-video rounded-lg object-cover" />
                    <p className="mt-1 text-xs text-zinc-500">License back</p>
                  </a>
                )}
              </div>
              {token && (
                <div className="mt-4 flex gap-2">
                  <Button size="sm" onClick={() => void api.verifyUser(token, u.id, "verified").then(() => reload())}>
                    Approve license
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => void api.verifyUser(token, u.id, "rejected").then(() => reload())}>
                    Reject
                  </Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <h2 className="text-lg font-semibold text-white">All users</h2>
      <div className="mt-4 overflow-x-auto rounded-lg border border-zinc-800">
        <table className="w-full text-sm">
          <thead className="bg-zinc-900 text-zinc-400">
            <tr>
              <th className="p-3 text-left">Name</th>
              <th className="p-3 text-left">Email</th>
              <th className="p-3 text-left">Role</th>
              <th className="p-3 text-left">Verified</th>
              <th className="p-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id} className="border-t border-zinc-800">
                <td className="p-3 text-white">{u.fullName}</td>
                <td className="p-3 text-zinc-400">{u.email}</td>
                <td className="p-3 capitalize">{u.role}</td>
                <td className="p-3"><Badge status={u.verificationStatus || "pending"} /></td>
                <td className="p-3">
                  {u.role !== "admin" && token && (
                    <div className="flex flex-wrap gap-1">
                      {u.verificationStatus !== "verified" && (
                        <Button size="sm" onClick={() => void api.verifyUser(token, u.id, "verified" as VerificationStatus).then(() => reload())}>Verify</Button>
                      )}
                      <Button size="sm" variant="danger" onClick={() => void api.deleteUser(token, u.id).then(() => reload())}>Delete</Button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardShell>
  );
}

export default function Page() {
  return (
    <Guard role="admin">
      <AdminUsers />
    </Guard>
  );
}

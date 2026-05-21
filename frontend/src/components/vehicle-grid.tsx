"use client";

import Link from "next/link";
import { Car, Images } from "lucide-react";
import { Vehicle } from "@/lib/api";
import { formatPHPPerDay } from "@/lib/currency";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/badge";

export function VehicleGrid({
  vehicles,
  showStatus = false,
  linkToDetail = true,
  emptyMessage = "No vehicles to show.",
}: {
  vehicles: Vehicle[];
  showStatus?: boolean;
  linkToDetail?: boolean;
  emptyMessage?: string;
}) {
  if (!vehicles.length) {
    return <p className="py-8 text-center text-zinc-500">{emptyMessage}</p>;
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {vehicles.map((v) => {
        const thumb = v.photos?.front || v.imageUrl;
        const photoCount = v.photos
          ? Object.values(v.photos).filter(Boolean).length
          : thumb
            ? 1
            : 0;

        const card = (
          <Card className="h-full border-zinc-800 transition hover:border-emerald-700/60">
            <div className="relative aspect-video bg-zinc-800">
              {thumb ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={thumb} alt={`${v.make} ${v.model}`} className="h-full w-full rounded-t-xl object-cover" />
              ) : (
                <div className="flex h-full items-center justify-center">
                  <Car className="h-12 w-12 text-zinc-600" />
                </div>
              )}
              {photoCount > 0 && (
                <span className="absolute right-2 top-2 flex items-center gap-1 rounded bg-black/70 px-2 py-0.5 text-xs text-white">
                  <Images className="h-3 w-3" /> {photoCount}
                </span>
              )}
              {v.available === false && (
                <span className="absolute left-2 top-2 rounded bg-red-900/90 px-2 py-0.5 text-xs text-red-200">
                  Unavailable
                </span>
              )}
            </div>
            <CardHeader className="flex flex-row items-start justify-between gap-2 pb-2">
              <CardTitle className="text-base">
                {v.year} {v.make} {v.model}
              </CardTitle>
              {showStatus ? <Badge status={v.status} /> : null}
            </CardHeader>
            <CardContent>
              <p className="text-xl font-bold text-emerald-400">{formatPHPPerDay(Number(v.dailyRate))}</p>
              <p className="mt-1 text-sm text-zinc-500">{v.licensePlate}</p>
            </CardContent>
          </Card>
        );

        if (linkToDetail && v.status === "approved") {
          return (
            <Link key={v.id} href={`/vehicles/${v.id}`} className="block">
              {card}
            </Link>
          );
        }
        return <div key={v.id}>{card}</div>;
      })}
    </div>
  );
}

export function VehicleGridHeader({
  title,
  subtitle,
  viewAllHref,
}: {
  title: string;
  subtitle?: string;
  viewAllHref?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-2xl font-bold text-white">{title}</h2>
        {subtitle && <p className="mt-1 text-sm text-zinc-500">{subtitle}</p>}
      </div>
      {viewAllHref && (
        <Link href={viewAllHref} className="text-sm text-emerald-400 hover:underline">
          View all →
        </Link>
      )}
    </div>
  );
}

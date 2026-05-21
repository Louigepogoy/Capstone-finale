"use client";

import { useState } from "react";
import { VehiclePhotos } from "@/lib/api";

const LABELS: Record<keyof VehiclePhotos, string> = {
  ownerSelfie: "Owner selfie",
  front: "Front",
  back: "Back",
  interior: "Interior",
  extra: "Side / Extra",
};

export function VehicleGallery({ photos }: { photos?: VehiclePhotos }) {
  const items = photos
    ? (Object.keys(LABELS) as (keyof VehiclePhotos)[])
        .map((key) => ({ key, label: LABELS[key], url: photos[key] }))
        .filter((x) => x.url)
    : [];

  const [active, setActive] = useState(0);

  if (!items.length) {
    return (
      <div className="flex aspect-video items-center justify-center rounded-xl bg-zinc-800 text-zinc-500">
        No photos
      </div>
    );
  }

  return (
    <div>
      <div className="relative aspect-video overflow-hidden rounded-xl bg-zinc-800">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={items[active].url} alt={items[active].label} className="h-full w-full object-cover" />
        <span className="absolute bottom-2 left-2 rounded bg-black/60 px-2 py-1 text-xs text-white">
          {items[active].label} ({active + 1}/{items.length})
        </span>
      </div>
      <div className="mt-3 grid grid-cols-5 gap-2">
        {items.map((item, i) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setActive(i)}
            className={`overflow-hidden rounded-lg border-2 transition ${
              i === active ? "border-emerald-500" : "border-zinc-700 opacity-70 hover:opacity-100"
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={item.url} alt={item.label} className="aspect-square w-full object-cover" />
          </button>
        ))}
      </div>
    </div>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";
import { api, Vehicle } from "@/lib/api";
import { useApiLoad } from "@/hooks/use-api-load";
import { VehicleGrid, VehicleGridHeader } from "@/components/vehicle-grid";
import { BrowseFilters, BrowseFilterState, filtersToParams } from "@/components/browse-filters";
import { ErrorBanner } from "@/components/error-banner";
import { Button } from "@/components/ui/button";

const defaultFilters: BrowseFilterState = {
  search: "",
  startDate: "",
  endDate: "",
  sort: "price_asc",
  minPrice: "",
  maxPrice: "",
  onlyAvailable: false,
};

export function HomeBrowse() {
  const [filters, setFilters] = useState(defaultFilters);
  const [query, setQuery] = useState(defaultFilters);

  const { data: vehicles, loading, error } = useApiLoad<Vehicle[]>(
    () => api.vehicles(filtersToParams(query)),
    [query],
    []
  );

  return (
    <section className="border-t border-zinc-800 bg-zinc-950/50 py-16">
      <div className="mx-auto max-w-6xl px-4">
        <VehicleGridHeader
          title="Browse Vehicles"
          subtitle="No login required to browse. Filter by date and price (low to high)."
          viewAllHref="/vehicles"
        />

        <BrowseFilters state={filters} onChange={setFilters} onSearch={() => setQuery({ ...filters })} />

        {loading && <p className="text-zinc-400">Loading...</p>}
        <ErrorBanner message={error} />

        {!loading && !error && (
          <>
            <VehicleGrid vehicles={vehicles.slice(0, 6)} linkToDetail emptyMessage="No vehicles available yet." />
            <div className="mt-8 text-center">
              <Link href="/vehicles">
                <Button>View full catalog with all filters</Button>
              </Link>
            </div>
          </>
        )}
      </div>
    </section>
  );
}

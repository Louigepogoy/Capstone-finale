"use client";

import { useState } from "react";
import { api, Vehicle } from "@/lib/api";
import { useApiLoad } from "@/hooks/use-api-load";
import { VehicleGrid, VehicleGridHeader } from "@/components/vehicle-grid";
import { BrowseFilters, BrowseFilterState, filtersToParams } from "@/components/browse-filters";
import { ErrorBanner } from "@/components/error-banner";

const defaultFilters: BrowseFilterState = {
  search: "",
  startDate: "",
  endDate: "",
  sort: "price_asc",
  minPrice: "",
  maxPrice: "",
  onlyAvailable: false,
};

export default function VehiclesPage() {
  const [filters, setFilters] = useState<BrowseFilterState>(defaultFilters);
  const [query, setQuery] = useState(defaultFilters);

  const { data: list, loading, error } = useApiLoad<Vehicle[]>(
    () => api.vehicles(filtersToParams(query)),
    [query],
    []
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10">
      <VehicleGridHeader
        title="Browse Vehicles"
        subtitle="Filter by dates, price, and availability — prices in ₱ PHP"
      />

      <BrowseFilters
        state={filters}
        onChange={setFilters}
        onSearch={() => setQuery({ ...filters })}
      />

      {loading && <p className="mt-6 text-zinc-400">Loading vehicles...</p>}
      <ErrorBanner message={error} />

      {!loading && !error && (
        <div className="mt-8">
          <p className="mb-4 text-sm text-zinc-500">{list.length} vehicle(s) found</p>
          <VehicleGrid
            vehicles={list}
            linkToDetail
            emptyMessage="No vehicles match your filters. Try different dates or price range."
          />
        </div>
      )}
    </div>
  );
}

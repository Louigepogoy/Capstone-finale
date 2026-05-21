"use client";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { VehicleSearchParams } from "@/lib/api";

export type BrowseFilterState = {
  search: string;
  startDate: string;
  endDate: string;
  sort: VehicleSearchParams["sort"];
  minPrice: string;
  maxPrice: string;
  onlyAvailable: boolean;
};

export function BrowseFilters({
  state,
  onChange,
  onSearch,
}: {
  state: BrowseFilterState;
  onChange: (s: BrowseFilterState) => void;
  onSearch: () => void;
}) {
  return (
    <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          onSearch();
        }}
        className="grid gap-4 md:grid-cols-2 lg:grid-cols-3"
      >
        <div className="lg:col-span-2">
          <Label>Search make or model</Label>
          <Input
            placeholder="Toyota, Honda..."
            value={state.search}
            onChange={(e) => onChange({ ...state, search: e.target.value })}
          />
        </div>
        <div>
          <Label>Sort by price</Label>
          <select
            className="mt-1 h-10 w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 text-sm text-white"
            value={state.sort}
            onChange={(e) => onChange({ ...state, sort: e.target.value as BrowseFilterState["sort"] })}
          >
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Newest first</option>
          </select>
        </div>
        <div>
          <Label>Pick-up date</Label>
          <Input type="date" value={state.startDate} onChange={(e) => onChange({ ...state, startDate: e.target.value })} />
        </div>
        <div>
          <Label>Return date</Label>
          <Input type="date" value={state.endDate} onChange={(e) => onChange({ ...state, endDate: e.target.value })} />
        </div>
        <div>
          <Label>Min price (₱/day)</Label>
          <Input
            type="number"
            placeholder="0"
            value={state.minPrice}
            onChange={(e) => onChange({ ...state, minPrice: e.target.value })}
          />
        </div>
        <div>
          <Label>Max price (₱/day)</Label>
          <Input
            type="number"
            placeholder="10000"
            value={state.maxPrice}
            onChange={(e) => onChange({ ...state, maxPrice: e.target.value })}
          />
        </div>
        <div className="flex items-end gap-2 md:col-span-2 lg:col-span-3">
          <label className="flex items-center gap-2 text-sm text-zinc-400">
            <input
              type="checkbox"
              checked={state.onlyAvailable}
              onChange={(e) => onChange({ ...state, onlyAvailable: e.target.checked })}
              className="rounded"
            />
            Only show available for selected dates
          </label>
          <Button type="submit" className="ml-auto">
            Apply filters
          </Button>
          <Button
            type="button"
            variant="outline"
            className="text-zinc-300"
            onClick={() =>
              onChange({
                search: "",
                startDate: "",
                endDate: "",
                sort: "price_asc",
                minPrice: "",
                maxPrice: "",
                onlyAvailable: false,
              })
            }
          >
            Reset
          </Button>
        </div>
      </form>
    </div>
  );
}

export function filtersToParams(state: BrowseFilterState): import("@/lib/api").VehicleSearchParams {
  const p: import("@/lib/api").VehicleSearchParams = {
    status: "approved",
    sort: state.sort || "price_asc",
  };
  if (state.search.trim()) p.search = state.search.trim();
  if (state.minPrice) p.minPrice = state.minPrice;
  if (state.maxPrice) p.maxPrice = state.maxPrice;
  if (state.onlyAvailable && state.startDate && state.endDate) {
    p.startDate = state.startDate;
    p.endDate = state.endDate;
  }
  return p;
}

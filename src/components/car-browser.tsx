"use client";

import { useState } from "react";
import { AlertCircle, SearchX } from "lucide-react";
import { useCars } from "@/lib/queries";
import type { CarQuery } from "@/types/car";
import { CarCard } from "./car-card";
import { CarGridSkeleton } from "./skeletons";
import { Filters } from "./filters";
import { Pagination } from "./pagination";

const PAGE_SIZE = 9;

/**
 * Orchestrates the listing experience: holds the active query, drives the
 * data hook, and renders filters + grid + pagination with loading / error /
 * empty states.
 */
export function CarBrowser() {
  const [query, setQuery] = useState<CarQuery>({
    page: 1,
    pageSize: PAGE_SIZE,
  });

  const { data, isLoading, isError, error, isFetching, refetch } =
    useCars(query);

  const applyFilters = (partial: Partial<CarQuery>) =>
    setQuery((prev) => ({ ...prev, ...partial }));

  const goToPage = (page: number) => {
    setQuery((prev) => ({ ...prev, page }));
    if (typeof window !== "undefined")
      window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="space-y-6">
      <Filters onApply={applyFilters} />

      {/* Result count + background-refetch indicator */}
      <div className="flex items-center justify-between text-sm text-slate-500">
        <span>
          {data ? (
            <>
              <strong className="text-foreground">{data.total}</strong> car
              {data.total === 1 ? "" : "s"} found
            </>
          ) : (
            "Loading…"
          )}
        </span>
        {isFetching && !isLoading && (
          <span className="text-indigo-500">Updating…</span>
        )}
      </div>

      {isLoading && <CarGridSkeleton count={PAGE_SIZE} />}

      {isError && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-10 text-center dark:border-rose-900/50 dark:bg-rose-950/30">
          <AlertCircle className="h-10 w-10 text-rose-500" />
          <p className="font-medium">{error.message}</p>
          <button
            onClick={() => refetch()}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            Retry
          </button>
        </div>
      )}

      {data && !isError && data.data.length === 0 && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <SearchX className="h-10 w-10 text-slate-400" />
          <p className="font-medium">No cars match your filters</p>
          <p className="text-sm text-slate-500">
            Try widening your price range or clearing some filters.
          </p>
        </div>
      )}

      {data && data.data.length > 0 && (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.data.map((car) => (
              <CarCard key={car.id} car={car} />
            ))}
          </div>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onChange={goToPage}
          />
        </>
      )}
    </div>
  );
}

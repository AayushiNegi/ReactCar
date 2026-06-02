"use client";

import Link from "next/link";
import { useQueries } from "@tanstack/react-query";
import { HeartCrack } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import { carKeys } from "@/lib/queries";
import { useFavorites } from "@/store/favorites";
import { useHydrated } from "@/hooks/use-hydrated";
import type { Car } from "@/types/car";
import { CarCard } from "@/components/car-card";
import { CarGridSkeleton } from "@/components/skeletons";

export default function FavoritesPage() {
  const hydrated = useHydrated();
  const ids = useFavorites((s) => s.ids);
  const clear = useFavorites((s) => s.clear);

  // One query per favorited id; results share the same cache as the detail page.
  const results = useQueries({
    queries: ids.map((id) => ({
      queryKey: carKeys.detail(id),
      queryFn: async () => {
        const { data } = await apiClient.get<Car>(`/cars/${id}`);
        return data;
      },
    })),
  });

  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-8">
        <CarGridSkeleton count={3} />
      </div>
    );
  }

  const isLoading = results.some((r) => r.isLoading);
  const cars = results.map((r) => r.data).filter((c): c is Car => Boolean(c));

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold">
          Your favorites{" "}
          <span className="text-slate-400">({ids.length})</span>
        </h1>
        {ids.length > 0 && (
          <button
            onClick={clear}
            className="text-sm font-medium text-rose-500 hover:underline"
          >
            Clear all
          </button>
        )}
      </div>

      {ids.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-slate-800 dark:bg-slate-900">
          <HeartCrack className="h-10 w-10 text-slate-400" />
          <p className="font-medium">No favorites yet</p>
          <p className="text-sm text-slate-500">
            Tap the heart on any car to save it here.
          </p>
          <Link
            href="/"
            className="mt-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Browse cars
          </Link>
        </div>
      ) : isLoading && cars.length === 0 ? (
        <CarGridSkeleton count={ids.length} />
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {cars.map((car) => (
            <CarCard key={car.id} car={car} />
          ))}
        </div>
      )}
    </div>
  );
}

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { apiClient } from "./api-client";
import type { Car, CarListResponse, CarQuery } from "@/types/car";

/** Centralised, type-safe query keys — avoids cache-key typos across the app. */
export const carKeys = {
  all: ["cars"] as const,
  list: (q: CarQuery) => [...carKeys.all, "list", q] as const,
  detail: (id: string) => [...carKeys.all, "detail", id] as const,
  makes: () => ["makes"] as const,
};

function toParams(q: CarQuery): Record<string, string> {
  const params: Record<string, string> = {};
  Object.entries(q).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      params[key] = String(value);
    }
  });
  return params;
}

/** Paginated, filterable listing. keepPreviousData = no flicker between pages. */
export function useCars(query: CarQuery) {
  return useQuery({
    queryKey: carKeys.list(query),
    queryFn: async () => {
      const { data } = await apiClient.get<CarListResponse>("/cars", {
        params: toParams(query),
      });
      return data;
    },
    placeholderData: keepPreviousData,
  });
}

export function useCar(id: string) {
  return useQuery({
    queryKey: carKeys.detail(id),
    queryFn: async () => {
      const { data } = await apiClient.get<Car>(`/cars/${id}`);
      return data;
    },
    enabled: Boolean(id),
  });
}

export function useMakes() {
  return useQuery({
    queryKey: carKeys.makes(),
    queryFn: async () => {
      const { data } = await apiClient.get<string[]>("/makes");
      return data;
    },
    staleTime: Infinity, // makes list rarely changes
  });
}

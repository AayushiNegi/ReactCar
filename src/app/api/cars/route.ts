import { NextRequest, NextResponse } from "next/server";
import { queryCars } from "@/lib/filter-cars";
import type { BodyType, CarQuery, FuelType } from "@/types/car";

/**
 * GET /api/cars
 * Supports: search, make, fuelType, bodyType, minPrice, maxPrice, sort, page, pageSize
 */
export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;

  const num = (key: string): number | undefined => {
    const v = sp.get(key);
    if (v === null || v === "") return undefined;
    const n = Number(v);
    return Number.isFinite(n) ? n : undefined;
  };

  const query: CarQuery = {
    search: sp.get("search") ?? undefined,
    make: sp.get("make") ?? undefined,
    fuelType: (sp.get("fuelType") as FuelType | null) ?? undefined,
    bodyType: (sp.get("bodyType") as BodyType | null) ?? undefined,
    minPrice: num("minPrice"),
    maxPrice: num("maxPrice"),
    sort: (sp.get("sort") as CarQuery["sort"]) ?? undefined,
    page: num("page"),
    pageSize: num("pageSize"),
  };

  // Simulate a little network latency so loading/skeleton states are visible.
  await new Promise((r) => setTimeout(r, 350));

  return NextResponse.json(queryCars(query));
}

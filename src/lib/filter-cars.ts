import type { Car, CarListResponse, CarQuery } from "@/types/car";
import { CARS } from "./mock-data";

/** Pure filtering/sorting/pagination used by the listing Route Handler. */
export function queryCars(q: CarQuery): CarListResponse {
  const {
    search = "",
    make = "",
    fuelType = "",
    bodyType = "",
    minPrice,
    maxPrice,
    sort,
    page = 1,
    pageSize = 9,
  } = q;

  const term = search.trim().toLowerCase();

  let result = CARS.filter((car) => {
    if (term) {
      const haystack = `${car.make} ${car.model}`.toLowerCase();
      if (!haystack.includes(term)) return false;
    }
    if (make && car.make !== make) return false;
    if (fuelType && car.fuelType !== fuelType) return false;
    if (bodyType && car.bodyType !== bodyType) return false;
    if (typeof minPrice === "number" && car.price < minPrice) return false;
    if (typeof maxPrice === "number" && car.price > maxPrice) return false;
    return true;
  });

  result = sortCars(result, sort);

  const total = result.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const start = (safePage - 1) * pageSize;
  const data = result.slice(start, start + pageSize);

  return { data, page: safePage, pageSize, total, totalPages };
}

function sortCars(cars: Car[], sort: CarQuery["sort"]): Car[] {
  const copy = [...cars];
  switch (sort) {
    case "price-asc":
      return copy.sort((a, b) => a.price - b.price);
    case "price-desc":
      return copy.sort((a, b) => b.price - a.price);
    case "year-desc":
      return copy.sort((a, b) => b.year - a.year);
    case "mileage-asc":
      return copy.sort((a, b) => a.mileage - b.mileage);
    default:
      // Featured first, then newest.
      return copy.sort(
        (a, b) => Number(b.featured) - Number(a.featured) || b.year - a.year,
      );
  }
}

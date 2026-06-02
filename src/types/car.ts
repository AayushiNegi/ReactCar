export type FuelType = "Petrol" | "Diesel" | "Electric" | "Hybrid";
export type Transmission = "Automatic" | "Manual";
export type BodyType = "SUV" | "Sedan" | "Hatchback" | "Coupe" | "Truck";

export interface Car {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  fuelType: FuelType;
  transmission: Transmission;
  bodyType: BodyType;
  color: string;
  seats: number;
  horsepower: number;
  image: string;
  description: string;
  featured: boolean;
}

/** Shape returned by the paginated listing endpoint. */
export interface CarListResponse {
  data: Car[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
}

/** Query params accepted by the listing endpoint. */
export interface CarQuery {
  search?: string;
  make?: string;
  fuelType?: FuelType | "";
  bodyType?: BodyType | "";
  minPrice?: number;
  maxPrice?: number;
  sort?: "price-asc" | "price-desc" | "year-desc" | "mileage-asc";
  page?: number;
  pageSize?: number;
}

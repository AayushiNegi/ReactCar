import type { BodyType, Car, FuelType, Transmission } from "@/types/car";

/**
 * Deterministic mock catalogue. In a real app this would live behind a
 * database; here it backs the Route Handlers under /api/cars so the same
 * project both *serves* and *consumes* a REST API.
 *
 * Images use picsum.photos seeded by id so they load reliably and stay stable
 * across reloads (swap for real CDN URLs in production).
 */

interface Seed {
  make: string;
  model: string;
  body: BodyType;
  fuel: FuelType;
  basePrice: number;
  hp: number;
  seats: number;
}

const SEEDS: Seed[] = [
  { make: "Tesla", model: "Model 3", body: "Sedan", fuel: "Electric", basePrice: 41990, hp: 283, seats: 5 },
  { make: "Tesla", model: "Model Y", body: "SUV", fuel: "Electric", basePrice: 47990, hp: 384, seats: 5 },
  { make: "Toyota", model: "Corolla", body: "Sedan", fuel: "Petrol", basePrice: 22995, hp: 169, seats: 5 },
  { make: "Toyota", model: "RAV4", body: "SUV", fuel: "Hybrid", basePrice: 30900, hp: 219, seats: 5 },
  { make: "Honda", model: "Civic", body: "Sedan", fuel: "Petrol", basePrice: 24650, hp: 158, seats: 5 },
  { make: "Honda", model: "CR-V", body: "SUV", fuel: "Hybrid", basePrice: 33900, hp: 204, seats: 5 },
  { make: "BMW", model: "3 Series", body: "Sedan", fuel: "Petrol", basePrice: 44500, hp: 255, seats: 5 },
  { make: "BMW", model: "X5", body: "SUV", fuel: "Diesel", basePrice: 65200, hp: 335, seats: 7 },
  { make: "Mercedes", model: "C-Class", body: "Sedan", fuel: "Petrol", basePrice: 47900, hp: 255, seats: 5 },
  { make: "Mercedes", model: "GLE", body: "SUV", fuel: "Diesel", basePrice: 61050, hp: 362, seats: 5 },
  { make: "Audi", model: "A4", body: "Sedan", fuel: "Petrol", basePrice: 41200, hp: 201, seats: 5 },
  { make: "Audi", model: "Q7", body: "SUV", fuel: "Diesel", basePrice: 60500, hp: 335, seats: 7 },
  { make: "Ford", model: "Mustang", body: "Coupe", fuel: "Petrol", basePrice: 31200, hp: 310, seats: 4 },
  { make: "Ford", model: "F-150", body: "Truck", fuel: "Petrol", basePrice: 38500, hp: 400, seats: 6 },
  { make: "Volkswagen", model: "Golf", body: "Hatchback", fuel: "Petrol", basePrice: 24000, hp: 158, seats: 5 },
  { make: "Volkswagen", model: "ID.4", body: "SUV", fuel: "Electric", basePrice: 38995, hp: 282, seats: 5 },
  { make: "Hyundai", model: "Ioniq 5", body: "SUV", fuel: "Electric", basePrice: 41800, hp: 320, seats: 5 },
  { make: "Hyundai", model: "Elantra", body: "Sedan", fuel: "Petrol", basePrice: 21875, hp: 147, seats: 5 },
  { make: "Kia", model: "Sportage", body: "SUV", fuel: "Hybrid", basePrice: 28090, hp: 227, seats: 5 },
  { make: "Kia", model: "Stinger", body: "Coupe", fuel: "Petrol", basePrice: 37000, hp: 300, seats: 5 },
  { make: "Mazda", model: "CX-5", body: "SUV", fuel: "Petrol", basePrice: 29300, hp: 187, seats: 5 },
  { make: "Mazda", model: "Mazda3", body: "Hatchback", fuel: "Petrol", basePrice: 24170, hp: 191, seats: 5 },
  { make: "Chevrolet", model: "Silverado", body: "Truck", fuel: "Diesel", basePrice: 40500, hp: 305, seats: 6 },
  { make: "Porsche", model: "Taycan", body: "Sedan", fuel: "Electric", basePrice: 90900, hp: 402, seats: 4 },
];

const COLORS = ["White", "Black", "Silver", "Blue", "Red", "Grey"];
const TRANSMISSIONS: Transmission[] = ["Automatic", "Manual"];

/** Small deterministic PRNG so prices/years are varied but stable per id. */
function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0) / 4294967295;
}

export const CARS: Car[] = SEEDS.map((s, i) => {
  const id = `${s.make}-${s.model}`.toLowerCase().replace(/\s+/g, "-");
  const r = hash(id);
  const year = 2021 + Math.floor(r * 5); // 2021–2025
  const mileage = Math.floor(r * 60000);
  const priceJitter = Math.round((r - 0.5) * 4000);

  return {
    id,
    make: s.make,
    model: s.model,
    year,
    price: s.basePrice + priceJitter,
    mileage,
    fuelType: s.fuel,
    transmission: s.fuel === "Electric" ? "Automatic" : TRANSMISSIONS[i % 2],
    bodyType: s.body,
    color: COLORS[Math.floor(r * COLORS.length)],
    seats: s.seats,
    horsepower: s.hp,
    image: `/api/car-image/${id}`,
    description: `The ${year} ${s.make} ${s.model} is a ${s.fuel.toLowerCase()} ${s.body.toLowerCase()} delivering ${s.hp} hp with seating for ${s.seats}. A well-rounded choice balancing performance, comfort and efficiency.`,
    featured: r > 0.72,
  };
});

export const MAKES = [...new Set(CARS.map((c) => c.make))].sort();

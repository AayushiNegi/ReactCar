import Image from "next/image";
import Link from "next/link";
import { Fuel, Gauge, Settings2, Users } from "lucide-react";
import type { Car } from "@/types/car";
import { formatMiles, formatPrice } from "@/lib/format";
import { FavoriteButton } from "./favorite-button";

export function CarCard({ car }: { car: Car }) {
  return (
    <Link
      href={`/cars/${car.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200/70 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="relative aspect-[16/10] overflow-hidden">
        <Image
          src={car.image}
          alt={`${car.make} ${car.model}`}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition duration-300 group-hover:scale-105"
        />
        {car.featured && (
          <span className="absolute left-3 top-3 rounded-full bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white">
            Featured
          </span>
        )}
        <FavoriteButton id={car.id} className="absolute right-3 top-3" />
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="font-semibold leading-tight">
              {car.make} {car.model}
            </h3>
            <p className="text-sm text-slate-500">{car.year}</p>
          </div>
          <p className="whitespace-nowrap text-lg font-bold text-indigo-600">
            {formatPrice(car.price)}
          </p>
        </div>

        <ul className="mt-auto grid grid-cols-2 gap-2 text-sm text-slate-600 dark:text-slate-400">
          <li className="flex items-center gap-1.5">
            <Gauge className="h-4 w-4" /> {formatMiles(car.mileage)}
          </li>
          <li className="flex items-center gap-1.5">
            <Fuel className="h-4 w-4" /> {car.fuelType}
          </li>
          <li className="flex items-center gap-1.5">
            <Settings2 className="h-4 w-4" /> {car.transmission}
          </li>
          <li className="flex items-center gap-1.5">
            <Users className="h-4 w-4" /> {car.seats} seats
          </li>
        </ul>
      </div>
    </Link>
  );
}

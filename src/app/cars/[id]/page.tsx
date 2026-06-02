"use client";

import { use } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Calendar,
  Fuel,
  Gauge,
  Palette,
  Settings2,
  Users,
  Zap,
} from "lucide-react";
import { useCar } from "@/lib/queries";
import { formatMiles, formatPrice } from "@/lib/format";
import { FavoriteButton } from "@/components/favorite-button";

export default function CarDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  const { data: car, isLoading, isError, error } = useCar(id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-indigo-600"
      >
        <ArrowLeft className="h-4 w-4" /> Back to listings
      </Link>

      {isLoading && <DetailSkeleton />}

      {isError && (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-10 text-center dark:border-rose-900/50 dark:bg-rose-950/30">
          <AlertCircle className="h-10 w-10 text-rose-500" />
          <p className="font-medium">{error.message}</p>
          <Link href="/" className="text-sm font-semibold text-indigo-600">
            Browse all cars
          </Link>
        </div>
      )}

      {car && (
        <div className="grid gap-8 lg:grid-cols-2">
          <div className="relative aspect-[16/10] overflow-hidden rounded-2xl">
            <Image
              src={car.image}
              alt={`${car.make} ${car.model}`}
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
              priority
            />
            <FavoriteButton id={car.id} className="absolute right-4 top-4" />
          </div>

          <div>
            {car.featured && (
              <span className="mb-2 inline-block rounded-full bg-indigo-600 px-2.5 py-1 text-xs font-semibold text-white">
                Featured
              </span>
            )}
            <h1 className="text-3xl font-bold">
              {car.make} {car.model}
            </h1>
            <p className="mt-1 text-slate-500">{car.year}</p>
            <p className="mt-4 text-3xl font-bold text-indigo-600">
              {formatPrice(car.price)}
            </p>

            <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-300">
              {car.description}
            </p>

            <dl className="mt-6 grid grid-cols-2 gap-4">
              <Spec icon={Calendar} label="Year" value={car.year} />
              <Spec icon={Gauge} label="Mileage" value={formatMiles(car.mileage)} />
              <Spec icon={Fuel} label="Fuel" value={car.fuelType} />
              <Spec icon={Settings2} label="Transmission" value={car.transmission} />
              <Spec icon={Zap} label="Horsepower" value={`${car.horsepower} hp`} />
              <Spec icon={Users} label="Seats" value={car.seats} />
              <Spec icon={Palette} label="Color" value={car.color} />
              <Spec icon={Settings2} label="Body" value={car.bodyType} />
            </dl>

            <button className="mt-8 w-full rounded-xl bg-indigo-600 py-3 font-semibold text-white transition hover:bg-indigo-700">
              Contact dealer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function Spec({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string | number;
}) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-slate-200/70 bg-white p-3 dark:border-slate-800 dark:bg-slate-900">
      <Icon className="h-5 w-5 text-indigo-600" />
      <div>
        <dt className="text-xs text-slate-500">{label}</dt>
        <dd className="font-medium">{value}</dd>
      </div>
    </div>
  );
}

function DetailSkeleton() {
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <div className="skeleton aspect-[16/10] rounded-2xl" />
      <div className="space-y-4">
        <div className="skeleton h-8 w-2/3 rounded" />
        <div className="skeleton h-6 w-1/4 rounded" />
        <div className="skeleton h-20 w-full rounded" />
        <div className="grid grid-cols-2 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton h-16 rounded-xl" />
          ))}
        </div>
      </div>
    </div>
  );
}

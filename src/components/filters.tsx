"use client";

import { forwardRef } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Search, SlidersHorizontal, X } from "lucide-react";
import { useMakes } from "@/lib/queries";
import type { CarQuery } from "@/types/car";

const FUEL_TYPES = ["Petrol", "Diesel", "Electric", "Hybrid"] as const;
const BODY_TYPES = ["SUV", "Sedan", "Hatchback", "Coupe", "Truck"] as const;

/** Zod schema — coerces the numeric price inputs and validates the range. */
const filterSchema = z
  .object({
    search: z.string().trim().max(50, "Keep it under 50 characters"),
    make: z.string(),
    fuelType: z.string(),
    bodyType: z.string(),
    minPrice: z.coerce
      .number({ message: "Enter a number" })
      .min(0, "Must be ≥ 0")
      .optional()
      .or(z.literal("").transform(() => undefined)),
    maxPrice: z.coerce
      .number({ message: "Enter a number" })
      .min(0, "Must be ≥ 0")
      .optional()
      .or(z.literal("").transform(() => undefined)),
    sort: z.string(),
  })
  .refine(
    (v) =>
      v.minPrice === undefined ||
      v.maxPrice === undefined ||
      v.minPrice <= v.maxPrice,
    { message: "Min price can't exceed max", path: ["minPrice"] },
  );

export type FilterFormValues = z.input<typeof filterSchema>;

const EMPTY: FilterFormValues = {
  search: "",
  make: "",
  fuelType: "",
  bodyType: "",
  minPrice: "",
  maxPrice: "",
  sort: "",
};

const field =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-700 dark:bg-slate-900";

export function Filters({
  onApply,
}: {
  onApply: (query: Partial<CarQuery>) => void;
}) {
  const { data: makes } = useMakes();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FilterFormValues>({
    resolver: zodResolver(filterSchema),
    defaultValues: EMPTY,
  });

  const submit = handleSubmit((values) => {
    const parsed = filterSchema.parse(values); // numbers coerced here
    onApply({
      search: parsed.search || undefined,
      make: parsed.make || undefined,
      fuelType: (parsed.fuelType as CarQuery["fuelType"]) || undefined,
      bodyType: (parsed.bodyType as CarQuery["bodyType"]) || undefined,
      minPrice: parsed.minPrice,
      maxPrice: parsed.maxPrice,
      sort: (parsed.sort as CarQuery["sort"]) || undefined,
      page: 1,
    });
  });

  const clear = () => {
    reset(EMPTY);
    onApply({
      search: undefined,
      make: undefined,
      fuelType: undefined,
      bodyType: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      sort: undefined,
      page: 1,
    });
  };

  return (
    <form
      onSubmit={submit}
      className="rounded-2xl border border-slate-200/70 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-600 dark:text-slate-300">
        <SlidersHorizontal className="h-4 w-4" />
        Filters
      </div>

      {/* Search */}
      <label className="relative mb-3 block">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          {...register("search")}
          placeholder="Search make or model…"
          className={`${field} pl-9`}
        />
      </label>
      {errors.search && (
        <p className="mb-2 text-xs text-rose-500">{errors.search.message}</p>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <Select label="Make" {...register("make")}>
          <option value="">Any make</option>
          {makes?.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </Select>

        <Select label="Fuel" {...register("fuelType")}>
          <option value="">Any fuel</option>
          {FUEL_TYPES.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </Select>

        <Select label="Body" {...register("bodyType")}>
          <option value="">Any body</option>
          {BODY_TYPES.map((b) => (
            <option key={b} value={b}>
              {b}
            </option>
          ))}
        </Select>

        <div>
          <span className="mb-1 block text-xs font-medium text-slate-500">
            Min price
          </span>
          <input
            {...register("minPrice")}
            type="number"
            min={0}
            placeholder="0"
            className={field}
          />
          {errors.minPrice && (
            <p className="mt-1 text-xs text-rose-500">
              {errors.minPrice.message}
            </p>
          )}
        </div>

        <div>
          <span className="mb-1 block text-xs font-medium text-slate-500">
            Max price
          </span>
          <input
            {...register("maxPrice")}
            type="number"
            min={0}
            placeholder="Any"
            className={field}
          />
          {errors.maxPrice && (
            <p className="mt-1 text-xs text-rose-500">
              {errors.maxPrice.message}
            </p>
          )}
        </div>

        <Select label="Sort by" {...register("sort")}>
          <option value="">Recommended</option>
          <option value="price-asc">Price: Low → High</option>
          <option value="price-desc">Price: High → Low</option>
          <option value="year-desc">Newest first</option>
          <option value="mileage-asc">Lowest mileage</option>
        </Select>
      </div>

      <div className="mt-4 flex gap-2">
        <button
          type="submit"
          className="flex-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-indigo-700"
        >
          Apply filters
        </button>
        <button
          type="button"
          onClick={clear}
          className="flex items-center gap-1 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" /> Clear
        </button>
      </div>
    </form>
  );
}

const Select = forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement> & { label: string }
>(function Select({ label, children, ...props }, ref) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-500">
        {label}
      </span>
      <select {...props} ref={ref} className={field}>
        {children}
      </select>
    </label>
  );
});

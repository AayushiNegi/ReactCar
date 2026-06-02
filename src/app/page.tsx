import { CarBrowser } from "@/components/car-browser";

export default function HomePage() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <section className="mb-8 rounded-3xl bg-gradient-to-br from-indigo-600 to-violet-700 p-8 text-white sm:p-12">
        <h1 className="max-w-2xl text-3xl font-bold sm:text-4xl">
          Find the car that fits your life.
        </h1>
        <p className="mt-3 max-w-xl text-indigo-100">
          Browse our catalogue, filter by price, fuel and body type, and save
          your favorites. Powered by a live REST API with TanStack Query.
        </p>
      </section>

      <CarBrowser />
    </div>
  );
}

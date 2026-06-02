import { NextResponse } from "next/server";
import { CARS } from "@/lib/mock-data";

/** GET /api/cars/:id — single car or 404. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  await new Promise((r) => setTimeout(r, 300));

  const car = CARS.find((c) => c.id === id);
  if (!car) {
    return NextResponse.json({ message: "Car not found" }, { status: 404 });
  }
  return NextResponse.json(car);
}

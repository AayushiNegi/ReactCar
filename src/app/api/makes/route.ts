import { NextResponse } from "next/server";
import { MAKES } from "@/lib/mock-data";

/** GET /api/makes — distinct manufacturer list, used to populate the filter. */
export async function GET() {
  return NextResponse.json(MAKES);
}

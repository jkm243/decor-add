import { NextResponse } from "next/server";
import { getPublicFeedItems } from "@/app/lib/public-data";

export const dynamic = "force-dynamic";

export async function GET() {
  const items = await getPublicFeedItems();
  return NextResponse.json(items, {
    headers: {
      "Cache-Control": "public, s-maxage=30, stale-while-revalidate=300",
    },
  });
}

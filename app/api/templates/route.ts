import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { getGallery } from "@/app/lib/public-data";
import { getPublicFeedItems } from "@/app/lib/public-data";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope") === "home" ? "home" : "all";

  if (scope === "home") {
    const { home } = await getGallery();
    return NextResponse.json(home, {
      headers: {
        "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }

  const items = await getPublicFeedItems();
  return NextResponse.json(items, {
    headers: {
      "Cache-Control": "public, s-maxage=30, stale-while-revalidate=300",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
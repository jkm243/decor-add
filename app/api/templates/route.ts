import { NextResponse } from "next/server";
import { NextRequest } from "next/server";
import { getGallery } from "@/app/lib/public-data";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const scope = searchParams.get("scope") === "home" ? "home" : "all";

  const gallery = await getGallery();
  return NextResponse.json(scope === "home" ? gallery.home : gallery.all, {
    headers: {
      "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
import { NextResponse } from "next/server";
import { getGallery } from "@/app/lib/public-data";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const scope = new URL(request.url).searchParams.get("scope") === "home" ? "home" : "all";
  const { all, home } = await getGallery();
  return NextResponse.json(scope === "home" ? home : all, {
    headers: {
      "Cache-Control": "public, s-maxage=120, stale-while-revalidate=600",
    },
  });
}

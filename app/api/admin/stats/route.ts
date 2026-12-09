import { NextResponse } from "next/server";
import { getAdminStats } from "@/app/lib/admin-data";
import { hasAdminSession } from "@/app/lib/admin-auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "Accès interdit." }, { status: 401 });
  }

  return NextResponse.json(await getAdminStats());
}

import { NextResponse } from "next/server";
import { hasAdminSession } from "@/app/lib/admin-auth";
import { prisma } from "@/app/lib/prisma";

export const dynamic = "force-dynamic";

function csvCell(value: string | null) {
  const raw = value ?? "";
  const spreadsheetSafe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${spreadsheetSafe.replace(/"/g, '""')}"`;
}

export async function GET() {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "Accès interdit." }, { status: 401 });
  }

  const leads = await prisma.user.findMany({
    where: { OR: [{ email: { not: null } }, { phone: { not: null } }] },
    select: { email: true, phone: true, consentDate: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  const rows = [
    ["email", "telephone", "consentement", "inscription"],
    ...leads.map((lead) => [
      lead.email ?? "",
      lead.phone ?? "",
      lead.consentDate?.toISOString() ?? "",
      lead.createdAt.toISOString(),
    ]),
  ];
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");

  return new NextResponse(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="decoradd-leads.csv"',
      "Cache-Control": "no-store",
    },
  });
}

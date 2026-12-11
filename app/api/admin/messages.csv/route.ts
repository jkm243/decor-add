import { NextResponse } from "next/server";
import { hasAdminSession } from "@/app/lib/admin-auth";
import { prisma } from "@/app/lib/prisma";

export const dynamic = "force-dynamic";

function csvCell(value: string | null) {
  const raw = value ?? "";
  const spreadsheetSafe = /^[=+\-@]/.test(raw) ? `'${raw}` : raw;
  return `"${spreadsheetSafe.replace(/"/g, '""')}"`;
}

const STATUS_LABELS: Record<string, string> = {
  NEW: "nouveau",
  IN_PROGRESS: "en cours",
  RESOLVED: "résolu",
};

export async function GET() {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "Accès interdit." }, { status: 401 });
  }

  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });

  const rows = [
    ["date", "nom", "email", "telephone", "sujet", "message", "statut"],
    ...messages.map((item) => [
      item.createdAt.toISOString(),
      item.name,
      item.email ?? "",
      item.phone ?? "",
      item.subject,
      item.message.replace(/\r?\n/g, " "),
      STATUS_LABELS[item.status] ?? item.status,
    ]),
  ];
  const csv = rows.map((row) => row.map(csvCell).join(",")).join("\r\n");

  return new NextResponse(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="decoradd-messages.csv"',
      "Cache-Control": "no-store",
    },
  });
}

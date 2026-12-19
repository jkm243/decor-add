import { NextResponse } from "next/server";
import { getCurrentUserId } from "@/app/lib/user-session";

export const dynamic = "force-dynamic";

/**
 * Vérification légère : le cookie de session est signé (HMAC) et n'est créé
 * qu'après consentement ou accès validé. On évite ainsi une requête base de
 * données à chaque ouverture de l'éditeur.
 */
export async function GET() {
  const userId = await getCurrentUserId();
  return NextResponse.json(
    { authenticated: Boolean(userId) },
    { headers: { "Cache-Control": "no-store" } },
  );
}

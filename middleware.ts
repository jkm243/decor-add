import { NextResponse, type NextRequest } from "next/server";

/**
 * Garde-fou : aucune route API n'accepte de gros corps JSON (les médias vont
 * directement de l'éditeur vers Cloudinary). On rejette donc toute requête
 * API annonçant plus de 1 Mo avant même de lire son corps.
 */
export function middleware(request: NextRequest) {
  const contentLength = request.headers.get("content-length");
  if (contentLength) {
    const bytes = Number(contentLength);
    if (Number.isFinite(bytes) && bytes > 1_000_000) {
      return NextResponse.json(
        { error: "Requête trop volumineuse." },
        { status: 413 },
      );
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
};

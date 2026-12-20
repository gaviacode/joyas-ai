import { NextResponse, type NextRequest } from "next/server";
import { LANGUAGE_HEADER_NAME, localeFromPath } from "@/lib/language-preference";
import { checkLegalPageRateLimit } from "@/lib/legal-page-rate-limit";

const LEGAL_PAGE_PATHS = new Set([
  "/aviso-legal",
  "/politica-privacidad",
  "/pt-br/aviso-legal",
  "/pt-br/politica-de-privacidade",
  "/en/legal-notice",
  "/en/privacy-policy",
]);

export async function proxy(request: NextRequest) {
  if (LEGAL_PAGE_PATHS.has(request.nextUrl.pathname)) {
    const rateLimit = await checkLegalPageRateLimit(getClientIp(request));
    if (!rateLimit.allowed) {
      return new NextResponse("Too many requests. Please try again later.", {
        status: 429,
        headers: { "Retry-After": String(rateLimit.retryAfterSeconds) },
      });
    }
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set(LANGUAGE_HEADER_NAME, localeFromPath(request.nextUrl.pathname));
  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

function getClientIp(request: NextRequest) {
  const railwayIp = request.headers.get("x-real-ip")?.trim();
  if (railwayIp) {
    return railwayIp;
  }

  const cloudflareIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cloudflareIp) {
    return cloudflareIp;
  }

  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|.*\\..*).*)"],
};

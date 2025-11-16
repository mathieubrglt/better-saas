import { NextRequest, NextResponse } from "next/server";

function getOrgSlugFromHost(host: string | null): string | null {
  if (!host) return null;
  const withoutPort = host.split(":")[0];
  const segments = withoutPort.split(".");
  if (segments.length <= 1) return null;
  const [subdomain] = segments;
  if (subdomain === "app") return null;
  return subdomain || null;
}

export function middleware(request: NextRequest) {
  const host = request.headers.get("host");
  const orgSlug = getOrgSlugFromHost(host);

  const requestHeaders = new Headers(request.headers);
  if (orgSlug) requestHeaders.set("x-org-slug", orgSlug);
  else requestHeaders.delete("x-org-slug");

  return NextResponse.next({ request: { headers: requestHeaders } });
}


export const config = {
  matcher: "/:path*",
};




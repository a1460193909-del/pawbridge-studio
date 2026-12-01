import { NextResponse, type NextRequest } from "next/server";
import { resolveBrandForHost } from "@/lib/domain-routing";

export function middleware(request: NextRequest) {
  const host =
    request.headers.get("x-forwarded-host") || request.headers.get("host");
  const brand = resolveBrandForHost(host);

  if (brand) {
    const url = request.nextUrl.clone();
    url.pathname = `/${brand}`;
    return NextResponse.rewrite(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/"],
};

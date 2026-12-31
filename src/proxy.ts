import { NextResponse, type NextRequest } from "next/server";

const NOT_FOUND_PATH = "/_not-found";

function isReadable(path: string) {
  try {
    decodeURIComponent(path);

    return true;
  } catch {
    return false;
  }
}

/** Next.js crashes on broken links such as /%E0%A4%A, so they go to the 404 page first. */
export function proxy(request: NextRequest) {
  if (isReadable(request.nextUrl.pathname)) {
    return NextResponse.next();
  }

  return NextResponse.rewrite(new URL(NOT_FOUND_PATH, request.url));
}

export const config = { matcher: "/((?!_next/).*)" };

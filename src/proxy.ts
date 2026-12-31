import { NextResponse } from "next/server";
import { auth } from "@/auth";

// runs before these pages and APIs: no login, no access
export const proxy = auth((request) => {
  if (request.auth) return;
  if (request.nextUrl.pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Please log in." }, { status: 401 });
  }
  return NextResponse.redirect(new URL("/login", request.url));
});

export const config = { matcher: ["/dashboard", "/api/ask", "/api/insight", "/api/schema", "/api/upload", "/api/feedback"] };

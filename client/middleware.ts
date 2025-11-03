import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function middleware(request: NextRequest) {
  const response = NextResponse.next();

  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (token) {
      response.headers.set("cookie", `token=${token}`);
    }
  } catch (_error) {
    // Cookies might not be available in all contexts
  }

  return response;
}

export const config = {
  matcher: ["/students/:path*"],
};

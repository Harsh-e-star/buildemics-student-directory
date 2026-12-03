import { NextResponse, type NextRequest } from "next/server";
import { auth, authReady, origin } from "../../../lib/db";

export async function GET(request: NextRequest) {
  const token_hash = request.nextUrl.searchParams.get("token_hash");
  if (token_hash && authReady()) {
    const client = await auth();
    const { error } = await client.auth.verifyOtp({ token_hash, type: "email" });
    if (!error) return NextResponse.redirect(new URL("/dashboard", origin()));
  }
  return NextResponse.redirect(new URL("/login?confirmation=invalid", origin()));
}

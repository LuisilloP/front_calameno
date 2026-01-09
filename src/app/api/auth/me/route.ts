import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  AUTH_COOKIE_NAME,
  buildBackendUrl,
  resolveErrorMessage,
} from "@/lib/auth";

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json({ message: "No autenticado." }, { status: 401 });
  }

  const response = await fetch(buildBackendUrl("/auth/me"), {
    headers: {
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return NextResponse.json(
      { message: resolveErrorMessage(data, response.statusText) },
      { status: response.status }
    );
  }

  return NextResponse.json(data);
}

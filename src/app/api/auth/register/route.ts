import { NextResponse } from "next/server";
import { buildBackendUrl, resolveErrorMessage } from "@/lib/auth";

export async function POST(request: Request) {
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json(
      { message: "Payload invalido." },
      { status: 400 }
    );
  }

  const response = await fetch(buildBackendUrl("/auth/register"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return NextResponse.json(
      { message: resolveErrorMessage(data, response.statusText) },
      { status: response.status }
    );
  }

  return NextResponse.json(data, { status: response.status });
}

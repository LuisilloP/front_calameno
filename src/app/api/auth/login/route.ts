import { NextResponse } from "next/server";
import {
  AUTH_COOKIE_NAME,
  AUTH_COOKIE_OPTIONS,
  buildBackendUrl,
  resolveErrorMessage,
} from "@/lib/auth";

type LoginPayload = {
  username?: string;
  password?: string;
};

export async function POST(request: Request) {
  let payload: LoginPayload;
  try {
    payload = (await request.json()) as LoginPayload;
  } catch {
    return NextResponse.json(
      { message: "Payload invalido." },
      { status: 400 }
    );
  }

  const username = payload.username?.trim();
  const password = payload.password?.trim();

  if (!username || !password) {
    return NextResponse.json(
      { message: "Usuario y password son requeridos." },
      { status: 400 }
    );
  }

  const form = new URLSearchParams();
  form.set("username", username);
  form.set("password", password);

  const response = await fetch(buildBackendUrl("/auth/token"), {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: form.toString(),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    return NextResponse.json(
      { message: resolveErrorMessage(data, response.statusText) },
      { status: response.status }
    );
  }

  const token = (data as { access_token?: string }).access_token;
  if (!token) {
    return NextResponse.json(
      { message: "Respuesta invalida del servidor de autenticacion." },
      { status: 502 }
    );
  }

  const responsePayload = NextResponse.json({ ok: true });
  responsePayload.cookies.set(
    AUTH_COOKIE_NAME,
    token,
    AUTH_COOKIE_OPTIONS
  );
  return responsePayload;
}

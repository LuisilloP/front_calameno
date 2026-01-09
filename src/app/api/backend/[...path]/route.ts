import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import {
  AUTH_COOKIE_NAME,
  buildBackendUrl,
} from "@/lib/auth";

const HOP_BY_HOP_HEADERS = new Set([
  "connection",
  "keep-alive",
  "proxy-authenticate",
  "proxy-authorization",
  "te",
  "trailers",
  "transfer-encoding",
  "upgrade",
]);

const TRAILING_SLASH_PATHS = new Set([
  "categorias",
  "locaciones",
  "marcas",
  "movimientos",
  "personas",
  "productos",
  "proveedores",
  "uoms",
  "users",
  "stock",
]);

const buildHeaders = (request: Request, token: string) => {
  const headers = new Headers(request.headers);
  headers.delete("host");
  headers.delete("content-length");
  headers.delete("cookie");
  HOP_BY_HOP_HEADERS.forEach((header) => headers.delete(header));
  headers.set("authorization", `Bearer ${token}`);
  return headers;
};

const normalizePath = (segments: string[]) => {
  const cleaned = segments.filter(
    (segment) =>
      segment !== "." &&
      segment !== ".." &&
      segment.trim().length > 0
  );
  const trimmed =
    cleaned[0] === "api" && cleaned[1] === "v2"
      ? cleaned.slice(2)
      : cleaned;
  let safePath = trimmed.join("/");
  if (
    safePath &&
    !safePath.endsWith("/") &&
    TRAILING_SLASH_PATHS.has(safePath)
  ) {
    safePath = `${safePath}/`;
  }
  return safePath;
};

const forwardResponse = async (response: Response) => {
  const headers = new Headers();
  response.headers.forEach((value, key) => {
    if (!HOP_BY_HOP_HEADERS.has(key.toLowerCase())) {
      headers.set(key, value);
    }
  });

  return new NextResponse(response.body, {
    status: response.status,
    headers,
  });
};

const proxyRequest = async (
  request: Request,
  params: Promise<{ path: string[] }> | { path: string[] }
) => {
  const resolvedParams = await params;
  const path = Array.isArray(resolvedParams?.path)
    ? resolvedParams.path
    : [];
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json(
      { message: "No autenticado." },
      { status: 401 }
    );
  }

  const search = new URL(request.url).search;
  const safePath = normalizePath(path);
  const url = `${buildBackendUrl(`/${safePath}`)}${search}`;

  const method = request.method.toUpperCase();
  const body = request.body ?? undefined;
  const hasBody = body !== undefined;

  const init: RequestInit & { duplex?: "half" } = {
    method,
    headers: buildHeaders(request, token),
    body,
    cache: "no-store",
  };
  if (hasBody) {
    init.duplex = "half";
  }

  try {
    const response = await fetch(url, init);
    return forwardResponse(response);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Fallo al contactar backend.";
    return NextResponse.json(
      { message },
      { status: 502 }
    );
  }
};

export async function GET(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> | { path: string[] } }
) {
  return proxyRequest(request, params);
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> | { path: string[] } }
) {
  return proxyRequest(request, params);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> | { path: string[] } }
) {
  return proxyRequest(request, params);
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> | { path: string[] } }
) {
  return proxyRequest(request, params);
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ path: string[] }> | { path: string[] } }
) {
  return proxyRequest(request, params);
}

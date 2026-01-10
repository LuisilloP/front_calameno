import { runtimeEnv } from "@/config/env";

export const AUTH_COOKIE_NAME = "inventory_auth";

export const AUTH_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
};

export const buildBackendUrl = (path: string) => {
  const base = runtimeEnv.baseUrl;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
};

type ErrorPayload = {
  detail?: string | Array<{ msg?: string }>;
  message?: string;
  error_detail?: string;
  errorDetail?: string;
};

export const resolveErrorMessage = (
  payload: unknown,
  fallback: string
) => {
  if (!payload || typeof payload !== "object") return fallback;
  const data = payload as ErrorPayload;
  if (typeof data.message === "string" && data.message) return data.message;
  if (typeof data.detail === "string" && data.detail) return data.detail;
  if (Array.isArray(data.detail)) {
    const messages = data.detail
      .map((item) => item?.msg)
      .filter((msg): msg is string => typeof msg === "string" && msg.length > 0);
    if (messages.length > 0) {
      return messages.join(" | ");
    }
  }
  if (typeof data.error_detail === "string" && data.error_detail) {
    return data.error_detail;
  }
  if (typeof data.errorDetail === "string" && data.errorDetail) {
    return data.errorDetail;
  }
  return fallback;
};

import { runtimeEnv } from "@/config/env";

const resolveBaseUrl = () => {
  if (typeof window === "undefined") {
    return runtimeEnv.baseUrl;
  }
  return "/api/backend";
};

export const buildUrl = (path: string) => {
  const cleanBase = resolveBaseUrl();
  return `${cleanBase}${path.startsWith("/") ? path : `/${path}`}`;
};

const envOrFallback = (key: string, fallback: string) => {
  const raw = process.env[key];
  if (typeof raw !== "string") return fallback;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : fallback;
};

const envOrUndefined = (key: string) => {
  const raw = process.env[key];
  if (typeof raw !== "string") return undefined;
  const trimmed = raw.trim();
  return trimmed.length > 0 ? trimmed : undefined;
};

export const branding = {
  name: envOrFallback("NEXT_PUBLIC_BRAND_NAME", "Inventario SaaS"),
  description: envOrFallback(
    "NEXT_PUBLIC_BRAND_DESCRIPTION",
    "Panel de gestion de inventario"
  ),
  tagline: envOrFallback(
    "NEXT_PUBLIC_BRAND_TAGLINE",
    "Gestion en tiempo real"
  ),
  badge: envOrFallback("NEXT_PUBLIC_BRAND_BADGE", "SaaS"),
  badgeHref: envOrUndefined("NEXT_PUBLIC_BRAND_BADGE_HREF"),
  insightsLabel: envOrFallback(
    "NEXT_PUBLIC_BRAND_INSIGHTS_LABEL",
    "Insights de inventario"
  ),
  supportName: envOrFallback(
    "NEXT_PUBLIC_BRAND_SUPPORT_NAME",
    "Equipo de soporte"
  ),
  supportCaption: envOrFallback(
    "NEXT_PUBLIC_BRAND_SUPPORT_CAPTION",
    "Operaciones y producto"
  ),
  supportAvatarSrc: envOrUndefined("NEXT_PUBLIC_BRAND_AVATAR_SRC"),
  headerImageSrc: envOrUndefined("NEXT_PUBLIC_BRAND_HEADER_IMAGE"),
};

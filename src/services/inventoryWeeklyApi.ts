import { buildUrl } from "@/api/config";
import {
  InventoryCategory,
  StockStatus,
  WeeklyStockProduct,
} from "@/modules/inventory-weekly/types";
import { normalizeIsoToMonday } from "@/modules/inventory-weekly/utils/date";

const DEFAULT_HEADERS: HeadersInit = {
  Accept: "application/json",
};

const CATEGORIES_PATH =
  process.env.INVENTORY_WEEKLY_CATEGORIES_PATH ?? "/categorias/";
const WEEKLY_STOCK_PATH =
  process.env.INVENTORY_WEEKLY_STOCK_PATH ?? "/stock/weekly";

type SearchParamValue =
  | string
  | number
  | boolean
  | Array<string | number>
  | undefined
  | null;

type FetchParams = {
  searchParams?: Record<string, SearchParamValue>;
  signal?: AbortSignal;
  authToken?: string;
};

const resolveUrl = (path: string, params?: FetchParams["searchParams"]) => {
  const absolute = buildUrl(path);
  if (!params) return absolute;
  const url = new URL(absolute);
  Object.entries(params).forEach(([key, value]) => {
    if (value === undefined || value === null || value === "") return;
    if (Array.isArray(value)) {
      value.forEach((entry) => {
        if (entry === undefined || entry === null || entry === "") return;
        url.searchParams.append(key, String(entry));
      });
      return;
    }
    url.searchParams.set(key, String(value));
  });
  return url.toString();
};

const fetchJson = async <T>(
  path: string,
  options: FetchParams = {}
): Promise<T> => {
  const url = resolveUrl(path, options.searchParams);
  const headers: HeadersInit = {
    ...DEFAULT_HEADERS,
    ...(options.authToken
      ? { Authorization: `Bearer ${options.authToken}` }
      : {}),
  };
  const response = await fetch(url, {
    method: "GET",
    headers,
    cache: "no-store",
    signal: options.signal,
  });

  if (!response.ok) {
    const payload = await response.text().catch(() => "");
    throw new Error(
      `[InventoryWeeklyApi] ${response.status} ${response.statusText} :: ${payload}`
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
};

const toNumber = (value: unknown, fallback = 0): number => {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) return parsed;
  }
  return fallback;
};

const toString = (value: unknown, fallback = ""): string => {
  if (typeof value === "string") return value;
  if (typeof value === "number" && Number.isFinite(value)) {
    return String(value);
  }
  return fallback;
};

const computeStatus = (value: number): StockStatus => {
  if (value >= 30) return "alto";
  if (value >= 10) return "bajo";
  return "critico";
};

const toStatus = (value: unknown): StockStatus => {
  if (typeof value === "number" && Number.isFinite(value)) {
    return computeStatus(value);
  }
  const numeric = toNumber(value, Number.NaN);
  if (Number.isFinite(numeric)) {
    return computeStatus(numeric);
  }
  const normalized = toString(value, "alto").toLowerCase();
  if (normalized === "bajo" || normalized === "critico") {
    return normalized as StockStatus;
  }
  return "alto";
};

type BackendStockDay = {
  [key: string]: unknown;
};

type BackendWeeklyProduct = {
  [key: string]: unknown;
  dias?: BackendStockDay[];
  daily?: BackendStockDay[];
};

type BackendWeeklyResponse = {
  items?: BackendWeeklyProduct[];
};

export const normalizeStockDay = (day: BackendStockDay) => {
  const stockValue =
    day.stock ??
    day.stock_end ??
    day.stock_final ??
    day.valor ??
    day.quantity;
  return {
    fecha: toString(day.fecha ?? day.date ?? day.dia ?? "", ""),
    stock: toNumber(stockValue, 0),
    estado: toStatus(day.estado ?? day.status ?? stockValue),
  };
};

export const normalizeWeeklyProduct = (
  item: BackendWeeklyProduct
): WeeklyStockProduct => {
  const sourceDays = Array.isArray(item.dias)
    ? item.dias
    : Array.isArray(item.daily)
    ? item.daily
    : [];
  const dias = sourceDays.map(normalizeStockDay);
  return {
    productoId: toNumber(
      item.productoId ?? item.producto_id ?? item.id ?? item.product_id,
      0
    ),
    productoNombre: toString(
      item.productoNombre ??
        item.producto_nombre ??
        item.nombre ??
        item.name ??
        "Producto sin nombre",
      "Producto sin nombre"
    ),
    categoriaId: toNumber(
      item.categoriaId ?? item.categoria_id ?? item.category_id ?? 0,
      0
    ),
    dias: dias.filter((day) => day.fecha.length > 0),
  };
};

type BackendCategory = {
  [key: string]: unknown;
};

export const normalizeInventoryCategory = (
  raw: BackendCategory
): InventoryCategory => ({
  id: toNumber(raw.id ?? raw.categoria_id ?? raw.category_id, 0),
  nombre: toString(raw.nombre ?? raw.name ?? "Categoria sin nombre", "Categoria sin nombre"),
});

export const inventoryWeeklyApi = {
  async listCategories(options?: {
    signal?: AbortSignal;
    authToken?: string;
  }): Promise<InventoryCategory[]> {
    const categories = await fetchJson<BackendCategory[]>(CATEGORIES_PATH, {
      signal: options?.signal,
      authToken: options?.authToken,
    });
    return (categories ?? []).map(normalizeInventoryCategory).sort((a, b) =>
      a.nombre.localeCompare(b.nombre, "es")
    );
  },
  async listWeeklyStock(params: {
    categoryIds: number[];
    weekStart: string;
    signal?: AbortSignal;
    authToken?: string;
  }): Promise<WeeklyStockProduct[]> {
    const safeCategories = Array.from(
      new Set(params.categoryIds.filter((id) => Number.isFinite(id) && id > 0))
    ).sort((a, b) => a - b);
    if (safeCategories.length === 0) return [];

    let normalizedWeek: string;
    try {
      normalizedWeek = normalizeIsoToMonday(params.weekStart);
    } catch (error) {
      throw new Error(
        `[InventoryWeeklyApi] weekStart invalido :: ${(error as Error).message}`
      );
    }
    const searchParams = {
      start_date: normalizedWeek,
      categoria_id: safeCategories,
    };
    const response = await fetchJson<
      BackendWeeklyResponse | BackendWeeklyProduct[]
    >(WEEKLY_STOCK_PATH, {
      searchParams,
      signal: params.signal,
      authToken: params.authToken,
    });
    const items = Array.isArray(response)
      ? response
      : (response?.items ?? []);
    return items.map(normalizeWeeklyProduct);
  },
};

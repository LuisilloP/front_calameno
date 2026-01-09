import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { inventoryWeeklyDb } from "@/lib/db/inventory-weekly";
import { inventoryWeeklyApi } from "@/services/inventoryWeeklyApi";
import { AUTH_COOKIE_NAME } from "@/lib/auth";

export const dynamic = "force-dynamic";

const FORCE_MOCK =
  process.env.INVENTORY_WEEKLY_FORCE_MOCK?.toLowerCase() === "true";

const respond = (payload: unknown, source: string) =>
  NextResponse.json(payload, {
    headers: {
      "x-inventory-source": source,
    },
  });

export async function GET() {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.json(
      { message: "No autenticado." },
      { status: 401 }
    );
  }

  if (!FORCE_MOCK) {
    try {
      const categories = await inventoryWeeklyApi.listCategories({
        authToken: token,
      });
      return respond(categories, "backend");
    } catch (error) {
      console.error("[InventoryWeekly] categories fallback", error);
    }
  }

  const fallback = inventoryWeeklyDb.listCategories();
  return respond(fallback, FORCE_MOCK ? "mock" : "mock-fallback");
}

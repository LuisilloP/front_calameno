/**
 * Servicios API para vistas de stock semanal
 */
import { buildUrl } from "@/api/config";
import { WeeklyStockResponse, Category } from "./types";

const authHeaders: HeadersInit = {};

export const WeeklyStockService = {
  /**
   * Obtiene lista de categorías
   */
  async getCategories(): Promise<Category[]> {
    const response = await fetch(buildUrl("/categorias/"), {
      headers: {
        ...authHeaders,
      },
    });
    if (!response.ok) {
      throw new Error('Error obteniendo categorías');
    }
    return response.json();
  },

  /**
   * Obtiene stock semanal por categorías
   */
  async getWeeklyStock(
    weekStart: string,
    categoryIds?: number[]
  ): Promise<WeeklyStockResponse> {
    const params = new URLSearchParams({
      week_start: weekStart,
    });

    if (categoryIds && categoryIds.length > 0) {
      params.append('categories', categoryIds.join(','));
    }

    const response = await fetch(
      `${buildUrl("/weekly-stock")}?${params.toString()}`,
      {
        headers: {
          ...authHeaders,
        },
      }
    );

    if (!response.ok) {
      throw new Error('Error obteniendo stock semanal');
    }

    return response.json();
  },

  /**
   * Genera URL para exportar CSV
   */
  getCSVExportUrl(weekStart: string, categoryIds?: number[]): string {
    const params = new URLSearchParams({
      week_start: weekStart,
    });

    if (categoryIds && categoryIds.length > 0) {
      params.append('categories', categoryIds.join(','));
    }

    return `${buildUrl("/weekly-stock/csv")}?${params.toString()}`;
  },

  /**
   * Descarga CSV
   */
  async downloadCSV(weekStart: string, categoryIds?: number[]): Promise<void> {
    const url = this.getCSVExportUrl(weekStart, categoryIds);
    window.open(url, '_blank');
  },
};

import { API_BASE_URL } from "../constants/app";
import type { OverviewResponse, KpiTrendResponse } from "../types";

export async function fetchOverview(): Promise<OverviewResponse> {
  const response = await fetch(`${API_BASE_URL}/overview`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`Overview request failed: ${response.status}`);
  }

  return response.json() as Promise<OverviewResponse>;
}

export async function fetchKpiTrend(label: string): Promise<KpiTrendResponse> {
  const response = await fetch(`${API_BASE_URL}/kpi-trend?label=${encodeURIComponent(label)}`, {
    headers: { Accept: "application/json" },
  });

  if (!response.ok) {
    throw new Error(`KPI trend request failed: ${response.status}`);
  }

  return response.json() as Promise<KpiTrendResponse>;
}

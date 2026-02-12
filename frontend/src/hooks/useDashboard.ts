import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { DashboardStats, ChartData, ApiResponse, EarningsSummary } from "@/types";

// Dashboard stats query
export const useDashboardStats = () => {
  return useQuery({
    queryKey: ["dashboard", "stats"],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<DashboardStats>>(
        "/affiliate/dashboard/stats"
      );
      return data.data;
    },
  });
};

// Dashboard charts query
export const useDashboardCharts = (period: string = "30d") => {
  return useQuery({
    queryKey: ["dashboard", "charts", period],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<ChartData>>(
        `/affiliate/dashboard/charts?period=${period}`
      );
      return data.data;
    },
  });
};

// Earnings summary query
export const useEarningsSummary = () => {
  return useQuery({
    queryKey: ["earnings", "summary"],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<EarningsSummary>>(
        "/affiliate/dashboard/stats"
      );
      return data.data;
    },
  });
};

// Recent conversions query
export const useRecentConversions = (limit: number = 10) => {
  return useQuery({
    queryKey: ["conversions", "recent", limit],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<any[]>>(
        `/affiliate/conversions?limit=${limit}`
      );
      return data.data;
    },
  });
};

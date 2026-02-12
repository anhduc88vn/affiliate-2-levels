import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { EarningsBreakdown, ApiResponse } from "@/types";

// Earnings breakdown query
export const useEarningsBreakdown = (period: string = "all") => {
  return useQuery({
    queryKey: ["earnings", "breakdown", period],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<EarningsBreakdown>>(
        `/affiliate/earnings/breakdown?period=${period}`
      );
      return data.data;
    },
  });
};

import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { Conversion, PaginatedResponse } from "@/types";

interface ConversionsFilters {
  status?: string;
  date_from?: string;
  date_to?: string;
  page?: number;
  per_page?: number;
}

// Conversions list query
export const useConversions = (filters: ConversionsFilters = {}) => {
  const { status, date_from, date_to, page = 1, per_page = 20 } = filters;

  return useQuery({
    queryKey: ["conversions", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (status) params.append("status", status);
      if (date_from) params.append("date_from", date_from);
      if (date_to) params.append("date_to", date_to);
      params.append("page", page.toString());
      params.append("per_page", per_page.toString());

      const { data } = await api.get<PaginatedResponse<Conversion>>(
        `/affiliate/conversions?${params.toString()}`
      );
      return data;
    },
  });
};

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import api from "@/api/client";
import type {
  ApiResponse,
  PaginatedResponse,
  AffiliateProfile,
  Campaign,
  Conversion,
  Payout,
  DashboardStats,
  ChartData,
} from "@/types";

// ============================================
// ADMIN DASHBOARD
// ============================================

export const useAdminDashboardStats = () => {
  return useQuery({
    queryKey: ["admin", "dashboard", "stats"],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<DashboardStats>>(
        "/admin/dashboard/stats"
      );
      return data.data;
    },
  });
};

export const useAdminDashboardCharts = (days: number = 30) => {
  return useQuery({
    queryKey: ["admin", "dashboard", "charts", days],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<ChartData>>(
        `/admin/dashboard/charts?days=${days}`
      );
      return data.data;
    },
  });
};

// ============================================
// ADMIN AFFILIATES
// ============================================

interface AffiliatesFilters {
  page?: number;
  per_page?: number;
  tier_level?: 1 | 2;
  status?: string;
  search?: string;
}

export const useAdminAffiliates = (filters: AffiliatesFilters = {}) => {
  const { page = 1, per_page = 10, tier_level, status, search } = filters;

  return useQuery({
    queryKey: ["admin", "affiliates", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append("page", page.toString());
      params.append("per_page", per_page.toString());
      if (tier_level) params.append("tier_level", tier_level.toString());
      if (status) params.append("status", status);
      if (search) params.append("search", search);

      const { data } = await api.get<
        PaginatedResponse<AffiliateProfile & { user: { full_name: string; email: string } }>
      >(`/admin/affiliates?${params.toString()}`);
      return data;
    },
  });
};

export const useAdminAffiliate = (id: number) => {
  return useQuery({
    queryKey: ["admin", "affiliate", id],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<AffiliateProfile>>(
        `/admin/affiliates/${id}`
      );
      return data.data;
    },
    enabled: !!id,
  });
};

export const useAdminAffiliateTree = (id: number) => {
  return useQuery({
    queryKey: ["admin", "affiliate", id, "tree"],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<any>>(
        `/admin/affiliates/${id}/tree`
      );
      return data.data;
    },
    enabled: !!id,
  });
};

export const useUpdateAffiliateStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      status,
    }: {
      id: number;
      status: string;
    }) => {
      const { data } = await api.put<ApiResponse<AffiliateProfile>>(
        `/admin/affiliates/${id}/status`,
        { status }
      );
      return data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "affiliates"] });
      queryClient.invalidateQueries({
        queryKey: ["admin", "affiliate", variables.id],
      });
    },
  });
};

// ============================================
// ADMIN CAMPAIGNS
// ============================================

export const useAdminCampaigns = (status?: string) => {
  return useQuery({
    queryKey: ["admin", "campaigns", status],
    queryFn: async () => {
      const params = status ? `?status=${status}` : "";
      const { data } = await api.get<ApiResponse<Campaign[]>>(
        `/admin/campaigns${params}`
      );
      return data.data;
    },
  });
};

export const useAdminCampaign = (id: number) => {
  return useQuery({
    queryKey: ["admin", "campaign", id],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<Campaign>>(
        `/admin/campaigns/${id}`
      );
      return data.data;
    },
    enabled: !!id,
  });
};

export const useCreateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (campaignData: Partial<Campaign>) => {
      const { data } = await api.post<ApiResponse<Campaign>>(
        "/admin/campaigns",
        campaignData
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "campaigns"] });
    },
  });
};

export const useUpdateCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      data: campaignData,
    }: {
      id: number;
      data: Partial<Campaign>;
    }) => {
      const { data } = await api.put<ApiResponse<Campaign>>(
        `/admin/campaigns/${id}`,
        campaignData
      );
      return data.data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin", "campaigns"] });
      queryClient.invalidateQueries({
        queryKey: ["admin", "campaign", variables.id],
      });
    },
  });
};

export const useDeleteCampaign = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/admin/campaigns/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "campaigns"] });
    },
  });
};

// ============================================
// ADMIN CONVERSIONS
// ============================================

interface ConversionsFilters {
  page?: number;
  per_page?: number;
  status?: string;
  campaign_id?: number;
  from_date?: string;
  to_date?: string;
  search?: string;
}

export const useAdminConversions = (filters: ConversionsFilters = {}) => {
  const {
    page = 1,
    per_page = 10,
    status,
    campaign_id,
    from_date,
    to_date,
    search,
  } = filters;

  return useQuery({
    queryKey: ["admin", "conversions", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append("page", page.toString());
      params.append("per_page", per_page.toString());
      if (status) params.append("status", status);
      if (campaign_id) params.append("campaign_id", campaign_id.toString());
      if (from_date) params.append("from_date", from_date);
      if (to_date) params.append("to_date", to_date);
      if (search) params.append("search", search);

      const { data } = await api.get<PaginatedResponse<Conversion>>(
        `/admin/conversions?${params.toString()}`
      );
      return data;
    },
  });
};

export const useApproveConversion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await api.put<ApiResponse<Conversion>>(
        `/admin/conversions/${id}/approve`
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "conversions"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    },
  });
};

export const useRejectConversion = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, reason }: { id: number; reason?: string }) => {
      const { data } = await api.put<ApiResponse<Conversion>>(
        `/admin/conversions/${id}/reject`,
        { reason }
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "conversions"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    },
  });
};

// ============================================
// ADMIN PAYOUTS
// ============================================

interface PayoutsFilters {
  page?: number;
  per_page?: number;
  status?: string;
}

export const useAdminPayouts = (filters: PayoutsFilters = {}) => {
  const { page = 1, per_page = 10, status } = filters;

  return useQuery({
    queryKey: ["admin", "payouts", filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append("page", page.toString());
      params.append("per_page", per_page.toString());
      if (status) params.append("status", status);

      const { data } = await api.get<PaginatedResponse<Payout>>(
        `/admin/payouts?${params.toString()}`
      );
      return data;
    },
  });
};

export const useProcessPayout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await api.post<ApiResponse<Payout>>(
        `/admin/payouts/${id}/process`
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "payouts"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    },
  });
};

export const useCompletePayout = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      reference_id,
    }: {
      id: number;
      reference_id: string;
    }) => {
      const { data } = await api.post<ApiResponse<Payout>>(
        `/admin/payouts/${id}/complete`,
        { reference_id }
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "payouts"] });
      queryClient.invalidateQueries({ queryKey: ["admin", "dashboard"] });
    },
  });
};

export const useGeneratePayoutQR = () => {
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await api.post<ApiResponse<{ qr_url: string }>>(
        `/admin/payouts/${id}/generate-qr`
      );
      return data.data;
    },
  });
};

// ============================================
// ADMIN SETTINGS
// ============================================

interface SystemSettings {
  site_name: string;
  default_cookie_duration: number;
  default_attribution_model: "first_click" | "last_click";
  default_tier1_commission: number;
  default_tier2_commission: number;
  minimum_payout: number;
  tier2_enabled: boolean;
  sepay_account: string;
  sepay_bank_code: string;
  sepay_account_holder: string;
}

export const useAdminSettings = () => {
  return useQuery({
    queryKey: ["admin", "settings"],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<SystemSettings>>(
        "/admin/settings"
      );
      return data.data;
    },
  });
};

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (settings: Partial<SystemSettings>) => {
      const { data } = await api.put<ApiResponse<SystemSettings>>(
        "/admin/settings",
        settings
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "settings"] });
    },
  });
};

// ============================================
// ADMIN SEPAY TRANSACTIONS
// ============================================

export const useAdminSePayTransactions = (status?: string) => {
  return useQuery({
    queryKey: ["admin", "sepay", "transactions", status],
    queryFn: async () => {
      const params = status ? `?status=${status}` : "";
      const { data } = await api.get<PaginatedResponse<any>>(
        `/admin/sepay/transactions${params}`
      );
      return data;
    },
  });
};

export const useMatchTransaction = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      order_id,
    }: {
      id: number;
      order_id: string;
    }) => {
      const { data } = await api.post<ApiResponse<any>>(
        `/admin/sepay/transactions/${id}/match`,
        { order_id }
      );
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["admin", "sepay", "transactions"],
      });
    },
  });
};

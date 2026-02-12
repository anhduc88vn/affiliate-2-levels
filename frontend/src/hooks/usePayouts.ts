import { useQuery, useMutation } from "@tanstack/react-query";
import api from "@/api/client";
import type { Payout, QRCodeData, ApiResponse } from "@/types";

// Payouts list query
export const usePayouts = () => {
  return useQuery({
    queryKey: ["payouts"],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<Payout[]>>("/affiliate/payouts");
      return data.data;
    },
  });
};

// Request payout mutation
export const useRequestPayout = () => {
  return useMutation({
    mutationFn: async (amount: number) => {
      const { data } = await api.post<ApiResponse<Payout>>(
        "/affiliate/payouts/request",
        { amount, method: "sepay" }
      );
      return data.data;
    },
  });
};

// Generate payout QR mutation (admin)
export const useGeneratePayoutQR = () => {
  return useMutation({
    mutationFn: async ({
      payoutId,
      bankInfo,
    }: {
      payoutId: string;
      bankInfo?: {
        bank_name: string;
        account_number: string;
        account_holder: string;
      };
    }) => {
      const { data } = await api.post<ApiResponse<QRCodeData>>(
        `/admin/payouts/${payoutId}/generate-qr`,
        bankInfo
      );
      return data.data;
    },
  });
};

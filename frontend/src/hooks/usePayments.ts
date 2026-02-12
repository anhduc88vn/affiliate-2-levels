import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type { QRCodeData, ApiResponse } from "@/types";

// QR Code query
export const useQRCode = (orderId: string, amount?: number) => {
  return useQuery({
    queryKey: ["qr", orderId, amount],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.append("order_id", orderId);
      if (amount) params.append("amount", amount.toString());

      const { data } = await api.get<ApiResponse<QRCodeData>>(
        `/payments/qr?${params.toString()}`
      );
      return data.data;
    },
    enabled: !!orderId,
  });
};

// Order status query (for polling)
export const useOrderStatus = (orderId: string, enabled: boolean = true) => {
  return useQuery({
    queryKey: ["order", orderId, "status"],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<{ status: string }>>(
        `/orders/${orderId}/status`
      );
      return data.data;
    },
    enabled: enabled && !!orderId,
    refetchInterval: 5000, // Poll every 5 seconds
  });
};

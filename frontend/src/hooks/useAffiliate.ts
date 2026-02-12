import { useQuery } from "@tanstack/react-query";
import api from "@/api/client";
import type {
  AffiliateProfile,
  SubAffiliate,
  NetworkTree,
  ApiResponse,
} from "@/types";

// Profile query
export const useProfile = () => {
  return useQuery({
    queryKey: ["profile"],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<AffiliateProfile>>(
        "/affiliate/profile"
      );
      return data.data;
    },
  });
};

// Sub-affiliates query
export const useSubAffiliates = () => {
  return useQuery({
    queryKey: ["sub-affiliates"],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<SubAffiliate[]>>(
        "/affiliate/sub-affiliates"
      );
      return data.data;
    },
  });
};

// Network tree query
export const useNetworkTree = () => {
  return useQuery({
    queryKey: ["network-tree"],
    queryFn: async () => {
      const { data } = await api.get<ApiResponse<NetworkTree>>(
        "/affiliate/network-tree"
      );
      return data.data;
    },
  });
};

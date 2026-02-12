// Auth hooks
export { useLogin, useRegister, useLogout } from "./useAuth";

// Dashboard hooks
export { useDashboardStats, useDashboardCharts, useEarningsSummary, useRecentConversions } from "./useDashboard";

// Affiliate hooks
export { useProfile, useSubAffiliates, useNetworkTree } from "./useAffiliate";

// Conversions hooks
export { useConversions } from "./useConversions";

// Earnings hooks
export { useEarningsBreakdown } from "./useEarnings";

// Payouts hooks
export { usePayouts, useRequestPayout, useGeneratePayoutQR } from "./usePayouts";

// Payment hooks
export { useQRCode, useOrderStatus } from "./usePayments";

// Admin hooks
export {
  // Dashboard
  useAdminDashboardStats,
  useAdminDashboardCharts,
  // Affiliates
  useAdminAffiliates,
  useAdminAffiliate,
  useAdminAffiliateTree,
  useUpdateAffiliateStatus,
  // Campaigns
  useAdminCampaigns,
  useAdminCampaign,
  useCreateCampaign,
  useUpdateCampaign,
  useDeleteCampaign,
  // Conversions
  useAdminConversions,
  useApproveConversion,
  useRejectConversion,
  // Payouts
  useAdminPayouts,
  useProcessPayout,
  useCompletePayout,
  // Settings
  useAdminSettings,
  useUpdateSettings,
  // SePay
  useAdminSePayTransactions,
  useMatchTransaction,
} from "./useAdmin";

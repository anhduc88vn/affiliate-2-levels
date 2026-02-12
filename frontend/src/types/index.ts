// ============================================
// USER TYPES
// ============================================

export type UserRole = "admin" | "affiliate";
export type UserStatus = "active" | "inactive" | "pending" | "banned";

export interface User {
  id: number;
  email: string;
  full_name: string;
  phone?: string;
  avatar_url?: string;
  role: UserRole;
  status: UserStatus;
  created_at: string;
}

// ============================================
// AFFILIATE TYPES
// ============================================

export type TierLevel = 1 | 2;
export type PayoutMethod = "sepay" | "bank_transfer";

export interface AffiliateProfile {
  id: number;
  user_id: number;
  user: User;
  referral_code: string;
  referral_link: string;
  parent_id?: number;
  parent?: AffiliateProfile;
  tier_level: TierLevel;
  tier1_commission_rate: number;
  tier2_commission_rate: number;
  cookie_duration_days: number;
  two_tier_enabled: boolean;
  payout_method: PayoutMethod;
  payout_info?: {
    bank_name?: string;
    account_number?: string;
    account_holder?: string;
  };
  minimum_payout: number;
  sub_affiliate_count: number;
  total_clicks: number;
  total_conversions: number;
  total_revenue: number;
  total_commission_tier1: number;
  total_commission_tier2: number;
}

export interface SubAffiliate {
  id: number;
  full_name: string;
  email: string;
  referral_code: string;
  joined_at: string;
  status: UserStatus;
  performance: {
    total_clicks: number;
    total_conversions: number;
    total_revenue: number;
    commission_generated_for_parent: number;
  };
}

export interface NetworkTree {
  me: {
    id: number;
    full_name: string;
    avatar?: string;
  };
  tree: NetworkTreeNode[];
  stats: {
    total_levels: number;
    total_members: number;
  };
}

export interface NetworkTreeNode {
  id: number;
  full_name: string;
  avatar?: string;
  tier: TierLevel;
  joined_at: string;
  stats: {
    revenue: number;
    my_commission: number;
  };
  children?: NetworkTreeNode[];
}

// ============================================
// CAMPAIGN TYPES
// ============================================

export type CampaignStatus = "active" | "paused" | "ended";
export type CommissionType = "percentage" | "flat";
export type AttributionModel = "first_click" | "last_click";

export interface Campaign {
  id: number;
  name: string;
  description?: string;
  status: CampaignStatus;
  commission_type: CommissionType;
  commission_value: number;
  tier2_commission_enabled: boolean;
  tier2_commission_rate: number;
  cookie_duration_days: number;
  attribution_model: AttributionModel;
  start_date?: string;
  end_date?: string;
  created_at: string;
}

// ============================================
// CONVERSION TYPES
// ============================================

export type ConversionType = "sale" | "lead" | "install" | "signup";
export type ConversionStatus = "pending" | "approved" | "rejected" | "paid";

export interface Conversion {
  id: number;
  conversion_id: string;
  campaign_name: string;
  conversion_type: ConversionType;
  order_value: number;
  commission: number;
  tier: TierLevel;
  status: ConversionStatus;
  converted_at: string;
}

// ============================================
// EARNINGS TYPES
// ============================================

export interface EarningsSummary {
  overview: {
    total_clicks: number;
    total_conversions: number;
    conversion_rate: number;
    total_revenue: number;
  };
  earnings: {
    today: number;
    this_week: number;
    this_month: number;
    total: number;
  };
  tier_breakdown: {
    tier1: {
      clicks: number;
      conversions: number;
      commission: number;
    };
    tier2: {
      sub_affiliates: number;
      clicks: number;
      conversions: number;
      commission: number;
    };
  };
  balance: {
    pending: number;
    approved: number;
    available_for_payout: number;
  };
}

export interface EarningsBreakdown {
  summary: {
    total_tier1: number;
    total_tier2: number;
    grand_total: number;
  };
  tier1_details: MonthlyEarning[];
  tier2_details: MonthlyTier2Earning[];
  by_sub_affiliate: SubAffiliateEarning[];
}

export interface MonthlyEarning {
  month: string;
  clicks: number;
  conversions: number;
  commission: number;
}

export interface MonthlyTier2Earning {
  month: string;
  sub_affiliate_count: number;
  conversions: number;
  commission: number;
}

export interface SubAffiliateEarning {
  affiliate_id: number;
  full_name: string;
  conversions: number;
  commission_generated: number;
}

// ============================================
// PAYOUT TYPES
// ============================================

export type PayoutStatus = "pending" | "processing" | "completed" | "failed" | "cancelled";

export interface Payout {
  id: number;
  payout_id: string;
  amount: number;
  fee: number;
  net_amount: number;
  method: PayoutMethod;
  status: PayoutStatus;
  conversion_count: number;
  requested_at: string;
  qr_code_url?: string;
  qr_expires_at?: string;
}

// ============================================
// PAYMENT TYPES
// ============================================

export interface QRCodeData {
  qr_url: string;
  order_id: string;
  amount: number;
  bank: {
    name: string;
    account: string;
    holder: string;
  };
  description: string;
  expires_at: string;
}

// ============================================
// API RESPONSE TYPES
// ============================================

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
    details?: Record<string, string[]>;
  };
}

export interface PaginationInfo {
  page: number;
  per_page: number;
  total: number;
  total_pages: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationInfo;
}

// ============================================
// AUTH TYPES
// ============================================

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
  referral_code?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
  refresh_token?: string;
}

// ============================================
// DASHBOARD STATS
// ============================================

export interface DashboardStats {
  overview: {
    total_affiliates: number;
    active_affiliates: number;
    total_sub_affiliates: number;
    total_clicks_today: number;
    total_conversions_today: number;
    revenue_today: number;
    commission_today: number;
  };
  tier_breakdown: {
    tier1_commission: number;
    tier2_commission: number;
  };
}

export interface ChartData {
  clicks: { date: string; value: number }[];
  conversions: { date: string; value: number }[];
  revenue: { date: string; value: number }[];
}

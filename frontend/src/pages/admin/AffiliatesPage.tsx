import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  cn,
  formatCurrency,
  formatDate,
} from "@/lib/utils";
import {
  Search,
  Users,
  TrendingUp,
  Eye,
  UserPlus,
  CheckCircle,
  X,
  ChevronLeft,
  ChevronRight,
  MousePointer,
  DollarSign,
  User,
  Copy,
} from "lucide-react";

// Types
interface AffiliateUser {
  full_name: string;
  email: string;
  avatar_url?: string;
}

interface ParentAffiliate {
  full_name: string;
}

interface AdminAffiliate {
  id: number;
  user: AffiliateUser;
  tier_level: 1 | 2;
  parent?: ParentAffiliate;
  referral_code: string;
  total_clicks: number;
  total_conversions: number;
  total_revenue: number;
  total_commission: number;
  status: "active" | "pending" | "banned";
  created_at: string;
  sub_affiliate_count?: number;
}

interface Conversion {
  id: number;
  order_id: string;
  amount: number;
  commission: number;
  status: "pending" | "approved" | "rejected";
  created_at: string;
}

interface Payout {
  id: number;
  amount: number;
  status: "pending" | "completed" | "failed";
  created_at: string;
  completed_at?: string;
}

// Mock Data
const mockAffiliates: AdminAffiliate[] = [
  {
    id: 1,
    user: {
      full_name: "Nguyễn Văn A",
      email: "nguyenvana@example.com",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=1",
    },
    tier_level: 1,
    referral_code: "REF001",
    total_clicks: 1250,
    total_conversions: 45,
    total_revenue: 45000000,
    total_commission: 4500000,
    status: "active",
    created_at: "2024-01-15T08:30:00Z",
    sub_affiliate_count: 3,
  },
  {
    id: 2,
    user: {
      full_name: "Trần Thị B",
      email: "tranthib@example.com",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=2",
    },
    tier_level: 1,
    referral_code: "REF002",
    total_clicks: 890,
    total_conversions: 32,
    total_revenue: 32000000,
    total_commission: 3200000,
    status: "active",
    created_at: "2024-02-01T10:00:00Z",
    sub_affiliate_count: 1,
  },
  {
    id: 3,
    user: {
      full_name: "Lê Văn C",
      email: "levanc@example.com",
    },
    tier_level: 2,
    parent: { full_name: "Nguyễn Văn A" },
    referral_code: "REF003",
    total_clicks: 456,
    total_conversions: 18,
    total_revenue: 18000000,
    total_commission: 900000,
    status: "active",
    created_at: "2024-02-10T14:20:00Z",
  },
  {
    id: 4,
    user: {
      full_name: "Phạm Thị D",
      email: "phamthid@example.com",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=4",
    },
    tier_level: 1,
    referral_code: "REF004",
    total_clicks: 2100,
    total_conversions: 78,
    total_revenue: 78000000,
    total_commission: 7800000,
    status: "active",
    created_at: "2023-12-20T09:15:00Z",
    sub_affiliate_count: 5,
  },
  {
    id: 5,
    user: {
      full_name: "Hoàng Văn E",
      email: "hoangvane@example.com",
    },
    tier_level: 2,
    parent: { full_name: "Trần Thị B" },
    referral_code: "REF005",
    total_clicks: 234,
    total_conversions: 8,
    total_revenue: 8000000,
    total_commission: 400000,
    status: "pending",
    created_at: "2024-02-20T11:30:00Z",
  },
  {
    id: 6,
    user: {
      full_name: "Vũ Thị F",
      email: "vuthif@example.com",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=6",
    },
    tier_level: 1,
    referral_code: "REF006",
    total_clicks: 567,
    total_conversions: 21,
    total_revenue: 21000000,
    total_commission: 2100000,
    status: "banned",
    created_at: "2023-11-05T16:45:00Z",
    sub_affiliate_count: 0,
  },
  {
    id: 7,
    user: {
      full_name: "Đặng Văn G",
      email: "dangvang@example.com",
    },
    tier_level: 2,
    parent: { full_name: "Phạm Thị D" },
    referral_code: "REF007",
    total_clicks: 678,
    total_conversions: 25,
    total_revenue: 25000000,
    total_commission: 1250000,
    status: "active",
    created_at: "2024-01-08T13:00:00Z",
  },
  {
    id: 8,
    user: {
      full_name: "Bùi Thị H",
      email: "buithih@example.com",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=8",
    },
    tier_level: 1,
    referral_code: "REF008",
    total_clicks: 1567,
    total_conversions: 56,
    total_revenue: 56000000,
    total_commission: 5600000,
    status: "active",
    created_at: "2023-10-15T08:00:00Z",
    sub_affiliate_count: 2,
  },
  {
    id: 9,
    user: {
      full_name: "Ngô Văn I",
      email: "ngovani@example.com",
    },
    tier_level: 2,
    parent: { full_name: "Nguyễn Văn A" },
    referral_code: "REF009",
    total_clicks: 345,
    total_conversions: 12,
    total_revenue: 12000000,
    total_commission: 600000,
    status: "active",
    created_at: "2024-02-05T15:30:00Z",
  },
  {
    id: 10,
    user: {
      full_name: "Lý Thị K",
      email: "lythik@example.com",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=10",
    },
    tier_level: 1,
    referral_code: "REF010",
    total_clicks: 789,
    total_conversions: 28,
    total_revenue: 28000000,
    total_commission: 2800000,
    status: "pending",
    created_at: "2024-02-25T10:00:00Z",
    sub_affiliate_count: 0,
  },
];

const mockConversions: Conversion[] = [
  { id: 1, order_id: "ORD-001", amount: 1500000, commission: 150000, status: "approved", created_at: "2024-02-20T10:30:00Z" },
  { id: 2, order_id: "ORD-002", amount: 2300000, commission: 230000, status: "pending", created_at: "2024-02-19T14:15:00Z" },
  { id: 3, order_id: "ORD-003", amount: 890000, commission: 89000, status: "approved", created_at: "2024-02-18T09:45:00Z" },
  { id: 4, order_id: "ORD-004", amount: 4500000, commission: 450000, status: "approved", created_at: "2024-02-17T16:20:00Z" },
  { id: 5, order_id: "ORD-005", amount: 1200000, commission: 120000, status: "rejected", created_at: "2024-02-16T11:00:00Z" },
];

const mockPayouts: Payout[] = [
  { id: 1, amount: 2500000, status: "completed", created_at: "2024-02-01T10:00:00Z", completed_at: "2024-02-03T14:30:00Z" },
  { id: 2, amount: 1800000, status: "completed", created_at: "2024-01-15T09:00:00Z", completed_at: "2024-01-17T12:00:00Z" },
  { id: 3, amount: 3200000, status: "pending", created_at: "2024-02-25T08:00:00Z" },
];

const mockSubAffiliates: AdminAffiliate[] = mockAffiliates.filter(a => a.tier_level === 2);

// Filter tabs type
type FilterTab = "all" | "tier1" | "tier2" | "pending" | "active" | "banned";

export function AffiliatesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState<FilterTab>("all");
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedAffiliate, setSelectedAffiliate] = useState<AdminAffiliate | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [affiliates, setAffiliates] = useState<AdminAffiliate[]>(mockAffiliates);

  const itemsPerPage = 5;

  // Calculate stats
  const stats = useMemo(() => {
    const total = affiliates.length;
    const active = affiliates.filter(a => a.status === "active");
    const newThisMonth = affiliates.filter(a => {
      const date = new Date(a.created_at);
      const now = new Date();
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    });
    const avgCommission = total > 0
      ? affiliates.reduce((sum, a) => sum + a.total_commission, 0) / total
      : 0;

    return {
      total,
      activeToday: active.length,
      newThisMonth: newThisMonth.length,
      avgCommission,
    };
  }, [affiliates]);

  // Filter affiliates
  const filteredAffiliates = useMemo(() => {
    let result = affiliates;

    // Apply tab filter
    switch (activeTab) {
      case "tier1":
        result = result.filter(a => a.tier_level === 1);
        break;
      case "tier2":
        result = result.filter(a => a.tier_level === 2);
        break;
      case "pending":
        result = result.filter(a => a.status === "pending");
        break;
      case "active":
        result = result.filter(a => a.status === "active");
        break;
      case "banned":
        result = result.filter(a => a.status === "banned");
        break;
    }

    // Apply search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(
        a =>
          a.user.full_name.toLowerCase().includes(query) ||
          a.user.email.toLowerCase().includes(query) ||
          a.referral_code.toLowerCase().includes(query)
      );
    }

    return result;
  }, [affiliates, activeTab, searchQuery]);

  // Pagination
  const totalPages = Math.ceil(filteredAffiliates.length / itemsPerPage);
  const paginatedAffiliates = filteredAffiliates.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Handle view detail
  const handleViewDetail = (affiliate: AdminAffiliate) => {
    setSelectedAffiliate(affiliate);
    setIsModalOpen(true);
  };

  // Handle toggle status
  const handleToggleStatus = (id: number) => {
    setAffiliates(prev =>
      prev.map(a => {
        if (a.id === id) {
          return {
            ...a,
            status: a.status === "banned" ? "active" : "banned",
          };
        }
        return a;
      })
    );
  };

  // Close modal
  const handleCloseModal = () => {
    setIsModalOpen(false);
    setSelectedAffiliate(null);
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Affiliates Management</h1>
          <p className="text-slate-600 mt-1">
            Quản lý và theo dõi tất cả affiliates trong hệ thống
          </p>
        </div>
        <Button leftIcon={<UserPlus className="h-4 w-4" />}>Add Affiliate</Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Affiliates"
          value={stats.total.toString()}
          icon={<Users className="h-5 w-5 text-primary-600" />}
          trend="+12%"
          trendUp={true}
        />
        <StatCard
          title="Active Today"
          value={stats.activeToday.toString()}
          icon={<CheckCircle className="h-5 w-5 text-success-600" />}
          trend="+5%"
          trendUp={true}
        />
        <StatCard
          title="New This Month"
          value={stats.newThisMonth.toString()}
          icon={<TrendingUp className="h-5 w-5 text-warning-600" />}
          trend="+8%"
          trendUp={true}
        />
        <StatCard
          title="Avg Commission"
          value={formatCurrency(stats.avgCommission)}
          icon={<DollarSign className="h-5 w-5 text-success-600" />}
          trend="+15%"
          trendUp={true}
        />
      </div>

      {/* Filter Tabs */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            {/* Tabs */}
            <div className="flex flex-wrap gap-2">
              <FilterTabButton active={activeTab === "all"} onClick={() => setActiveTab("all")}>
                All
              </FilterTabButton>
              <FilterTabButton active={activeTab === "tier1"} onClick={() => setActiveTab("tier1")}>
                Tier 1
              </FilterTabButton>
              <FilterTabButton active={activeTab === "tier2"} onClick={() => setActiveTab("tier2")}>
                Tier 2
              </FilterTabButton>
              <FilterTabButton active={activeTab === "pending"} onClick={() => setActiveTab("pending")}>
                Pending
              </FilterTabButton>
              <FilterTabButton active={activeTab === "active"} onClick={() => setActiveTab("active")}>
                Active
              </FilterTabButton>
              <FilterTabButton active={activeTab === "banned"} onClick={() => setActiveTab("banned")}>
                Banned
              </FilterTabButton>
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search affiliates..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={cn(
                  "pl-10 pr-4 py-2 w-full sm:w-64",
                  "rounded-lg border border-slate-300",
                  "focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500",
                  "text-sm placeholder:text-slate-400"
                )}
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {/* Data Table */}
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Affiliate
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Tier
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Parent
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Performance
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Commission
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Joined
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-slate-200">
                {paginatedAffiliates.map((affiliate) => (
                  <tr key={affiliate.id} className="hover:bg-slate-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img
                          className="h-10 w-10 rounded-full bg-slate-100"
                          src={affiliate.user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${affiliate.id}`}
                          alt={affiliate.user.full_name}
                        />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-slate-900">
                            {affiliate.user.full_name}
                          </div>
                          <div className="text-sm text-slate-500">{affiliate.user.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <TierBadge tier={affiliate.tier_level} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {affiliate.parent ? (
                        <span className="text-sm text-slate-600">{affiliate.parent.full_name}</span>
                      ) : (
                        <span className="text-sm text-slate-400">-</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-slate-900">
                        <span className="font-medium">{affiliate.total_clicks.toLocaleString()}</span>{" "}
                        <span className="text-slate-500">clicks</span>
                      </div>
                      <div className="text-sm text-slate-500">
                        {affiliate.total_conversions} conversions • {formatCurrency(affiliate.total_revenue)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-medium text-success-600">
                        {formatCurrency(affiliate.total_commission)}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={affiliate.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm text-slate-500">{formatDate(affiliate.created_at)}</span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          leftIcon={<Eye className="h-4 w-4" />}
                          onClick={() => handleViewDetail(affiliate)}
                        >
                          View
                        </Button>
                        <Button
                          variant={affiliate.status === "banned" ? "success" : "danger"}
                          size="sm"
                          onClick={() => handleToggleStatus(affiliate.id)}
                        >
                          {affiliate.status === "banned" ? "Unban" : "Ban"}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Empty State */}
          {paginatedAffiliates.length === 0 && (
            <div className="text-center py-12">
              <Users className="mx-auto h-12 w-12 text-slate-300" />
              <h3 className="mt-4 text-lg font-medium text-slate-900">No affiliates found</h3>
              <p className="mt-1 text-sm text-slate-500">
                Try adjusting your search or filter to find what you&apos;re looking for.
              </p>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between">
              <div className="text-sm text-slate-500">
                Showing {(currentPage - 1) * itemsPerPage + 1} to{" "}
                {Math.min(currentPage * itemsPerPage, filteredAffiliates.length)} of{" "}
                {filteredAffiliates.length} affiliates
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  leftIcon={<ChevronLeft className="h-4 w-4" />}
                >
                  Previous
                </Button>
                <span className="text-sm text-slate-600">
                  Page {currentPage} of {totalPages}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  rightIcon={<ChevronRight className="h-4 w-4" />}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Detail Modal */}
      {isModalOpen && selectedAffiliate && (
        <DetailModal
          affiliate={selectedAffiliate}
          onClose={handleCloseModal}
          conversions={mockConversions}
          payouts={mockPayouts}
          subAffiliates={mockSubAffiliates}
        />
      )}
    </div>
  );
}

// Stat Card Component
interface StatCardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend: string;
  trendUp: boolean;
}

function StatCard({ title, value, icon, trend, trendUp }: StatCardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-600">{title}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
          </div>
          <div className="h-10 w-10 rounded-lg bg-slate-100 flex items-center justify-center">
            {icon}
          </div>
        </div>
        <div className="mt-4 flex items-center text-sm">
          <span
            className={cn(
              "font-medium",
              trendUp ? "text-success-600" : "text-danger-600"
            )}
          >
            {trend}
          </span>
          <span className="ml-2 text-slate-500">vs last month</span>
        </div>
      </CardContent>
    </Card>
  );
}

// Filter Tab Button Component
interface FilterTabButtonProps {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}

function FilterTabButton({ active, onClick, children }: FilterTabButtonProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "px-4 py-2 text-sm font-medium rounded-lg transition-colors",
        active
          ? "bg-primary-600 text-white"
          : "bg-slate-100 text-slate-600 hover:bg-slate-200"
      )}
    >
      {children}
    </button>
  );
}

// Tier Badge Component
function TierBadge({ tier }: { tier: 1 | 2 }) {
  const styles = {
    1: "bg-indigo-100 text-indigo-700",
    2: "bg-sky-100 text-sky-700",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        styles[tier]
      )}
    >
      Tier {tier}
    </span>
  );
}

// Status Badge Component
function StatusBadge({ status }: { status: "active" | "pending" | "banned" }) {
  const styles = {
    active: "bg-success-100 text-success-700",
    pending: "bg-warning-100 text-warning-700",
    banned: "bg-danger-100 text-danger-700",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium",
        styles[status]
      )}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

// Detail Modal Component
interface DetailModalProps {
  affiliate: AdminAffiliate;
  onClose: () => void;
  conversions: Conversion[];
  payouts: Payout[];
  subAffiliates: AdminAffiliate[];
}

function DetailModal({ affiliate, onClose, conversions, payouts, subAffiliates }: DetailModalProps) {
  const copyReferralCode = () => {
    navigator.clipboard.writeText(affiliate.referral_code);
  };

  const relatedSubAffiliates = affiliate.tier_level === 1
    ? subAffiliates.filter(sa => sa.parent?.full_name === affiliate.user.full_name)
    : [];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="relative bg-white rounded-xl shadow-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          {/* Header */}
          <div className="sticky top-0 bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between z-10">
            <h2 className="text-xl font-bold text-slate-900">Affiliate Details</h2>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
            >
              <X className="h-5 w-5 text-slate-500" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {/* Profile Card */}
            <Card>
              <CardContent className="p-6">
                <div className="flex flex-col md:flex-row md:items-center gap-6">
                  <img
                    className="h-20 w-20 rounded-full bg-slate-100"
                    src={affiliate.user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${affiliate.id}`}
                    alt={affiliate.user.full_name}
                  />
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                      <h3 className="text-xl font-bold text-slate-900">
                        {affiliate.user.full_name}
                      </h3>
                      <TierBadge tier={affiliate.tier_level} />
                      <StatusBadge status={affiliate.status} />
                    </div>
                    <p className="text-slate-500 mt-1">{affiliate.user.email}</p>
                    <div className="flex items-center gap-2 mt-3">
                      <span className="text-sm text-slate-600">Referral Code:</span>
                      <code className="px-2 py-1 bg-slate-100 rounded text-sm font-mono text-slate-700">
                        {affiliate.referral_code}
                      </code>
                      <button
                        onClick={copyReferralCode}
                        className="p-1.5 rounded hover:bg-slate-100 transition-colors"
                        title="Copy referral code"
                      >
                        <Copy className="h-4 w-4 text-slate-500" />
                      </button>
                    </div>
                    {affiliate.parent && (
                      <p className="text-sm text-slate-500 mt-2">
                        Parent: <span className="font-medium">{affiliate.parent.full_name}</span>
                      </p>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <MousePointer className="h-4 w-4" />
                  <span className="text-xs font-medium uppercase">Clicks</span>
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {affiliate.total_clicks.toLocaleString()}
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <TrendingUp className="h-4 w-4" />
                  <span className="text-xs font-medium uppercase">Conversions</span>
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {affiliate.total_conversions}
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <DollarSign className="h-4 w-4" />
                  <span className="text-xs font-medium uppercase">Revenue</span>
                </div>
                <p className="text-2xl font-bold text-slate-900">
                  {formatCurrency(affiliate.total_revenue)}
                </p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <User className="h-4 w-4" />
                  <span className="text-xs font-medium uppercase">Commission</span>
                </div>
                <p className="text-2xl font-bold text-success-600">
                  {formatCurrency(affiliate.total_commission)}
                </p>
              </div>
            </div>

            {/* Sub-affiliates (Tier 1 only) */}
            {affiliate.tier_level === 1 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Sub-affiliates ({relatedSubAffiliates.length})
                  </CardTitle>
                  <CardDescription>
                    Affiliates referred by {affiliate.user.full_name}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {relatedSubAffiliates.length > 0 ? (
                    <div className="space-y-3">
                      {relatedSubAffiliates.map((sub) => (
                        <div
                          key={sub.id}
                          className="flex items-center gap-4 p-3 bg-slate-50 rounded-lg"
                        >
                          <img
                            className="h-10 w-10 rounded-full bg-slate-200"
                            src={sub.user.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${sub.id}`}
                            alt={sub.user.full_name}
                          />
                          <div className="flex-1">
                            <p className="font-medium text-slate-900">{sub.user.full_name}</p>
                            <p className="text-sm text-slate-500">{sub.user.email}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm font-medium text-slate-900">
                              {formatCurrency(sub.total_commission)}
                            </p>
                            <p className="text-xs text-slate-500">commission earned</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-slate-500">
                      No sub-affiliates yet
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Recent Conversions */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Recent Conversions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Order</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Amount</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Commission</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Status</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {conversions.map((conv) => (
                        <tr key={conv.id}>
                          <td className="px-4 py-3 text-sm font-medium text-slate-900">{conv.order_id}</td>
                          <td className="px-4 py-3 text-sm text-slate-600">{formatCurrency(conv.amount)}</td>
                          <td className="px-4 py-3 text-sm text-success-600 font-medium">
                            {formatCurrency(conv.commission)}
                          </td>
                          <td className="px-4 py-3">
                            <ConversionStatusBadge status={conv.status} />
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-500">{formatDate(conv.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Payout History */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Payout History
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Amount</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Status</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Requested</th>
                        <th className="px-4 py-2 text-left text-xs font-medium text-slate-500">Completed</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {payouts.map((payout) => (
                        <tr key={payout.id}>
                          <td className="px-4 py-3 text-sm font-medium text-slate-900">
                            {formatCurrency(payout.amount)}
                          </td>
                          <td className="px-4 py-3">
                            <PayoutStatusBadge status={payout.status} />
                          </td>
                          <td className="px-4 py-3 text-sm text-slate-500">{formatDate(payout.created_at)}</td>
                          <td className="px-4 py-3 text-sm text-slate-500">
                            {payout.completed_at ? formatDate(payout.completed_at) : "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            {/* Footer Actions */}
            <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
              <Button variant="secondary" onClick={onClose}>
                Close
              </Button>
              <Button variant="primary">Edit Affiliate</Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Conversion Status Badge
function ConversionStatusBadge({ status }: { status: "pending" | "approved" | "rejected" }) {
  const styles = {
    pending: "bg-warning-100 text-warning-700",
    approved: "bg-success-100 text-success-700",
    rejected: "bg-danger-100 text-danger-700",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
        styles[status]
      )}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

// Payout Status Badge
function PayoutStatusBadge({ status }: { status: "pending" | "completed" | "failed" }) {
  const styles = {
    pending: "bg-warning-100 text-warning-700",
    completed: "bg-success-100 text-success-700",
    failed: "bg-danger-100 text-danger-700",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
        styles[status]
      )}
    >
      {status.charAt(0).toUpperCase() + status.slice(1)}
    </span>
  );
}

export default AffiliatesPage;

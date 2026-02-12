import { useState, useMemo } from "react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn, formatCurrency, formatDateTime } from "@/lib/utils";
import {
  CheckCircle,
  XCircle,
  DollarSign,
  Search,
  Eye,
  TrendingUp,
  Clock,
  User,
  ShoppingCart,
  Calendar,
  AlertCircle,
  X,
} from "lucide-react";

// Types
interface AdminConversion {
  id: number;
  conversion_id: string;
  affiliate: { id: number; full_name: string; tier_level: 1 | 2 };
  parent_affiliate?: { id: number; full_name: string };
  campaign: { id: number; name: string };
  order_id: string;
  order_value: number;
  tier1_commission: number;
  tier2_commission: number;
  total_commission: number;
  status: "pending" | "approved" | "rejected" | "paid";
  conversion_type: "sale" | "lead" | "install" | "signup";
  converted_at: string;
  customer_email?: string;
}

type StatusFilter = "all" | "pending" | "approved" | "rejected" | "paid";

// Mock Data
const mockConversions: AdminConversion[] = [
  {
    id: 1,
    conversion_id: "CONV-2024-001",
    affiliate: { id: 1, full_name: "Nguyen Van A", tier_level: 1 },
    campaign: { id: 1, name: "Summer Sale 2024" },
    order_id: "ORD-789456",
    order_value: 2500000,
    tier1_commission: 250000,
    tier2_commission: 0,
    total_commission: 250000,
    status: "approved",
    conversion_type: "sale",
    converted_at: "2024-01-15T10:30:00Z",
    customer_email: "customer1@example.com",
  },
  {
    id: 2,
    conversion_id: "CONV-2024-002",
    affiliate: { id: 2, full_name: "Tran Thi B", tier_level: 2 },
    parent_affiliate: { id: 1, full_name: "Nguyen Van A" },
    campaign: { id: 1, name: "Summer Sale 2024" },
    order_id: "ORD-789457",
    order_value: 1800000,
    tier1_commission: 180000,
    tier2_commission: 36000,
    total_commission: 216000,
    status: "pending",
    conversion_type: "sale",
    converted_at: "2024-01-15T14:20:00Z",
    customer_email: "customer2@example.com",
  },
  {
    id: 3,
    conversion_id: "CONV-2024-003",
    affiliate: { id: 3, full_name: "Le Van C", tier_level: 1 },
    campaign: { id: 2, name: "Spring Campaign" },
    order_id: "ORD-789458",
    order_value: 3200000,
    tier1_commission: 320000,
    tier2_commission: 0,
    total_commission: 320000,
    status: "paid",
    conversion_type: "sale",
    converted_at: "2024-01-14T09:15:00Z",
    customer_email: "customer3@example.com",
  },
  {
    id: 4,
    conversion_id: "CONV-2024-004",
    affiliate: { id: 4, full_name: "Pham Thi D", tier_level: 2 },
    parent_affiliate: { id: 3, full_name: "Le Van C" },
    campaign: { id: 2, name: "Spring Campaign" },
    order_id: "ORD-789459",
    order_value: 950000,
    tier1_commission: 95000,
    tier2_commission: 19000,
    total_commission: 114000,
    status: "rejected",
    conversion_type: "sale",
    converted_at: "2024-01-13T16:45:00Z",
    customer_email: "customer4@example.com",
  },
  {
    id: 5,
    conversion_id: "CONV-2024-005",
    affiliate: { id: 1, full_name: "Nguyen Van A", tier_level: 1 },
    campaign: { id: 3, name: "New Year Promo" },
    order_id: "ORD-789460",
    order_value: 1500000,
    tier1_commission: 150000,
    tier2_commission: 0,
    total_commission: 150000,
    status: "pending",
    conversion_type: "signup",
    converted_at: "2024-01-16T08:00:00Z",
    customer_email: "customer5@example.com",
  },
  {
    id: 6,
    conversion_id: "CONV-2024-006",
    affiliate: { id: 5, full_name: "Hoang Van E", tier_level: 1 },
    campaign: { id: 1, name: "Summer Sale 2024" },
    order_id: "ORD-789461",
    order_value: 4200000,
    tier1_commission: 420000,
    tier2_commission: 0,
    total_commission: 420000,
    status: "approved",
    conversion_type: "sale",
    converted_at: "2024-01-12T11:30:00Z",
    customer_email: "customer6@example.com",
  },
];

const campaigns = [
  { id: 0, name: "All Campaigns" },
  { id: 1, name: "Summer Sale 2024" },
  { id: 2, name: "Spring Campaign" },
  { id: 3, name: "New Year Promo" },
];

// Status Badge Component
function StatusBadge({ status }: { status: AdminConversion["status"] }) {
  const styles = {
    pending: "bg-warning-100 text-warning-700 border-warning-200",
    approved: "bg-success-100 text-success-700 border-success-200",
    rejected: "bg-danger-100 text-danger-700 border-danger-200",
    paid: "bg-primary-100 text-primary-700 border-primary-200",
  };

  const labels = {
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    paid: "Paid",
  };

  const icons = {
    pending: Clock,
    approved: CheckCircle,
    rejected: XCircle,
    paid: DollarSign,
  };

  const Icon = icons[status];

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border",
        styles[status]
      )}
    >
      <Icon className="h-3.5 w-3.5" />
      {labels[status]}
    </span>
  );
}

// Tier Badge Component
function TierBadge({ tier }: { tier: 1 | 2 }) {
  const styles = {
    1: "bg-primary-100 text-primary-700",
    2: "bg-success-100 text-success-700",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium",
        styles[tier]
      )}
    >
      Tier {tier}
    </span>
  );
}

// Conversion Type Badge
function TypeBadge({ type }: { type: AdminConversion["conversion_type"] }) {
  const styles = {
    sale: "bg-blue-100 text-blue-700",
    lead: "bg-purple-100 text-purple-700",
    install: "bg-orange-100 text-orange-700",
    signup: "bg-teal-100 text-teal-700",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-0.5 rounded text-xs font-medium capitalize",
        styles[type]
      )}
    >
      {type}
    </span>
  );
}

// Summary Card Component
function SummaryCard({
  title,
  value,
  subtitle,
  icon,
  variant = "default",
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ReactNode;
  variant?: "default" | "warning" | "success" | "primary";
}) {
  const iconStyles = {
    default: "bg-slate-100 text-slate-600",
    warning: "bg-warning-100 text-warning-600",
    success: "bg-success-100 text-success-600",
    primary: "bg-primary-100 text-primary-600",
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm font-medium text-slate-600">{title}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
            {subtitle && <p className="mt-1 text-xs text-slate-500">{subtitle}</p>}
          </div>
          <div
            className={cn(
              "h-10 w-10 rounded-lg flex items-center justify-center",
              iconStyles[variant]
            )}
          >
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Detail Modal Component
function ConversionDetailModal({
  conversion,
  isOpen,
  onClose,
  onApprove,
  onReject,
}: {
  conversion: AdminConversion | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (id: number) => void;
  onReject: (id: number) => void;
}) {
  if (!isOpen || !conversion) return null;

  const statusSteps = [
    { key: "pending", label: "Pending", icon: Clock },
    { key: "approved", label: "Approved", icon: CheckCircle },
    { key: "paid", label: "Paid", icon: DollarSign },
  ];

  const currentStepIndex = statusSteps.findIndex(
    (s) => s.key === conversion.status
  );
  const isRejected = conversion.status === "rejected";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Conversion Details
            </h2>
            <p className="text-sm text-slate-500">{conversion.conversion_id}</p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-slate-100 transition-colors"
          >
            <X className="h-5 w-5 text-slate-500" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-6">
          {/* Status Timeline */}
          <div className={cn("p-4 rounded-lg", isRejected ? "bg-danger-50" : "bg-slate-50")}>
            <h3 className="text-sm font-medium text-slate-700 mb-4">
              Status Timeline
            </h3>
            {isRejected ? (
              <div className="flex items-center gap-3 text-danger-700">
                <XCircle className="h-5 w-5" />
                <span className="font-medium">Rejected</span>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                {statusSteps.map((step, index) => {
                  const Icon = step.icon;
                  const isActive = index <= currentStepIndex;
                  const isCurrent = index === currentStepIndex;

                  return (
                    <div key={step.key} className="flex items-center">
                      <div
                        className={cn(
                          "flex items-center gap-2 px-3 py-2 rounded-lg",
                          isActive
                            ? isCurrent
                              ? "bg-primary-100 text-primary-700"
                              : "bg-success-100 text-success-700"
                            : "bg-slate-200 text-slate-400"
                        )}
                      >
                        <Icon className="h-4 w-4" />
                        <span className="text-sm font-medium">{step.label}</span>
                      </div>
                      {index < statusSteps.length - 1 && (
                        <div
                          className={cn(
                            "w-8 h-0.5 mx-1",
                            index < currentStepIndex
                              ? "bg-success-400"
                              : "bg-slate-200"
                          )}
                        />
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-6">
            {/* Conversion Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-slate-900 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-slate-400" />
                Conversion Info
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Type</span>
                  <TypeBadge type={conversion.conversion_type} />
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Date</span>
                  <span className="text-slate-900">
                    {formatDateTime(conversion.converted_at)}
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-slate-500">Status</span>
                  <StatusBadge status={conversion.status} />
                </div>
              </div>
            </div>

            {/* Affiliate Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium text-slate-900 flex items-center gap-2">
                <User className="h-4 w-4 text-slate-400" />
                Affiliate Info
              </h3>
              <div className="p-3 bg-slate-50 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-slate-900">
                    {conversion.affiliate.full_name}
                  </span>
                  <TierBadge tier={conversion.affiliate.tier_level} />
                </div>
                {conversion.parent_affiliate && (
                  <p className="text-xs text-slate-500">
                    Referred by: {conversion.parent_affiliate.full_name}
                  </p>
                )}
              </div>
              <div className="text-sm">
                <span className="text-slate-500">Campaign: </span>
                <span className="text-slate-900">{conversion.campaign.name}</span>
              </div>
            </div>
          </div>

          {/* Order Details */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-slate-900 flex items-center gap-2">
              <ShoppingCart className="h-4 w-4 text-slate-400" />
              Order Details
            </h3>
            <div className="grid grid-cols-2 gap-4 p-4 bg-slate-50 rounded-lg">
              <div>
                <p className="text-xs text-slate-500">Order ID</p>
                <p className="font-medium text-slate-900">{conversion.order_id}</p>
              </div>
              <div>
                <p className="text-xs text-slate-500">Order Value</p>
                <p className="font-medium text-slate-900">
                  {formatCurrency(conversion.order_value)}
                </p>
              </div>
              {conversion.customer_email && (
                <div className="col-span-2">
                  <p className="text-xs text-slate-500">Customer Email</p>
                  <p className="font-medium text-slate-900">
                    {conversion.customer_email}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Commission Breakdown */}
          <div className="space-y-4">
            <h3 className="text-sm font-medium text-slate-900 flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-slate-400" />
              Commission Breakdown
            </h3>
            <div className="p-4 bg-slate-50 rounded-lg space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-slate-600">Tier 1 Commission</span>
                <span className="font-medium text-slate-900">
                  {formatCurrency(conversion.tier1_commission)}
                </span>
              </div>
              {conversion.tier2_commission > 0 && (
                <div className="flex justify-between text-sm">
                  <span className="text-slate-600">Tier 2 Commission</span>
                  <span className="font-medium text-success-600">
                    {formatCurrency(conversion.tier2_commission)}
                  </span>
                </div>
              )}
              <div className="pt-3 border-t border-slate-200 flex justify-between">
                <span className="font-medium text-slate-900">Total Commission</span>
                <span className="font-bold text-primary-600">
                  {formatCurrency(conversion.total_commission)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        {conversion.status === "pending" && (
          <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-100 bg-slate-50">
            <Button variant="danger" onClick={() => onReject(conversion.id)}>
              <XCircle className="h-4 w-4 mr-2" />
              Reject
            </Button>
            <Button variant="success" onClick={() => onApprove(conversion.id)}>
              <CheckCircle className="h-4 w-4 mr-2" />
              Approve
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

// Main Component
export function ConversionsPage() {
  const [conversions, setConversions] = useState<AdminConversion[]>(mockConversions);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [campaignFilter, setCampaignFilter] = useState<number>(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [selectedConversion, setSelectedConversion] = useState<AdminConversion | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Filter conversions
  const filteredConversions = useMemo(() => {
    return conversions.filter((conv) => {
      // Status filter
      if (statusFilter !== "all" && conv.status !== statusFilter) return false;

      // Campaign filter
      if (campaignFilter !== 0 && conv.campaign.id !== campaignFilter) return false;

      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesAffiliate = conv.affiliate.full_name.toLowerCase().includes(query);
        const matchesOrderId = conv.order_id.toLowerCase().includes(query);
        const matchesConvId = conv.conversion_id.toLowerCase().includes(query);
        if (!matchesAffiliate && !matchesOrderId && !matchesConvId) return false;
      }

      // Date range filter
      if (dateFrom && new Date(conv.converted_at) < new Date(dateFrom)) return false;
      if (dateTo && new Date(conv.converted_at) > new Date(dateTo + "T23:59:59")) return false;

      return true;
    });
  }, [conversions, statusFilter, campaignFilter, searchQuery, dateFrom, dateTo]);

  // Calculate summary stats
  const stats = useMemo(() => {
    const total = filteredConversions.length;
    const pending = filteredConversions.filter((c) => c.status === "pending").length;
    const revenue = filteredConversions.reduce((sum, c) => sum + c.order_value, 0);
    const commission = filteredConversions.reduce((sum, c) => sum + c.total_commission, 0);
    return { total, pending, revenue, commission };
  }, [filteredConversions]);

  // Handle approve
  const handleApprove = (id: number) => {
    setConversions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "approved" } : c))
    );
    setIsModalOpen(false);
  };

  // Handle reject
  const handleReject = (id: number) => {
    setConversions((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "rejected" } : c))
    );
    setIsModalOpen(false);
  };

  // Open detail modal
  const openDetail = (conversion: AdminConversion) => {
    setSelectedConversion(conversion);
    setIsModalOpen(true);
  };

  const statusTabs: { key: StatusFilter; label: string }[] = [
    { key: "all", label: "All" },
    { key: "pending", label: "Pending" },
    { key: "approved", label: "Approved" },
    { key: "rejected", label: "Rejected" },
    { key: "paid", label: "Paid" },
  ];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Conversions</h1>
        <p className="text-slate-600 mt-1">
          Manage affiliate conversions and commissions
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <SummaryCard
          title="Total Conversions"
          value={stats.total.toString()}
          icon={<TrendingUp className="h-5 w-5" />}
          variant="default"
        />
        <SummaryCard
          title="Pending Approval"
          value={stats.pending.toString()}
          subtitle="Needs review"
          icon={<Clock className="h-5 w-5" />}
          variant="warning"
        />
        <SummaryCard
          title="Total Revenue"
          value={formatCurrency(stats.revenue)}
          icon={<DollarSign className="h-5 w-5" />}
          variant="success"
        />
        <SummaryCard
          title="Total Commission"
          value={formatCurrency(stats.commission)}
          icon={<DollarSign className="h-5 w-5" />}
          variant="primary"
        />
      </div>

      {/* Filter Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Status Tabs */}
            <div className="flex flex-wrap gap-2">
              {statusTabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setStatusFilter(tab.key)}
                  className={cn(
                    "px-4 py-2 rounded-lg text-sm font-medium transition-colors",
                    statusFilter === tab.key
                      ? "bg-primary-600 text-white"
                      : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                  )}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex-1" />

            {/* Campaign Filter */}
            <select
              value={campaignFilter}
              onChange={(e) => setCampaignFilter(Number(e.target.value))}
              className="px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {campaigns.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>

            {/* Date Range */}
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-slate-400" />
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="From"
              />
              <span className="text-slate-400">-</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                className="px-3 py-2 rounded-lg border border-slate-200 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500"
                placeholder="To"
              />
            </div>

            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search affiliate or order ID..."
                className="pl-10 pr-4 py-2 rounded-lg border border-slate-200 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-primary-500 w-full lg:w-64"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Table */}
      <Card>
        <CardHeader>
          <CardTitle>Conversions List</CardTitle>
          <CardDescription>
            Showing {filteredConversions.length} conversion
            {filteredConversions.length !== 1 ? "s" : ""}
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Conversion ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Affiliate
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Campaign
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Order ID
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Order Value
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Commission
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-3 text-center text-xs font-medium text-slate-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredConversions.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="px-6 py-12 text-center">
                      <AlertCircle className="h-12 w-12 mx-auto mb-4 text-slate-300" />
                      <p className="text-slate-500">No conversions found</p>
                      <p className="text-sm text-slate-400 mt-1">
                        Try adjusting your filters
                      </p>
                    </td>
                  </tr>
                ) : (
                  filteredConversions.map((conv) => (
                    <tr key={conv.id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-slate-900">
                            {conv.conversion_id}
                          </span>
                          <TypeBadge type={conv.conversion_type} />
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div>
                          <p className="text-sm font-medium text-slate-900">
                            {conv.affiliate.full_name}
                          </p>
                          <div className="flex items-center gap-2 mt-1">
                            <TierBadge tier={conv.affiliate.tier_level} />
                            {conv.parent_affiliate && (
                              <span className="text-xs text-slate-400">
                                via {conv.parent_affiliate.full_name}
                              </span>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-slate-600">
                          {conv.campaign.name}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-slate-900">
                          {conv.order_id}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <span className="text-sm text-slate-900">
                          {formatCurrency(conv.order_value)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div>
                          <span className="text-sm font-medium text-slate-900">
                            {formatCurrency(conv.total_commission)}
                          </span>
                          {conv.tier2_commission > 0 && (
                            <p className="text-xs text-slate-400 mt-0.5">
                              T1: {formatCurrency(conv.tier1_commission)} + T2:{" "}
                              {formatCurrency(conv.tier2_commission)}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <StatusBadge status={conv.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-slate-500">
                          {formatDateTime(conv.converted_at)}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => openDetail(conv)}
                            leftIcon={<Eye className="h-4 w-4" />}
                          >
                            View
                          </Button>
                          {conv.status === "pending" && (
                            <>
                              <Button
                                variant="success"
                                size="sm"
                                onClick={() => handleApprove(conv.id)}
                                leftIcon={<CheckCircle className="h-4 w-4" />}
                              />
                              <Button
                                variant="danger"
                                size="sm"
                                onClick={() => handleReject(conv.id)}
                                leftIcon={<XCircle className="h-4 w-4" />}
                              />
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Detail Modal */}
      <ConversionDetailModal
        conversion={selectedConversion}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
}

export default ConversionsPage;

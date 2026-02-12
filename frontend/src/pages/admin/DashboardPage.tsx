import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn, formatCurrency, formatDate } from "@/lib/utils";
import {
  Users,
  Target,
  DollarSign,
  Wallet,
  TrendingUp,
  TrendingDown,
  ArrowRight,
  Loader2,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// ============================================================================
// Types
// ============================================================================

interface Stats {
  total_affiliates: number;
  total_affiliates_change: number;
  active_campaigns: number;
  today_revenue: number;
  today_revenue_change: number;
  pending_payouts: number;
}

interface ChartDataPoint {
  date: string;
  revenue: number;
  tier1_conversions: number;
  tier2_conversions: number;
}

interface Conversion {
  id: number;
  affiliate_name: string;
  campaign: string;
  type: "sale" | "lead" | "click";
  value: number;
  commission: number;
  status: "pending" | "approved" | "rejected" | "paid";
  date: string;
}

// ============================================================================
// Mock Data
// ============================================================================

const stats: Stats = {
  total_affiliates: 156,
  total_affiliates_change: 12,
  active_campaigns: 8,
  today_revenue: 2450000,
  today_revenue_change: 18.5,
  pending_payouts: 12500000,
};

// Generate 30 days of chart data
const generateChartData = (): ChartDataPoint[] => {
  const data: ChartDataPoint[] = [];
  const today = new Date();

  for (let i = 29; i >= 0; i--) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);

    data.push({
      date: date.toISOString().split("T")[0],
      revenue: Math.floor(Math.random() * 2000000) + 1000000,
      tier1_conversions: Math.floor(Math.random() * 50) + 20,
      tier2_conversions: Math.floor(Math.random() * 20) + 5,
    });
  }

  return data;
};

const chartData = generateChartData();

const recentConversions: Conversion[] = [
  {
    id: 1,
    affiliate_name: "Nguyễn Văn A",
    campaign: "Summer Sale",
    type: "sale",
    value: 500000,
    commission: 100000,
    status: "approved",
    date: "2024-01-15",
  },
  {
    id: 2,
    affiliate_name: "Trần Thị B",
    campaign: "New Year Promo",
    type: "sale",
    value: 1200000,
    commission: 240000,
    status: "pending",
    date: "2024-01-14",
  },
  {
    id: 3,
    affiliate_name: "Lê Văn C",
    campaign: "Flash Deal",
    type: "lead",
    value: 0,
    commission: 50000,
    status: "paid",
    date: "2024-01-14",
  },
  {
    id: 4,
    affiliate_name: "Phạm Thị D",
    campaign: "Summer Sale",
    type: "sale",
    value: 800000,
    commission: 160000,
    status: "rejected",
    date: "2024-01-13",
  },
  {
    id: 5,
    affiliate_name: "Hoàng Văn E",
    campaign: "Member Exclusive",
    type: "sale",
    value: 2500000,
    commission: 500000,
    status: "approved",
    date: "2024-01-13",
  },
  {
    id: 6,
    affiliate_name: "Ngô Thị F",
    campaign: "New Year Promo",
    type: "lead",
    value: 0,
    commission: 30000,
    status: "pending",
    date: "2024-01-12",
  },
  {
    id: 7,
    affiliate_name: "Đỗ Văn G",
    campaign: "Flash Deal",
    type: "sale",
    value: 600000,
    commission: 120000,
    status: "paid",
    date: "2024-01-12",
  },
  {
    id: 8,
    affiliate_name: "Vũ Thị H",
    campaign: "Summer Sale",
    type: "sale",
    value: 1500000,
    commission: 300000,
    status: "approved",
    date: "2024-01-11",
  },
  {
    id: 9,
    affiliate_name: "Bùi Văn I",
    campaign: "Member Exclusive",
    type: "sale",
    value: 950000,
    commission: 190000,
    status: "pending",
    date: "2024-01-11",
  },
  {
    id: 10,
    affiliate_name: "Lý Thị K",
    campaign: "Flash Deal",
    type: "lead",
    value: 0,
    commission: 45000,
    status: "approved",
    date: "2024-01-10",
  },
];

// ============================================================================
// Component
// ============================================================================

export function DashboardPage() {
  const isLoading = false; // Simulated loading state

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Dashboard</h1>
          <p className="text-slate-600 mt-1">
            Overview of your affiliate network
          </p>
        </div>
        <Button variant="secondary" leftIcon={<ArrowRight className="h-4 w-4" />}>
          View Reports
        </Button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard
          title="Total Affiliates"
          value={stats.total_affiliates.toLocaleString()}
          icon={<Users className="h-5 w-5 text-indigo-600" />}
          trend={`+${stats.total_affiliates_change}`}
          trendUp={true}
          trendLabel="this month"
          iconBg="bg-indigo-50"
        />
        <KPICard
          title="Active Campaigns"
          value={stats.active_campaigns.toString()}
          icon={<Target className="h-5 w-5 text-sky-600" />}
          trend="Running"
          trendUp={true}
          trendLabel="all active"
          iconBg="bg-sky-50"
          hideTrendIndicator
        />
        <KPICard
          title="Today's Revenue"
          value={formatCurrency(stats.today_revenue)}
          icon={<DollarSign className="h-5 w-5 text-emerald-600" />}
          trend={`+${stats.today_revenue_change}%`}
          trendUp={true}
          trendLabel="vs yesterday"
          iconBg="bg-emerald-50"
        />
        <KPICard
          title="Pending Payouts"
          value={formatCurrency(stats.pending_payouts)}
          icon={<Wallet className="h-5 w-5 text-amber-600" />}
          trend="Needs action"
          trendUp={false}
          trendLabel="review now"
          iconBg="bg-amber-50"
          hideTrendIndicator
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Revenue Trend Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Revenue Trend (30 Days)</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(date) =>
                      new Date(date).toLocaleDateString("vi-VN", {
                        day: "numeric",
                        month: "short",
                      })
                    }
                    stroke="#64748b"
                    fontSize={12}
                  />
                  <YAxis
                    tickFormatter={(value) =>
                      `${(value / 1000000).toFixed(1)}M`
                    }
                    stroke="#64748b"
                    fontSize={12}
                  />
                  <Tooltip
                    formatter={(value: number) => formatCurrency(value)}
                    labelFormatter={(label) => formatDate(label)}
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                  <Line
                    type="monotone"
                    dataKey="revenue"
                    stroke="#4f46e5"
                    strokeWidth={2}
                    dot={false}
                    activeDot={{ r: 6 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Conversions by Tier Chart */}
        <Card>
          <CardHeader>
            <CardTitle>Conversions by Tier</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[300px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis
                    dataKey="date"
                    tickFormatter={(date) =>
                      new Date(date).toLocaleDateString("vi-VN", {
                        day: "numeric",
                        month: "short",
                      })
                    }
                    stroke="#64748b"
                    fontSize={12}
                  />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#fff",
                      border: "1px solid #e2e8f0",
                      borderRadius: "8px",
                      boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.1)",
                    }}
                  />
                  <Legend />
                  <Bar
                    dataKey="tier1_conversions"
                    name="Tier 1 (Direct)"
                    fill="#4f46e5"
                    radius={[4, 4, 0, 0]}
                  />
                  <Bar
                    dataKey="tier2_conversions"
                    name="Tier 2 (Sub-affiliates)"
                    fill="#10b981"
                    radius={[4, 4, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Conversions Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Recent Conversions</CardTitle>
            <Button variant="ghost" size="sm">
              View All
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50">
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">
                    Affiliate
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">
                    Campaign
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">
                    Type
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-slate-600">
                    Value
                  </th>
                  <th className="text-right py-3 px-4 text-sm font-semibold text-slate-600">
                    Commission
                  </th>
                  <th className="text-center py-3 px-4 text-sm font-semibold text-slate-600">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 text-sm font-semibold text-slate-600">
                    Date
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentConversions.map((conversion) => (
                  <tr
                    key={conversion.id}
                    className="hover:bg-slate-50 transition-colors"
                  >
                    <td className="py-3 px-4 text-sm text-slate-900 font-medium">
                      {conversion.affiliate_name}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600">
                      {conversion.campaign}
                    </td>
                    <td className="py-3 px-4 text-sm">
                      <span
                        className={cn(
                          "inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium",
                          conversion.type === "sale" &&
                            "bg-purple-50 text-purple-700",
                          conversion.type === "lead" &&
                            "bg-blue-50 text-blue-700",
                          conversion.type === "click" &&
                            "bg-gray-100 text-gray-700"
                        )}
                      >
                        {conversion.type.charAt(0).toUpperCase() +
                          conversion.type.slice(1)}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-600 text-right">
                      {conversion.value > 0
                        ? formatCurrency(conversion.value)
                        : "-"}
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-900 font-medium text-right">
                      {formatCurrency(conversion.commission)}
                    </td>
                    <td className="py-3 px-4 text-center">
                      <StatusBadge status={conversion.status} />
                    </td>
                    <td className="py-3 px-4 text-sm text-slate-500">
                      {formatDate(conversion.date)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// ============================================================================
// Sub-components
// ============================================================================

interface KPICardProps {
  title: string;
  value: string;
  icon: React.ReactNode;
  trend: string;
  trendUp: boolean;
  trendLabel: string;
  iconBg: string;
  hideTrendIndicator?: boolean;
}

function KPICard({
  title,
  value,
  icon,
  trend,
  trendUp,
  trendLabel,
  iconBg,
  hideTrendIndicator = false,
}: KPICardProps) {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-600">{title}</p>
            <p className="mt-2 text-2xl font-bold text-slate-900">{value}</p>
          </div>
          <div
            className={cn(
              "h-12 w-12 rounded-xl flex items-center justify-center",
              iconBg
            )}
          >
            {icon}
          </div>
        </div>
        <div className="mt-4 flex items-center text-sm">
          {!hideTrendIndicator && (
            <span
              className={cn(
                "flex items-center font-medium",
                trendUp ? "text-emerald-600" : "text-red-600"
              )}
            >
              {trendUp ? (
                <TrendingUp className="h-4 w-4 mr-1" />
              ) : (
                <TrendingDown className="h-4 w-4 mr-1" />
              )}
              {trend}
            </span>
          )}
          {hideTrendIndicator && (
            <span
              className={cn(
                "font-medium",
                trendUp ? "text-emerald-600" : "text-amber-600"
              )}
            >
              {trend}
            </span>
          )}
          <span className="ml-2 text-slate-500">{trendLabel}</span>
        </div>
      </CardContent>
    </Card>
  );
}

interface StatusBadgeProps {
  status: Conversion["status"];
}

function StatusBadge({ status }: StatusBadgeProps) {
  const statusStyles = {
    pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
    approved: "bg-green-50 text-green-700 border-green-200",
    rejected: "bg-red-50 text-red-700 border-red-200",
    paid: "bg-blue-50 text-blue-700 border-blue-200",
  };

  const statusLabels = {
    pending: "Pending",
    approved: "Approved",
    rejected: "Rejected",
    paid: "Paid",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border",
        statusStyles[status]
      )}
    >
      {statusLabels[status]}
    </span>
  );
}

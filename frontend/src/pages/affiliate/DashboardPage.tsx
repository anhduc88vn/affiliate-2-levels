import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { cn, formatCurrency } from "@/lib/utils";
import { TrendingUp, Users, MousePointer, DollarSign, Loader2 } from "lucide-react";
import { useDashboardStats } from "@/hooks/useDashboard";

export function DashboardPage() {
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  const overview = stats?.overview;
  const earnings = stats?.earnings;
  const tierBreakdown = stats?.tier_breakdown;
  const balance = stats?.balance;

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
        <p className="text-slate-600 mt-1">
          Tổng quan về hiệu suất affiliate của bạn
        </p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Tổng Clicks"
          value={overview?.total_clicks?.toLocaleString() || "0"}
          icon={<MousePointer className="h-5 w-5 text-primary-600" />}
          trend="+12%"
          trendUp={true}
        />
        <StatCard
          title="Conversions"
          value={overview?.total_conversions?.toLocaleString() || "0"}
          icon={<TrendingUp className="h-5 w-5 text-success-600" />}
          trend="+8%"
          trendUp={true}
        />
        <StatCard
          title="Tỷ lệ chuyển đổi"
          value={`${overview?.conversion_rate?.toFixed(2) || "0.00"}%`}
          icon={<Users className="h-5 w-5 text-warning-600" />}
          trend="-2%"
          trendUp={false}
        />
        <StatCard
          title="Tổng doanh thu"
          value={formatCurrency(overview?.total_revenue || 0)}
          icon={<DollarSign className="h-5 w-5 text-success-600" />}
          trend="+15%"
          trendUp={true}
        />
      </div>

      {/* Earnings Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Thu nhập</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-4">
              <EarningItem 
                label="Hôm nay" 
                value={earnings?.today || 0} 
              />
              <EarningItem 
                label="Tuần này" 
                value={earnings?.this_week || 0} 
              />
              <EarningItem 
                label="Tháng này" 
                value={earnings?.this_month || 0} 
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Số dư</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <BalanceItem 
              label="Đang chờ" 
              value={balance?.pending || 0} 
              type="pending" 
            />
            <BalanceItem 
              label="Đã duyệt" 
              value={balance?.approved || 0} 
              type="approved" 
            />
            <BalanceItem 
              label="Có thể rút" 
              value={balance?.available_for_payout || 0} 
              type="available" 
            />
          </CardContent>
        </Card>
      </div>

      {/* Tier Breakdown */}
      {tierBreakdown && (
        <Card>
          <CardHeader>
            <CardTitle>Phân tích thu nhập theo Tier</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <TierCard
                title="Tier 1 (Trực tiếp)"
                clicks={tierBreakdown.tier1?.clicks || 0}
                conversions={tierBreakdown.tier1?.conversions || 0}
                commission={tierBreakdown.tier1?.commission || 0}
                color="primary"
              />
              <TierCard
                title="Tier 2 (Từ Sub-affiliates)"
                subAffiliates={tierBreakdown.tier2?.sub_affiliates || 0}
                clicks={tierBreakdown.tier2?.clicks || 0}
                conversions={tierBreakdown.tier2?.conversions || 0}
                commission={tierBreakdown.tier2?.commission || 0}
                color="success"
              />
            </div>
          </CardContent>
        </Card>
      )}

      {/* Recent Conversions */}
      <Card>
        <CardHeader>
          <CardTitle>Conversions gần đây</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-slate-500">
            Chưa có dữ liệu
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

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
          <span className="ml-2 text-slate-500">so với tháng trước</span>
        </div>
      </CardContent>
    </Card>
  );
}

function EarningItem({ label, value }: { label: string; value: number }) {
  return (
    <div className="text-center p-4 bg-slate-50 rounded-lg">
      <p className="text-sm text-slate-600">{label}</p>
      <p className="mt-1 text-xl font-bold text-slate-900">
        {formatCurrency(value)}
      </p>
    </div>
  );
}

function BalanceItem({
  label,
  value,
  type,
}: {
  label: string;
  value: number;
  type: "pending" | "approved" | "available";
}) {
  const colors = {
    pending: "text-warning-600",
    approved: "text-success-600",
    available: "text-primary-600",
  };

  return (
    <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
      <span className="text-sm text-slate-600">{label}</span>
      <span className={cn("font-semibold", colors[type])}>
        {formatCurrency(value)}
      </span>
    </div>
  );
}

interface TierCardProps {
  title: string;
  subAffiliates?: number;
  clicks: number;
  conversions: number;
  commission: number;
  color: "primary" | "success";
}

function TierCard({ title, subAffiliates, clicks, conversions, commission, color }: TierCardProps) {
  const colorClasses = {
    primary: "bg-primary-50 border-primary-200",
    success: "bg-success-50 border-success-200",
  };

  return (
    <div className={cn("p-4 rounded-lg border", colorClasses[color])}>
      <h3 className="font-semibold text-slate-900 mb-3">{title}</h3>
      <div className="space-y-2 text-sm">
        {subAffiliates !== undefined && (
          <div className="flex justify-between">
            <span className="text-slate-600">Sub-affiliates:</span>
            <span className="font-medium">{subAffiliates}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-slate-600">Clicks:</span>
          <span className="font-medium">{clicks.toLocaleString()}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-slate-600">Conversions:</span>
          <span className="font-medium">{conversions}</span>
        </div>
        <div className="flex justify-between pt-2 border-t border-slate-200">
          <span className="text-slate-600">Hoa hồng:</span>
          <span className={cn("font-bold", color === "primary" ? "text-primary-600" : "text-success-600")}>
            {formatCurrency(commission)}
          </span>
        </div>
      </div>
    </div>
  );
}

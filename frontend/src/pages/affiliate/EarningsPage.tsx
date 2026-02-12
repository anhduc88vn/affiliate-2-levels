import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Loader2 } from "lucide-react";
import { useEarningsBreakdown } from "@/hooks/useEarnings";
import { formatCurrency } from "@/lib/utils";

export function EarningsPage() {
  const { data: breakdown, isLoading } = useEarningsBreakdown();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  const summary = breakdown?.summary;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Thu nhập</h1>
        <p className="text-slate-600 mt-1">Chi tiết thu nhập của bạn</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <SummaryCard
          title="Tier 1 (Trực tiếp)"
          amount={summary?.total_tier1 || 0}
          color="primary"
        />
        <SummaryCard
          title="Tier 2 (Sub-affiliates)"
          amount={summary?.total_tier2 || 0}
          color="success"
        />
        <SummaryCard
          title="Tổng cộng"
          amount={summary?.grand_total || 0}
          color="slate"
          highlight
        />
      </div>

      {/* Detailed Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Chi tiết theo tháng</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-slate-500">
            Dữ liệu đang được cập nhật
          </div>
        </CardContent>
      </Card>

      {/* By Sub-Affiliate */}
      {breakdown?.by_sub_affiliate && breakdown.by_sub_affiliate.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Theo Sub-Affiliate</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="divide-y divide-slate-100">
              {breakdown.by_sub_affiliate.map((sub) => (
                <div
                  key={sub.affiliate_id}
                  className="py-3 flex items-center justify-between"
                >
                  <span className="font-medium text-slate-900">
                    {sub.full_name}
                  </span>
                  <div className="text-right">
                    <span className="text-sm text-slate-500">
                      {sub.conversions} conversions
                    </span>
                    <p className="font-semibold text-success-600">
                      {formatCurrency(sub.commission_generated)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

interface SummaryCardProps {
  title: string;
  amount: number;
  color: "primary" | "success" | "slate";
  highlight?: boolean;
}

function SummaryCard({ title, amount, color, highlight }: SummaryCardProps) {
  const colorClasses = {
    primary: "bg-primary-50 border-primary-200",
    success: "bg-success-50 border-success-200",
    slate: "bg-slate-50 border-slate-200",
  };

  const amountClasses = {
    primary: "text-primary-600",
    success: "text-success-600",
    slate: "text-slate-900",
  };

  return (
    <div
      className={`p-6 rounded-xl border ${colorClasses[color]} ${
        highlight ? "ring-2 ring-slate-200" : ""
      }`}
    >
      <p className="text-sm text-slate-600">{title}</p>
      <p className={`text-2xl font-bold mt-2 ${amountClasses[color]}`}>
        {formatCurrency(amount)}
      </p>
    </div>
  );
}

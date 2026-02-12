import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { Loader2, Wallet } from "lucide-react";
import { usePayouts, useRequestPayout } from "@/hooks/usePayouts";
import { useDashboardStats } from "@/hooks/useDashboard";
import { formatCurrency, formatDate } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function PayoutsPage() {
  const { data: payouts, isLoading } = usePayouts();
  const { data: stats } = useDashboardStats();
  const requestPayout = useRequestPayout();

  const availableBalance = stats?.balance?.available_for_payout || 0;
  const minPayout = 100000; // 100,000 VND

  const handleRequestPayout = () => {
    if (availableBalance >= minPayout) {
      requestPayout.mutate(availableBalance);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Thanh toán</h1>
        <p className="text-slate-600 mt-1">Yêu cầu và lịch sử thanh toán</p>
      </div>

      {/* Balance Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-primary-100 flex items-center justify-center">
                <Wallet className="h-6 w-6 text-primary-600" />
              </div>
              <div>
                <p className="text-sm text-slate-500">Số dư khả dụng</p>
                <p className="text-2xl font-bold text-slate-900">
                  {formatCurrency(availableBalance)}
                </p>
              </div>
            </div>
            <Button
              onClick={handleRequestPayout}
              disabled={availableBalance < minPayout || requestPayout.isPending}
              isLoading={requestPayout.isPending}
            >
              Yêu cầu thanh toán
            </Button>
          </div>
          {availableBalance < minPayout && (
            <p className="mt-4 text-sm text-warning-600">
              Số dư tối thiểu để rút: {formatCurrency(minPayout)}
            </p>
          )}
        </CardContent>
      </Card>

      {/* Payouts History */}
      <Card>
        <CardHeader>
          <CardTitle>Lịch sử thanh toán</CardTitle>
        </CardHeader>
        <CardContent>
          {!payouts || payouts.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <Wallet className="h-12 w-12 mx-auto mb-4 text-slate-300" />
              <p>Chưa có yêu cầu thanh toán nào</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {payouts.map((payout) => (
                <div
                  key={payout.id}
                  className="py-4 flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-slate-900">
                      {payout.payout_id}
                    </p>
                    <p className="text-sm text-slate-500">
                      {formatDate(payout.requested_at)}
                    </p>
                    <p className="text-xs text-slate-400 mt-1">
                      {payout.conversion_count} conversions
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-slate-900">
                      {formatCurrency(payout.amount)}
                    </p>
                    <span
                      className={cn(
                        "badge text-xs",
                        payout.status === "completed"
                          ? "badge-success"
                          : payout.status === "pending"
                          ? "badge-warning"
                          : "badge-slate"
                      )}
                    >
                      {payout.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

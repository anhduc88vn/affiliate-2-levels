import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Loader2, Users } from "lucide-react";
import { useSubAffiliates } from "@/hooks/useAffiliate";
import { formatDate, formatCurrency } from "@/lib/utils";

export function SubAffiliatesPage() {
  const { data: subAffiliates, isLoading, error } = useSubAffiliates();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin text-primary-600" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-8 text-center">
        <p className="text-danger-600">Không thể tải danh sách sub-affiliates</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Sub-Affiliates</h1>
        <p className="text-slate-600 mt-1">
          Danh sách affiliate mà bạn đã tuyển dụng (Tier 2)
        </p>
      </div>

      {/* Summary Card */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary-100 flex items-center justify-center">
              <Users className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <p className="text-sm text-slate-500">Tổng Sub-Affiliates</p>
              <p className="text-2xl font-bold text-slate-900">
                {subAffiliates?.length || 0}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Sub-Affiliates List */}
      <Card>
        <CardHeader>
          <CardTitle>Danh sách Sub-Affiliates</CardTitle>
        </CardHeader>
        <CardContent>
          {!subAffiliates || subAffiliates.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <Users className="h-12 w-12 mx-auto mb-4 text-slate-300" />
              <p>Bạn chưa có sub-affiliate nào</p>
              <p className="text-sm mt-1">
                Chia sẻ link giới thiệu của bạn để tuyển dụng thêm
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {subAffiliates.map((sub) => (
                <div
                  key={sub.id}
                  className="py-4 flex items-center justify-between"
                >
                  <div>
                    <p className="font-medium text-slate-900">{sub.full_name}</p>
                    <p className="text-sm text-slate-500">{sub.email}</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Tham gia: {formatDate(sub.joined_at)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-slate-500">Hoa hồng tạo ra</p>
                    <p className="font-semibold text-success-600">
                      {formatCurrency(sub.performance.commission_generated_for_parent)}
                    </p>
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

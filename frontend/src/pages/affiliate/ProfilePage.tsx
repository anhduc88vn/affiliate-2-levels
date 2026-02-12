import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Loader2 } from "lucide-react";
import { useProfile } from "@/hooks/useAffiliate";
import { formatCurrency } from "@/lib/utils";

export function ProfilePage() {
  const { data: profile, isLoading } = useProfile();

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
        <h1 className="text-2xl font-bold text-slate-900">Hồ sơ</h1>
        <p className="text-slate-600 mt-1">Quản lý thông tin cá nhân của bạn</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Profile Info */}
        <Card>
          <CardHeader>
            <CardTitle>Thông tin cá nhân</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-500">Họ và tên</p>
                <p className="font-medium text-slate-900">{profile?.user?.full_name}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Email</p>
                <p className="font-medium text-slate-900">{profile?.user?.email}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Số điện thoại</p>
                <p className="font-medium text-slate-900">{profile?.user?.phone || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Mã giới thiệu</p>
                <p className="font-medium text-primary-600">{profile?.referral_code}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Affiliate Info */}
        <Card>
          <CardHeader>
            <CardTitle>Thông tin Affiliate</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-slate-500">Tier</p>
                <p className="font-medium text-slate-900">
                  {profile?.tier_level === 1 ? "Tier 1 (Manager)" : "Tier 2"}
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Trạng thái</p>
                <p className="font-medium text-success-600">Đang hoạt động</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Hoa hồng Tier 1</p>
                <p className="font-medium text-slate-900">{profile?.tier1_commission_rate}%</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Hoa hồng Tier 2</p>
                <p className="font-medium text-slate-900">{profile?.tier2_commission_rate}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Stats */}
        <Card>
          <CardHeader>
            <CardTitle>Thống kê</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-sm text-slate-500">Tổng clicks</p>
                <p className="text-2xl font-bold text-slate-900">{profile?.total_clicks?.toLocaleString()}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-sm text-slate-500">Tổng conversions</p>
                <p className="text-2xl font-bold text-slate-900">{profile?.total_conversions?.toLocaleString()}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-sm text-slate-500">Doanh thu</p>
                <p className="text-2xl font-bold text-slate-900">{formatCurrency(profile?.total_revenue || 0)}</p>
              </div>
              <div className="p-4 bg-slate-50 rounded-lg">
                <p className="text-sm text-slate-500">Hoa hồng</p>
                <p className="text-2xl font-bold text-primary-600">{formatCurrency(profile?.total_commission_tier1 || 0)}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Referral Link */}
        <Card>
          <CardHeader>
            <CardTitle>Link giới thiệu</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="p-4 bg-slate-50 rounded-lg">
              <p className="text-sm text-slate-500 mb-2">Link giới thiệu của bạn</p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={`${window.location.origin}/register?ref=${profile?.referral_code}`}
                  readOnly
                  className="input flex-1"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/register?ref=${profile?.referral_code}`);
                  }}
                  className="px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
                >
                  Copy
                </button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

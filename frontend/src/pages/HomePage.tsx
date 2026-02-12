import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import { Card, CardContent } from "@/components/ui/Card";
import { TrendingUp, Users, DollarSign, Shield } from "lucide-react";

export function HomePage() {
  return (
    <div className="min-h-screen bg-slate-50">
      {/* Hero Section */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="text-center">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-slate-900 tracking-tight">
              Affiliate Marketing
              <span className="block text-primary-600">2-Tier System</span>
            </h1>
            <p className="mt-6 text-lg text-slate-600 max-w-2xl mx-auto">
              Kiếm hoa hồng từ doanh số trực tiếp và từ mạng lưới affiliate 
              mà bạn tuyển dụng. Thu nhập thụ động không giới hạn.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register">
                <Button size="lg">Đăng ký Affiliate</Button>
              </Link>
              <Link to="/login">
                <Button variant="secondary" size="lg">
                  Đăng nhập
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-slate-900">
            Tại sao chọn chúng tôi?
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <FeatureCard
            icon={<TrendingUp className="h-6 w-6 text-primary-600" />}
            title="Hoa hồng cao"
            description="20% cho Tier 1 và 5% cho Tier 2 - Thu nhập không giới hạn"
          />
          <FeatureCard
            icon={<Users className="h-6 w-6 text-primary-600" />}
            title="Mạng lưới 2 tầng"
            description="Tuyển dụng affiliate cấp 2 và nhận hoa hồng từ họ"
          />
          <FeatureCard
            icon={<DollarSign className="h-6 w-6 text-primary-600" />}
            title="Thanh toán tự động"
            description="Tích hợp SePay - Rút tiền nhanh chóng, minh bạch"
          />
          <FeatureCard
            icon={<Shield className="h-6 w-6 text-primary-600" />}
            title="Theo dõi chính xác"
            description="Công nghệ tracking hiện đại, chống gian lận"
          />
        </div>
      </div>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <Card className="h-full">
      <CardContent className="p-6 text-center">
        <div className="h-12 w-12 rounded-xl bg-primary-50 flex items-center justify-center mx-auto mb-4">
          {icon}
        </div>
        <h3 className="text-lg font-semibold text-slate-900 mb-2">{title}</h3>
        <p className="text-sm text-slate-600">{description}</p>
      </CardContent>
    </Card>
  );
}

import { useState } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/Card";
import { Eye, EyeOff } from "lucide-react";
import { useRegister } from "@/hooks/useAuth";

export function RegisterPage() {
  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    password: "",
    referralCode: "",
  });
  const [showPassword, setShowPassword] = useState(false);

  const register = useRegister();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    register.mutate({
      full_name: formData.fullName,
      email: formData.email,
      phone: formData.phone,
      password: formData.password,
      referral_code: formData.referralCode,
    });
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle>Đăng ký Affiliate</CardTitle>
          <CardDescription>
            Tạo tài khoản affiliate để bắt đầu kiếm tiền
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <label className="label" htmlFor="fullName">
                Họ và tên
              </label>
              <input
                id="fullName"
                type="text"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                className="input"
                placeholder="Nguyễn Văn A"
                required
              />
            </div>

            {/* Email */}
            <div>
              <label className="label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                className="input"
                placeholder="you@example.com"
                required
              />
            </div>

            {/* Phone */}
            <div>
              <label className="label" htmlFor="phone">
                Số điện thoại
              </label>
              <input
                id="phone"
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                className="input"
                placeholder="+84 123 456 789"
              />
            </div>

            {/* Password */}
            <div>
              <label className="label" htmlFor="password">
                Mật khẩu
              </label>
              <div className="relative">
                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={(e) =>
                    setFormData({ ...formData, password: e.target.value })
                  }
                  className="input pr-10"
                  placeholder="••••••••"
                  required
                  minLength={8}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </button>
              </div>
              <p className="helper-text">Mật khẩu phải có ít nhất 8 ký tự</p>
            </div>

            {/* Referral Code (optional) */}
            <div>
              <label className="label" htmlFor="referralCode">
                Mã giới thiệu (tùy chọn)
              </label>
              <input
                id="referralCode"
                type="text"
                value={formData.referralCode}
                onChange={(e) =>
                  setFormData({ ...formData, referralCode: e.target.value })
                }
                className="input"
                placeholder="ABC123"
              />
              <p className="helper-text">
                Nếu có mã giới thiệu, bạn sẽ trở thành affiliate cấp 2
              </p>
            </div>

            {/* Error */}
            {register.isError && (
              <div className="p-3 rounded-lg bg-danger-50 text-danger-600 text-sm">
                {register.error?.response?.data?.error?.message || "Đăng ký thất bại"}
              </div>
            )}

            {/* Submit */}
            <Button type="submit" className="w-full" isLoading={register.isPending}>
              Đăng ký
            </Button>

            {/* Links */}
            <div className="text-center text-sm">
              <span className="text-slate-600">Đã có tài khoản? </span>
              <Link
                to="/login"
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                Đăng nhập
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

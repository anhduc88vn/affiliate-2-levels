import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { cn, formatCurrency } from "@/lib/utils";
import { Loader2, CheckCircle, Clock } from "lucide-react";
import { useOrderStatus } from "@/hooks/usePayments";

interface QRCodeDisplayProps {
  orderId: string;
  amount: number;
  qrUrl: string;
  expiresAt: string;
  onPaymentSuccess?: () => void;
}

export function QRCodeDisplay({
  orderId,
  amount,
  qrUrl,
  expiresAt,
  onPaymentSuccess,
}: QRCodeDisplayProps) {
  const [timeLeft, setTimeLeft] = useState(0);
  const [isExpired, setIsExpired] = useState(false);

  // Poll for payment status
  const { data: orderStatus } = useOrderStatus(orderId, !isExpired);

  // Calculate countdown
  useEffect(() => {
    const expiryTime = new Date(expiresAt).getTime();

    const updateTimer = () => {
      const now = Date.now();
      const diff = expiryTime - now;

      if (diff <= 0) {
        setIsExpired(true);
        setTimeLeft(0);
      } else {
        setTimeLeft(Math.floor(diff / 1000));
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);

    return () => clearInterval(interval);
  }, [expiresAt]);

  // Check payment success
  useEffect(() => {
    if (orderStatus?.status === "paid") {
      onPaymentSuccess?.();
    }
  }, [orderStatus, onPaymentSuccess]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (orderStatus?.status === "paid") {
    return (
      <Card className="w-full max-w-md mx-auto border-success-500">
        <CardContent className="flex flex-col items-center py-12">
          <CheckCircle className="h-16 w-16 text-success-500 mb-4" />
          <h3 className="text-xl font-semibold text-slate-900">
            Thanh toán thành công!
          </h3>
          <p className="text-slate-600 mt-2">
            Đơn hàng của bạn đã được xác nhận.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle>Quét mã để thanh toán</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* QR Code */}
        <div className="flex justify-center">
          <div
            className={cn(
              "p-4 rounded-xl border-2 bg-white",
              isExpired
                ? "border-danger-200 opacity-50"
                : "border-slate-200"
            )}
          >
            <img
              src={qrUrl}
              alt="QR Code thanh toán"
              className="w-64 h-64"
            />
          </div>
        </div>

        {/* Payment Info */}
        <div className="text-center space-y-2">
          <p className="text-slate-600">Số tiền thanh toán</p>
          <p className="text-3xl font-bold text-slate-900">
            {formatCurrency(amount)}
          </p>
        </div>

        {/* Instructions */}
        <div className="bg-slate-50 rounded-lg p-4 space-y-2 text-sm">
          <p className="font-medium text-slate-900">Hướng dẫn thanh toán:</p>
          <ol className="list-decimal list-inside space-y-1 text-slate-600">
            <li>Mở ứng dụng ngân hàng trên điện thoại</li>
            <li>Chọn chức năng quét mã QR</li>
            <li>Quét mã ở trên</li>
            <li>Xác nhận thông tin và hoàn tất thanh toán</li>
          </ol>
        </div>

        {/* Countdown */}
        {!isExpired && timeLeft > 0 && (
          <div className="flex items-center justify-center gap-2 text-warning-600">
            <Clock className="h-4 w-4" />
            <span className="text-sm font-medium">
              Mã hết hạn sau: {formatTime(timeLeft)}
            </span>
          </div>
        )}

        {isExpired && (
          <div className="text-center">
            <p className="text-danger-600 mb-4">Mã QR đã hết hạn</p>
            <Button onClick={() => window.location.reload()}>
              Tạo mã mới
            </Button>
          </div>
        )}

        {/* Processing indicator */}
        {!isExpired && (
          <div className="flex items-center justify-center gap-2 text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span className="text-sm">Đang chờ thanh toán...</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

import { useState, useMemo } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import {
  DollarSign,
  CheckCircle,
  Clock,
  XCircle,
  QrCode,
  Download,
  Search,
  Eye,
  Play,
  Check,
  X,
  Calendar,
  Building2,
  User,
  RefreshCw,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

// Types
interface Affiliate {
  id: number;
  full_name: string;
  email: string;
  payout_info?: {
    bank_name: string;
    account_number: string;
    account_holder: string;
  };
}

interface Conversion {
  id: number;
  conversion_id: string;
  amount: number;
  commission: number;
  customer_name: string;
  converted_at: string;
}

interface AdminPayout {
  id: number;
  payout_id: string;
  affiliate: Affiliate;
  amount: number;
  fee: number;
  net_amount: number;
  method: 'sepay' | 'bank_transfer';
  status: 'pending' | 'processing' | 'completed' | 'failed';
  conversion_count: number;
  conversions?: Conversion[];
  qr_code_url?: string;
  requested_at: string;
  processed_at?: string;
  reference_id?: string;
  failure_reason?: string;
}

type PayoutStatus = 'all' | 'pending' | 'processing' | 'completed' | 'failed';

// Mock Data
const mockPayouts: AdminPayout[] = [
  {
    id: 1,
    payout_id: 'PO-2024-0001',
    affiliate: {
      id: 1,
      full_name: 'Nguyen Van A',
      email: 'nguyenvana@example.com',
      payout_info: {
        bank_name: 'Vietcombank',
        account_number: '1234567890',
        account_holder: 'NGUYEN VAN A',
      },
    },
    amount: 2500000,
    fee: 25000,
    net_amount: 2475000,
    method: 'sepay',
    status: 'pending',
    conversion_count: 5,
    conversions: [
      { id: 1, conversion_id: 'CONV-001', amount: 500000, commission: 50000, customer_name: 'Customer 1', converted_at: '2024-01-15T10:30:00Z' },
      { id: 2, conversion_id: 'CONV-002', amount: 750000, commission: 75000, customer_name: 'Customer 2', converted_at: '2024-01-16T14:20:00Z' },
    ],
    requested_at: '2024-02-01T08:00:00Z',
  },
  {
    id: 2,
    payout_id: 'PO-2024-0002',
    affiliate: {
      id: 2,
      full_name: 'Tran Thi B',
      email: 'tranthib@example.com',
      payout_info: {
        bank_name: 'Techcombank',
        account_number: '0987654321',
        account_holder: 'TRAN THI B',
      },
    },
    amount: 5000000,
    fee: 50000,
    net_amount: 4950000,
    method: 'bank_transfer',
    status: 'processing',
    conversion_count: 12,
    requested_at: '2024-02-01T09:30:00Z',
  },
  {
    id: 3,
    payout_id: 'PO-2024-0003',
    affiliate: {
      id: 3,
      full_name: 'Le Van C',
      email: 'levanc@example.com',
      payout_info: {
        bank_name: 'ACB',
        account_number: '1122334455',
        account_holder: 'LE VAN C',
      },
    },
    amount: 1250000,
    fee: 12500,
    net_amount: 1237500,
    method: 'sepay',
    status: 'completed',
    conversion_count: 3,
    qr_code_url: 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=sepay_transfer_123',
    requested_at: '2024-01-28T10:00:00Z',
    processed_at: '2024-01-29T14:30:00Z',
    reference_id: 'REF-2024-0129-001',
  },
  {
    id: 4,
    payout_id: 'PO-2024-0004',
    affiliate: {
      id: 4,
      full_name: 'Pham Thi D',
      email: 'phamthid@example.com',
      payout_info: {
        bank_name: 'BIDV',
        account_number: '5566778899',
        account_holder: 'PHAM THI D',
      },
    },
    amount: 3200000,
    fee: 32000,
    net_amount: 3168000,
    method: 'bank_transfer',
    status: 'failed',
    conversion_count: 7,
    requested_at: '2024-01-25T08:00:00Z',
    failure_reason: 'Invalid account number',
  },
  {
    id: 5,
    payout_id: 'PO-2024-0005',
    affiliate: {
      id: 1,
      full_name: 'Nguyen Van A',
      email: 'nguyenvana@example.com',
      payout_info: {
        bank_name: 'Vietcombank',
        account_number: '1234567890',
        account_holder: 'NGUYEN VAN A',
      },
    },
    amount: 4800000,
    fee: 48000,
    net_amount: 4752000,
    method: 'sepay',
    status: 'completed',
    conversion_count: 9,
    qr_code_url: 'https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=sepay_transfer_456',
    requested_at: '2024-01-20T10:00:00Z',
    processed_at: '2024-01-21T16:45:00Z',
    reference_id: 'REF-2024-0121-002',
  },
  {
    id: 6,
    payout_id: 'PO-2024-0006',
    affiliate: {
      id: 5,
      full_name: 'Hoang Van E',
      email: 'hoangvane@example.com',
      payout_info: {
        bank_name: 'MB Bank',
        account_number: '9988776655',
        account_holder: 'HOANG VAN E',
      },
    },
    amount: 1750000,
    fee: 17500,
    net_amount: 1732500,
    method: 'sepay',
    status: 'pending',
    conversion_count: 4,
    requested_at: '2024-02-02T14:20:00Z',
  },
  {
    id: 7,
    payout_id: 'PO-2024-0007',
    affiliate: {
      id: 2,
      full_name: 'Tran Thi B',
      email: 'tranthib@example.com',
      payout_info: {
        bank_name: 'Techcombank',
        account_number: '0987654321',
        account_holder: 'TRAN THI B',
      },
    },
    amount: 8200000,
    fee: 82000,
    net_amount: 8118000,
    method: 'bank_transfer',
    status: 'completed',
    conversion_count: 18,
    requested_at: '2024-01-15T09:00:00Z',
    processed_at: '2024-01-16T11:20:00Z',
    reference_id: 'REF-2024-0116-003',
  },
  {
    id: 8,
    payout_id: 'PO-2024-0008',
    affiliate: {
      id: 6,
      full_name: 'Do Thi F',
      email: 'dothif@example.com',
    },
    amount: 950000,
    fee: 9500,
    net_amount: 940500,
    method: 'sepay',
    status: 'failed',
    conversion_count: 2,
    requested_at: '2024-01-10T08:30:00Z',
    failure_reason: 'Account not found',
  },
];

// Utility functions
const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    minimumFractionDigits: 0,
  }).format(amount);
};

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
};

const formatDateTime = (dateString: string): string => {
  return new Date(dateString).toLocaleString('vi-VN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
};

// Status Badge Component
const StatusBadge = ({ status }: { status: AdminPayout['status'] }) => {
  const configs = {
    pending: {
      bg: 'bg-warning-100',
      text: 'text-warning-700',
      icon: Clock,
      label: 'Pending',
    },
    processing: {
      bg: 'bg-primary-100',
      text: 'text-primary-700',
      icon: RefreshCw,
      label: 'Processing',
    },
    completed: {
      bg: 'bg-success-100',
      text: 'text-success-700',
      icon: CheckCircle,
      label: 'Completed',
    },
    failed: {
      bg: 'bg-danger-100',
      text: 'text-danger-700',
      icon: XCircle,
      label: 'Failed',
    },
  };

  const config = configs[status];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </span>
  );
};

// Method Badge Component
const MethodBadge = ({ method }: { method: AdminPayout['method'] }) => {
  const configs = {
    sepay: {
      bg: 'bg-purple-100',
      text: 'text-purple-700',
      icon: QrCode,
      label: 'SePay',
    },
    bank_transfer: {
      bg: 'bg-blue-100',
      text: 'text-blue-700',
      icon: Building2,
      label: 'Bank Transfer',
    },
  };

  const config = configs[method];
  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${config.bg} ${config.text}`}
    >
      <Icon className="w-3.5 h-3.5" />
      {config.label}
    </span>
  );
};

// QR Code Modal Component
const QRCodeModal = ({
  isOpen,
  onClose,
  payout,
}: {
  isOpen: boolean;
  onClose: () => void;
  payout: AdminPayout | null;
}) => {
  if (!isOpen || !payout) return null;

  // Generate QR code URL for SePay
  const qrCodeUrl = payout.qr_code_url ||
    `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=SEPA_TRANSFER_${payout.payout_id}_${payout.net_amount}`;

  const handleDownloadQR = () => {
    const link = document.createElement('a');
    link.href = qrCodeUrl;
    link.download = `qrcode-${payout.payout_id}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-slate-900">SePay QR Code</h3>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="text-center mb-6">
          <p className="text-sm text-slate-600 mb-1">Scan to pay</p>
          <p className="text-2xl font-bold text-slate-900">{formatCurrency(payout.net_amount)}</p>
          <p className="text-xs text-slate-500 mt-1">To: {payout.affiliate.full_name}</p>
        </div>

        <div className="bg-white p-4 rounded-lg border-2 border-dashed border-slate-200 mb-6">
          <img
            src={qrCodeUrl}
            alt="SePay QR Code"
            className="w-full max-w-[250px] mx-auto"
          />
        </div>

        <div className="space-y-3">
          <Button
            variant="secondary"
            className="w-full"
            leftIcon={<Download className="w-4 h-4" />}
            onClick={handleDownloadQR}
          >
            Download QR Code
          </Button>
          <Button variant="primary" className="w-full" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

// Payout Detail Modal Component
const PayoutDetailModal = ({
  isOpen,
  onClose,
  payout,
  onStatusChange,
  onGenerateQR,
}: {
  isOpen: boolean;
  onClose: () => void;
  payout: AdminPayout | null;
  onStatusChange: (payoutId: number, newStatus: AdminPayout['status'], referenceId?: string) => void;
  onGenerateQR: (payout: AdminPayout) => void;
}) => {
  const [referenceId, setReferenceId] = useState('');
  const [showConversions, setShowConversions] = useState(false);

  if (!isOpen || !payout) return null;

  const handleMarkComplete = () => {
    onStatusChange(payout.id, 'completed', referenceId || undefined);
    setReferenceId('');
    onClose();
  };

  const handleProcess = () => {
    onStatusChange(payout.id, 'processing');
  };

  const handleGenerateQR = () => {
    onGenerateQR(payout);
  };

  const handleMarkFailed = () => {
    onStatusChange(payout.id, 'failed');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full my-8">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100">
          <div>
            <h3 className="text-lg font-semibold text-slate-900">Payout Details</h3>
            <p className="text-sm text-slate-500">{payout.payout_id}</p>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Status Banner */}
          <div className={`p-4 rounded-lg ${
            payout.status === 'completed' ? 'bg-success-50' :
            payout.status === 'failed' ? 'bg-danger-50' :
            payout.status === 'processing' ? 'bg-primary-50' :
            'bg-warning-50'
          }`}>
            <div className="flex items-center gap-3">
              {payout.status === 'completed' && <CheckCircle className="w-6 h-6 text-success-600" />}
              {payout.status === 'failed' && <XCircle className="w-6 h-6 text-danger-600" />}
              {payout.status === 'processing' && <RefreshCw className="w-6 h-6 text-primary-600 animate-spin" />}
              {payout.status === 'pending' && <Clock className="w-6 h-6 text-warning-600" />}
              <div>
                <p className="font-medium text-slate-900">
                  Status: {payout.status.charAt(0).toUpperCase() + payout.status.slice(1)}
                </p>
                {payout.failure_reason && (
                  <p className="text-sm text-danger-600 mt-1">Reason: {payout.failure_reason}</p>
                )}
                {payout.reference_id && (
                  <p className="text-sm text-slate-600 mt-1">Reference: {payout.reference_id}</p>
                )}
              </div>
            </div>
          </div>

          {/* Affiliate Info */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Affiliate Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-primary-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-slate-900">{payout.affiliate.full_name}</p>
                  <p className="text-sm text-slate-500">{payout.affiliate.email}</p>
                </div>
              </div>

              {payout.affiliate.payout_info && (
                <div className="mt-4 p-4 bg-slate-50 rounded-lg">
                  <p className="text-sm font-medium text-slate-700 mb-2">Payout Details</p>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Bank:</span>
                      <span className="font-medium text-slate-900">{payout.affiliate.payout_info.bank_name}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Account Number:</span>
                      <span className="font-medium text-slate-900 font-mono">{payout.affiliate.payout_info.account_number}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Account Holder:</span>
                      <span className="font-medium text-slate-900">{payout.affiliate.payout_info.account_holder}</span>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Amount Breakdown */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Amount Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="flex justify-between items-center py-2">
                  <span className="text-slate-600">Gross Amount</span>
                  <span className="font-medium text-slate-900">{formatCurrency(payout.amount)}</span>
                </div>
                <div className="flex justify-between items-center py-2 border-b border-slate-100">
                  <span className="text-slate-600">Fee (1%)</span>
                  <span className="font-medium text-danger-600">-{formatCurrency(payout.fee)}</span>
                </div>
                <div className="flex justify-between items-center py-2">
                  <span className="font-semibold text-slate-900">Net Amount</span>
                  <span className="text-xl font-bold text-success-600">{formatCurrency(payout.net_amount)}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Conversions */}
          <Card>
            <CardHeader>
              <button
                onClick={() => setShowConversions(!showConversions)}
                className="flex items-center justify-between w-full"
              >
                <CardTitle className="text-base">Included Conversions ({payout.conversion_count})</CardTitle>
                {showConversions ? <ChevronUp className="w-5 h-5 text-slate-400" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
              </button>
            </CardHeader>
            {showConversions && payout.conversions && (
              <CardContent>
                <div className="space-y-3">
                  {payout.conversions.map((conversion) => (
                    <div key={conversion.id} className="p-3 bg-slate-50 rounded-lg">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-slate-900 text-sm">{conversion.conversion_id}</p>
                          <p className="text-xs text-slate-500">{conversion.customer_name}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-medium text-slate-900 text-sm">{formatCurrency(conversion.commission)}</p>
                          <p className="text-xs text-slate-500">{formatDate(conversion.converted_at)}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            )}
          </Card>

          {/* QR Code (if SePay) */}
          {payout.method === 'sepay' && payout.status !== 'failed' && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <QrCode className="w-4 h-4" />
                  SePay QR Code
                </CardTitle>
              </CardHeader>
              <CardContent>
                {payout.qr_code_url ? (
                  <div className="flex flex-col items-center">
                    <img
                      src={payout.qr_code_url}
                      alt="SePay QR Code"
                      className="w-40 h-40 rounded-lg border border-slate-200"
                    />
                    <p className="text-xs text-slate-500 mt-2">Scan to complete payment</p>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-sm text-slate-500 mb-3">QR code not generated yet</p>
                    <Button
                      variant="secondary"
                      size="sm"
                      leftIcon={<QrCode className="w-4 h-4" />}
                      onClick={handleGenerateQR}
                    >
                      Generate QR Code
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-4 h-4 text-primary-600" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900 text-sm">Requested</p>
                    <p className="text-sm text-slate-500">{formatDateTime(payout.requested_at)}</p>
                  </div>
                </div>
                {payout.processed_at && (
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-full bg-success-100 flex items-center justify-center flex-shrink-0">
                      <CheckCircle className="w-4 h-4 text-success-600" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900 text-sm">Processed</p>
                      <p className="text-sm text-slate-500">{formatDateTime(payout.processed_at)}</p>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Action Buttons based on Status */}
          {payout.status === 'pending' && (
            <div className="flex gap-3">
              <Button
                variant="primary"
                className="flex-1"
                leftIcon={<Play className="w-4 h-4" />}
                onClick={handleProcess}
              >
                Start Processing
              </Button>
              <Button
                variant="danger"
                className="flex-1"
                leftIcon={<X className="w-4 h-4" />}
                onClick={handleMarkFailed}
              >
                Mark Failed
              </Button>
            </div>
          )}

          {payout.status === 'processing' && (
            <div className="space-y-4">
              {payout.method === 'sepay' && !payout.qr_code_url && (
                <Button
                  variant="secondary"
                  className="w-full"
                  leftIcon={<QrCode className="w-4 h-4" />}
                  onClick={handleGenerateQR}
                >
                  Generate SePay QR
                </Button>
              )}
              <div className="space-y-3">
                <label className="block text-sm font-medium text-slate-700">
                  Transaction Reference ID
                </label>
                <input
                  type="text"
                  value={referenceId}
                  onChange={(e) => setReferenceId(e.target.value)}
                  placeholder="Enter reference ID"
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                />
              </div>
              <div className="flex gap-3">
                <Button
                  variant="success"
                  className="flex-1"
                  leftIcon={<Check className="w-4 h-4" />}
                  onClick={handleMarkComplete}
                >
                  Mark Complete
                </Button>
                <Button
                  variant="danger"
                  className="flex-1"
                  leftIcon={<X className="w-4 h-4" />}
                  onClick={handleMarkFailed}
                >
                  Mark Failed
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

// Main Payouts Page Component
export default function PayoutsPage() {
  const [activeTab, setActiveTab] = useState<PayoutStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [payouts, setPayouts] = useState<AdminPayout[]>(mockPayouts);
  const [selectedPayout, setSelectedPayout] = useState<AdminPayout | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isQRModalOpen, setIsQRModalOpen] = useState(false);
  const [qrModalPayout, setQrModalPayout] = useState<AdminPayout | null>(null);

  // Filter payouts based on tab and search
  const filteredPayouts = useMemo(() => {
    return payouts.filter((payout) => {
      const matchesTab = activeTab === 'all' || payout.status === activeTab;
      const matchesSearch =
        searchQuery === '' ||
        payout.payout_id.toLowerCase().includes(searchQuery.toLowerCase()) ||
        payout.affiliate.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        payout.affiliate.email.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesTab && matchesSearch;
    });
  }, [payouts, activeTab, searchQuery]);

  // Calculate statistics
  const stats = useMemo(() => {
    const pendingAmount = payouts
      .filter((p) => p.status === 'pending')
      .reduce((sum, p) => sum + p.amount, 0);

    const processedThisMonth = payouts
      .filter((p) => p.status === 'completed' && p.processed_at)
      .reduce((sum, p) => sum + p.amount, 0);

    const pendingCount = payouts.filter((p) => p.status === 'pending').length;

    // Calculate average payout time (in hours)
    const completedPayouts = payouts.filter((p) => p.status === 'completed' && p.processed_at);
    const avgHours = completedPayouts.length > 0
      ? completedPayouts.reduce((sum, p) => {
          const requested = new Date(p.requested_at).getTime();
          const processed = new Date(p.processed_at!).getTime();
          return sum + (processed - requested) / (1000 * 60 * 60);
        }, 0) / completedPayouts.length
      : 0;

    return {
      pendingAmount,
      processedThisMonth,
      pendingCount,
      avgPayoutTime: Math.round(avgHours),
    };
  }, [payouts]);

  // Handle status change
  const handleStatusChange = (payoutId: number, newStatus: AdminPayout['status'], referenceId?: string) => {
    setPayouts((prev) =>
      prev.map((p) => {
        if (p.id === payoutId) {
          return {
            ...p,
            status: newStatus,
            processed_at: newStatus === 'completed' ? new Date().toISOString() : p.processed_at,
            reference_id: referenceId || p.reference_id,
          };
        }
        return p;
      })
    );

    // Update selected payout if open
    if (selectedPayout?.id === payoutId) {
      setSelectedPayout((prev) =>
        prev
          ? {
              ...prev,
              status: newStatus,
              processed_at: newStatus === 'completed' ? new Date().toISOString() : prev.processed_at,
              reference_id: referenceId || prev.reference_id,
            }
          : null
      );
    }
  };

  // Handle generate QR
  const handleGenerateQR = (payout: AdminPayout) => {
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=SEPA_TRANSFER_${payout.payout_id}_${payout.net_amount}`;
    setPayouts((prev) =>
      prev.map((p) => (p.id === payout.id ? { ...p, qr_code_url: qrUrl } : p))
    );
    if (selectedPayout?.id === payout.id) {
      setSelectedPayout((prev) => (prev ? { ...prev, qr_code_url: qrUrl } : null));
    }
  };

  // Handle process batch
  const handleProcessBatch = () => {
    const pendingPayouts = payouts.filter((p) => p.status === 'pending');
    if (pendingPayouts.length === 0) {
      alert('No pending payouts to process');
      return;
    }
    if (confirm(`Process ${pendingPayouts.length} pending payouts?`)) {
      setPayouts((prev) =>
        prev.map((p) => (p.status === 'pending' ? { ...p, status: 'processing' } : p))
      );
    }
  };

  // Open QR modal
  const openQRModal = (payout: AdminPayout) => {
    setQrModalPayout(payout);
    setIsQRModalOpen(true);
  };

  // Tab configuration
  const tabs: { key: PayoutStatus; label: string; count?: number }[] = [
    { key: 'all', label: 'All' },
    { key: 'pending', label: 'Pending', count: payouts.filter((p) => p.status === 'pending').length },
    { key: 'processing', label: 'Processing', count: payouts.filter((p) => p.status === 'processing').length },
    { key: 'completed', label: 'Completed', count: payouts.filter((p) => p.status === 'completed').length },
    { key: 'failed', label: 'Failed', count: payouts.filter((p) => p.status === 'failed').length },
  ];

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Page Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between py-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">Payouts Management</h1>
              <p className="text-sm text-slate-500 mt-1">
                Manage affiliate payouts and track payment status
              </p>
            </div>
            <Button
              variant="primary"
              leftIcon={<Play className="w-4 h-4" />}
              onClick={handleProcessBatch}
            >
              Process Batch
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-warning-100 flex items-center justify-center">
                  <Clock className="w-6 h-6 text-warning-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Pending Amount</p>
                  <p className="text-xl font-bold text-slate-900">{formatCurrency(stats.pendingAmount)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-success-100 flex items-center justify-center">
                  <CheckCircle className="w-6 h-6 text-success-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Processed (This Month)</p>
                  <p className="text-xl font-bold text-slate-900">{formatCurrency(stats.processedThisMonth)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-primary-100 flex items-center justify-center">
                  <DollarSign className="w-6 h-6 text-primary-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Pending Requests</p>
                  <p className="text-xl font-bold text-slate-900">{stats.pendingCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-5">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center">
                  <RefreshCw className="w-6 h-6 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm text-slate-500">Avg. Payout Time</p>
                  <p className="text-xl font-bold text-slate-900">{stats.avgPayoutTime}h</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filter Tabs & Search */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              {/* Tabs */}
              <div className="flex flex-wrap gap-1">
                {tabs.map((tab) => (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === tab.key
                        ? 'bg-primary-100 text-primary-700'
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                  >
                    {tab.label}
                    {tab.count !== undefined && tab.count > 0 && (
                      <span className={`ml-2 px-1.5 py-0.5 rounded text-xs ${
                        activeTab === tab.key ? 'bg-primary-200 text-primary-800' : 'bg-slate-200 text-slate-700'
                      }`}>
                        {tab.count}
                      </span>
                    )}
                  </button>
                ))}
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search payouts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 w-full sm:w-64"
                />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data Table */}
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Payout ID
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Affiliate
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Amount
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Method
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Requested
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Processed
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-semibold text-slate-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {filteredPayouts.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-6 py-12 text-center text-slate-500">
                      <DollarSign className="w-12 h-12 mx-auto mb-3 text-slate-300" />
                      <p className="text-lg font-medium">No payouts found</p>
                      <p className="text-sm">Try adjusting your filters or search query</p>
                    </td>
                  </tr>
                ) : (
                  filteredPayouts.map((payout) => (
                    <tr key={payout.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm font-medium text-slate-900">{payout.payout_id}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-start gap-3">
                          <div className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center flex-shrink-0">
                            <span className="text-xs font-medium text-primary-600">
                              {payout.affiliate.full_name.charAt(0).toUpperCase()}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-medium text-slate-900 truncate">
                              {payout.affiliate.full_name}
                            </p>
                            <p className="text-xs text-slate-500 truncate">{payout.affiliate.email}</p>
                            {payout.affiliate.payout_info && (
                              <p className="text-xs text-slate-400 mt-0.5">
                                {payout.affiliate.payout_info.bank_name} ••••{payout.affiliate.payout_info.account_number.slice(-4)}
                              </p>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className="text-sm font-medium text-slate-900">{formatCurrency(payout.amount)}</p>
                          <p className="text-xs text-slate-500">
                            Fee: {formatCurrency(payout.fee)} → Net: {formatCurrency(payout.net_amount)}
                          </p>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <MethodBadge method={payout.method} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={payout.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-slate-600">{formatDate(payout.requested_at)}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="text-sm text-slate-600">
                          {payout.processed_at ? formatDate(payout.processed_at) : '-'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => {
                              setSelectedPayout(payout);
                              setIsDetailModalOpen(true);
                            }}
                            className="p-1.5 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          {payout.status === 'pending' && (
                            <button
                              onClick={() => handleStatusChange(payout.id, 'processing')}
                              className="p-1.5 text-slate-400 hover:text-success-600 hover:bg-success-50 rounded-lg transition-colors"
                              title="Process"
                            >
                              <Play className="w-4 h-4" />
                            </button>
                          )}
                          {payout.method === 'sepay' && payout.status !== 'failed' && (
                            <button
                              onClick={() => openQRModal(payout)}
                              className="p-1.5 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                              title="Generate QR"
                            >
                              <QrCode className="w-4 h-4" />
                            </button>
                          )}
                          {payout.status === 'processing' && (
                            <button
                              onClick={() => {
                                setSelectedPayout(payout);
                                setIsDetailModalOpen(true);
                              }}
                              className="p-1.5 text-slate-400 hover:text-success-600 hover:bg-success-50 rounded-lg transition-colors"
                              title="Mark Complete"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between">
            <p className="text-sm text-slate-500">
              Showing <span className="font-medium">{filteredPayouts.length}</span> results
            </p>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" disabled>
                Previous
              </Button>
              <Button variant="secondary" size="sm" disabled>
                Next
              </Button>
            </div>
          </div>
        </Card>
      </div>

      {/* Detail Modal */}
      <PayoutDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        payout={selectedPayout}
        onStatusChange={handleStatusChange}
        onGenerateQR={(payout) => {
          handleGenerateQR(payout);
          openQRModal(payout);
        }}
      />

      {/* QR Code Modal */}
      <QRCodeModal
        isOpen={isQRModalOpen}
        onClose={() => setIsQRModalOpen(false)}
        payout={qrModalPayout}
      />
    </div>
  );
}

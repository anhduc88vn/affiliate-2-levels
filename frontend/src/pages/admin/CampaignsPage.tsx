import { useState, useMemo } from "react";
import {
  Plus,
  Edit,
  Trash2,
  Target,
  Calendar,
  Percent,
  Users,
  Cookie,
  MousePointerClick,
  X,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

// Types
interface AdminCampaign {
  id: number;
  name: string;
  description: string;
  status: "active" | "paused" | "ended";
  commission_type: "percentage" | "flat";
  commission_value: number;
  tier2_commission_enabled: boolean;
  tier2_commission_rate: number;
  cookie_duration_days: number;
  attribution_model: "first_click" | "last_click";
  start_date: string;
  end_date?: string;
  stats: {
    affiliate_count: number;
    total_conversions: number;
    total_revenue: number;
  };
}

type CampaignFormData = Omit<AdminCampaign, "id" | "stats">;

// Mock Data
const mockCampaigns: AdminCampaign[] = [
  {
    id: 1,
    name: "Summer Sale 2024",
    description: "Promote our summer collection with exclusive discounts for affiliates.",
    status: "active",
    commission_type: "percentage",
    commission_value: 20,
    tier2_commission_enabled: true,
    tier2_commission_rate: 5,
    cookie_duration_days: 30,
    attribution_model: "last_click",
    start_date: "2024-06-01",
    end_date: "2024-08-31",
    stats: {
      affiliate_count: 156,
      total_conversions: 1243,
      total_revenue: 45680.5,
    },
  },
  {
    id: 2,
    name: "Black Friday Special",
    description: "High-converting Black Friday campaign with boosted commissions.",
    status: "paused",
    commission_type: "percentage",
    commission_value: 25,
    tier2_commission_enabled: true,
    tier2_commission_rate: 7,
    cookie_duration_days: 45,
    attribution_model: "first_click",
    start_date: "2024-11-20",
    end_date: "2024-11-30",
    stats: {
      affiliate_count: 89,
      total_conversions: 567,
      total_revenue: 28940.75,
    },
  },
  {
    id: 3,
    name: "New Year Promotion",
    description: "Start the year strong with our new year affiliate campaign.",
    status: "ended",
    commission_type: "flat",
    commission_value: 50,
    tier2_commission_enabled: false,
    tier2_commission_rate: 0,
    cookie_duration_days: 60,
    attribution_model: "last_click",
    start_date: "2024-01-01",
    end_date: "2024-01-31",
    stats: {
      affiliate_count: 234,
      total_conversions: 1890,
      total_revenue: 94500.0,
    },
  },
  {
    id: 4,
    name: "Spring Collection Launch",
    description: "Promote the latest spring fashion items.",
    status: "active",
    commission_type: "percentage",
    commission_value: 15,
    tier2_commission_enabled: true,
    tier2_commission_rate: 3,
    cookie_duration_days: 30,
    attribution_model: "last_click",
    start_date: "2024-03-01",
    end_date: "2024-05-31",
    stats: {
      affiliate_count: 78,
      total_conversions: 432,
      total_revenue: 15680.25,
    },
  },
  {
    id: 5,
    name: "VIP Affiliate Program",
    description: "Exclusive program for top-performing affiliates.",
    status: "active",
    commission_type: "percentage",
    commission_value: 30,
    tier2_commission_enabled: true,
    tier2_commission_rate: 10,
    cookie_duration_days: 90,
    attribution_model: "first_click",
    start_date: "2024-01-01",
    stats: {
      affiliate_count: 45,
      total_conversions: 892,
      total_revenue: 67890.0,
    },
  },
];

// Status Badge Component
const StatusBadge = ({ status }: { status: AdminCampaign["status"] }) => {
  const styles = {
    active: "bg-success-100 text-success-700 border-success-200",
    paused: "bg-warning-100 text-warning-700 border-warning-200",
    ended: "bg-slate-100 text-slate-600 border-slate-200",
  };

  const labels = {
    active: "Active",
    paused: "Paused",
    ended: "Ended",
  };

  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${styles[status]}`}
    >
      {labels[status]}
    </span>
  );
};

// Campaign Modal Component
interface CampaignModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (campaign: CampaignFormData) => void;
  campaign?: AdminCampaign | null;
}

const CampaignModal = ({
  isOpen,
  onClose,
  onSave,
  campaign,
}: CampaignModalProps) => {
  const [formData, setFormData] = useState<CampaignFormData>({
    name: campaign?.name || "",
    description: campaign?.description || "",
    status: campaign?.status || "active",
    commission_type: campaign?.commission_type || "percentage",
    commission_value: campaign?.commission_value || 20,
    tier2_commission_enabled: campaign?.tier2_commission_enabled ?? true,
    tier2_commission_rate: campaign?.tier2_commission_rate || 5,
    cookie_duration_days: campaign?.cookie_duration_days || 30,
    attribution_model: campaign?.attribution_model || "last_click",
    start_date: campaign?.start_date || new Date().toISOString().split("T")[0],
    end_date: campaign?.end_date || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(formData);
    onClose();
  };

  const handleChange = (
    field: keyof CampaignFormData,
    value: string | number | boolean
  ) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-xl shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
          <h2 className="text-xl font-semibold text-slate-900">
            {campaign ? "Edit Campaign" : "Create Campaign"}
          </h2>
          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Campaign Name <span className="text-danger-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => handleChange("name", e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
              placeholder="Enter campaign name"
            />
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Description
            </label>
            <textarea
              rows={3}
              value={formData.description}
              onChange={(e) => handleChange("description", e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all resize-none"
              placeholder="Describe your campaign..."
            />
          </div>

          {/* Commission Type */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Commission Type
            </label>
            <div className="flex gap-4">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="commission_type"
                  value="percentage"
                  checked={formData.commission_type === "percentage"}
                  onChange={(e) => handleChange("commission_type", e.target.value)}
                  className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-slate-700">Percentage (%)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="commission_type"
                  value="flat"
                  checked={formData.commission_type === "flat"}
                  onChange={(e) => handleChange("commission_type", e.target.value)}
                  className="w-4 h-4 text-primary-600 focus:ring-primary-500"
                />
                <span className="text-sm text-slate-700">Flat Rate ($)</span>
              </label>
            </div>
          </div>

          {/* Commission Value */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Commission Value
            </label>
            <div className="relative">
              <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                {formData.commission_type === "percentage" ? "%" : "$"}
              </span>
              <input
                type="number"
                min="0"
                step={formData.commission_type === "percentage" ? "1" : "0.01"}
                value={formData.commission_value}
                onChange={(e) =>
                  handleChange("commission_value", parseFloat(e.target.value) || 0)
                }
                className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Tier 2 Commission */}
          <div className="space-y-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.tier2_commission_enabled}
                onChange={(e) =>
                  handleChange("tier2_commission_enabled", e.target.checked)
                }
                className="w-4 h-4 text-primary-600 rounded focus:ring-primary-500"
              />
              <span className="text-sm font-medium text-slate-700">
                Enable Tier 2 Commission
              </span>
            </label>

            {formData.tier2_commission_enabled && (
              <div className="pl-6">
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Tier 2 Rate (%)
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
                    %
                  </span>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={formData.tier2_commission_rate}
                    onChange={(e) =>
                      handleChange(
                        "tier2_commission_rate",
                        parseFloat(e.target.value) || 0
                      )
                    }
                    className="w-full pl-8 pr-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
                  />
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Commission earned when referred affiliates make sales
                </p>
              </div>
            )}
          </div>

          {/* Cookie Duration */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Cookie Duration (Days)
            </label>
            <input
              type="number"
              min="1"
              max="365"
              value={formData.cookie_duration_days}
              onChange={(e) =>
                handleChange(
                  "cookie_duration_days",
                  parseInt(e.target.value) || 30
                )
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
            />
          </div>

          {/* Attribution Model */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Attribution Model
            </label>
            <select
              value={formData.attribution_model}
              onChange={(e) => handleChange("attribution_model", e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all bg-white"
            >
              <option value="last_click">Last Click</option>
              <option value="first_click">First Click</option>
            </select>
          </div>

          {/* Date Range */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Start Date <span className="text-danger-500">*</span>
              </label>
              <input
                type="date"
                required
                value={formData.start_date}
                onChange={(e) => handleChange("start_date", e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                End Date <span className="text-slate-400">(Optional)</span>
              </label>
              <input
                type="date"
                value={formData.end_date}
                onChange={(e) => handleChange("end_date", e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all"
              />
            </div>
          </div>

          {/* Status */}
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">
              Status
            </label>
            <select
              value={formData.status}
              onChange={(e) =>
                handleChange("status", e.target.value as AdminCampaign["status"])
              }
              className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition-all bg-white"
            >
              <option value="active">Active</option>
              <option value="paused">Paused</option>
              <option value="ended">Ended</option>
            </select>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 pt-4 border-t border-slate-200">
            <Button type="button" variant="secondary" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit">
              {campaign ? "Save Changes" : "Create Campaign"}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Main Campaigns Page Component
export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<AdminCampaign[]>(mockCampaigns);
  const [statusFilter, setStatusFilter] = useState<
    "all" | "active" | "paused" | "ended"
  >("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<AdminCampaign | null>(
    null
  );

  const filteredCampaigns = useMemo(() => {
    if (statusFilter === "all") return campaigns;
    return campaigns.filter((c) => c.status === statusFilter);
  }, [campaigns, statusFilter]);

  const handleCreate = () => {
    setEditingCampaign(null);
    setIsModalOpen(true);
  };

  const handleEdit = (campaign: AdminCampaign) => {
    setEditingCampaign(campaign);
    setIsModalOpen(true);
  };

  const handleSave = (formData: CampaignFormData) => {
    if (editingCampaign) {
      // Update existing campaign
      setCampaigns((prev) =>
        prev.map((c) =>
          c.id === editingCampaign.id ? { ...c, ...formData } : c
        )
      );
    } else {
      // Create new campaign
      const newCampaign: AdminCampaign = {
        ...formData,
        id: Math.max(...campaigns.map((c) => c.id)) + 1,
        stats: {
          affiliate_count: 0,
          total_conversions: 0,
          total_revenue: 0,
        },
      };
      setCampaigns((prev) => [...prev, newCampaign]);
    }
  };

  const handleDelete = (id: number) => {
    if (confirm("Are you sure you want to delete this campaign?")) {
      setCampaigns((prev) => prev.filter((c) => c.id !== id));
    }
  };

  const handleToggleStatus = (campaign: AdminCampaign) => {
    const newStatus = campaign.status === "active" ? "paused" : "active";
    setCampaigns((prev) =>
      prev.map((c) => (c.id === campaign.id ? { ...c, status: newStatus } : c))
    );
  };

  const formatCommission = (campaign: AdminCampaign) => {
    const base =
      campaign.commission_type === "percentage"
        ? `${campaign.commission_value}%`
        : `$${campaign.commission_value.toFixed(2)}`;

    if (campaign.tier2_commission_enabled) {
      return `${base} + ${campaign.tier2_commission_rate}% Tier 2`;
    }
    return base;
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Campaigns</h1>
            <p className="text-slate-500 mt-1">
              Manage your affiliate marketing campaigns
            </p>
          </div>
          <Button onClick={handleCreate} leftIcon={<Plus className="w-4 h-4" />}>
            Create Campaign
          </Button>
        </div>

        {/* Filter Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { value: "all", label: "All" },
            { value: "active", label: "Active" },
            { value: "paused", label: "Paused" },
            { value: "ended", label: "Ended" },
          ].map((tab) => (
            <button
              key={tab.value}
              onClick={() => setStatusFilter(tab.value as typeof statusFilter)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                statusFilter === tab.value
                  ? "bg-primary-600 text-white"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Campaigns Grid */}
        {filteredCampaigns.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-slate-200">
            <Target className="w-12 h-12 text-slate-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-slate-900 mb-1">
              No campaigns found
            </h3>
            <p className="text-slate-500 mb-4">
              Get started by creating your first campaign
            </p>
            <Button onClick={handleCreate} leftIcon={<Plus className="w-4 h-4" />}>
              Create Campaign
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCampaigns.map((campaign) => (
              <Card key={campaign.id} className="flex flex-col">
                <CardHeader>
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <CardTitle className="text-lg truncate">
                        {campaign.name}
                      </CardTitle>
                      <p className="text-sm text-slate-500 mt-1 line-clamp-2">
                        {campaign.description}
                      </p>
                    </div>
                    <StatusBadge status={campaign.status} />
                  </div>
                </CardHeader>

                <CardContent className="flex-1 space-y-4">
                  {/* Commission */}
                  <div className="flex items-center gap-3 p-3 bg-primary-50 rounded-lg">
                    <Percent className="w-5 h-5 text-primary-600" />
                    <div>
                      <p className="text-xs text-slate-500">Commission</p>
                      <p className="text-sm font-semibold text-primary-700">
                        {formatCommission(campaign)}
                      </p>
                    </div>
                  </div>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex items-center gap-2">
                      <Cookie className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-600">
                        {campaign.cookie_duration_days} days
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <MousePointerClick className="w-4 h-4 text-slate-400" />
                      <span className="text-sm text-slate-600 capitalize">
                        {campaign.attribution_model.replace("_", " ")}
                      </span>
                    </div>
                  </div>

                  {/* Date Range */}
                  <div className="flex items-center gap-2 text-sm text-slate-600">
                    <Calendar className="w-4 h-4 text-slate-400" />
                    <span>
                      {formatDate(campaign.start_date)}
                      {campaign.end_date
                        ? ` - ${formatDate(campaign.end_date)}`
                        : " - Ongoing"}
                    </span>
                  </div>

                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-4 pt-4 border-t border-slate-100">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-slate-400 mb-1">
                        <Users className="w-4 h-4" />
                      </div>
                      <p className="text-lg font-semibold text-slate-900">
                        {campaign.stats.affiliate_count}
                      </p>
                      <p className="text-xs text-slate-500">Affiliates</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-semibold text-slate-900">
                        {campaign.stats.total_conversions}
                      </p>
                      <p className="text-xs text-slate-500">Conversions</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-semibold text-success-600">
                        {formatCurrency(campaign.stats.total_revenue)}
                      </p>
                      <p className="text-xs text-slate-500">Revenue</p>
                    </div>
                  </div>
                </CardContent>

                {/* Actions */}
                <div className="px-6 py-4 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      leftIcon={<Edit className="w-4 h-4" />}
                      onClick={() => handleEdit(campaign)}
                    >
                      Edit
                    </Button>
                    {(campaign.status === "active" ||
                      campaign.status === "paused") && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleStatus(campaign)}
                      >
                        {campaign.status === "active" ? "Pause" : "Activate"}
                      </Button>
                    )}
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-danger-600 hover:text-danger-700 hover:bg-danger-50"
                    leftIcon={<Trash2 className="w-4 h-4" />}
                    onClick={() => handleDelete(campaign.id)}
                  >
                    Delete
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Modal */}
      <CampaignModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        campaign={editingCampaign}
      />
    </div>
  );
}

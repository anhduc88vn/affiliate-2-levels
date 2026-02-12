import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  Settings,
  Bell,
  Shield,
  CreditCard,
  Percent,
  Save,
  Copy,
  Upload,
  Check,
  AlertCircle,
} from "lucide-react";

type TabType = "general" | "commission" | "sepay" | "notifications" | "security";

interface GeneralSettings {
  siteName: string;
  siteLogo: string;
  cookieDuration: number;
  attributionModel: "first_click" | "last_click";
  timezone: string;
}

interface CommissionSettings {
  tier1Rate: number;
  tier2Rate: number;
  minPayoutAmount: number;
  enableTier2: boolean;
  allowCustomRates: boolean;
}

interface SePaySettings {
  accountNumber: string;
  bankCode: string;
  accountHolderName: string;
  webhookUrl: string;
  webhookSecret: string;
}

interface NotificationSettings {
  emailNewAffiliate: boolean;
  emailNewConversion: boolean;
  emailPayoutRequest: boolean;
  emailDailySummary: boolean;
  smsEnabled: boolean;
  smsNewAffiliate: boolean;
  smsPayoutRequest: boolean;
}

interface SecuritySettings {
  maxLoginAttempts: number;
  sessionTimeout: number;
  require2FA: boolean;
  apiRateLimit: number;
}

export function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabType>("general");
  const [isSaving, setIsSaving] = useState(false);
  const [copied, setCopied] = useState(false);

  const [generalSettings, setGeneralSettings] = useState<GeneralSettings>({
    siteName: "Affiliate 2-Tier System",
    siteLogo: "",
    cookieDuration: 30,
    attributionModel: "last_click",
    timezone: "Asia/Ho_Chi_Minh",
  });

  const [commissionSettings, setCommissionSettings] = useState<CommissionSettings>({
    tier1Rate: 10,
    tier2Rate: 5,
    minPayoutAmount: 100000,
    enableTier2: true,
    allowCustomRates: false,
  });

  const [sePaySettings, setSePaySettings] = useState<SePaySettings>({
    accountNumber: "1234567890",
    bankCode: "VCB",
    accountHolderName: "AFFILIATE SYSTEM",
    webhookUrl: "https://api.example.com/webhooks/sepay",
    webhookSecret: "whsec_xxxxxxxxxxxxxxxxxxxx",
  });

  const [notificationSettings, setNotificationSettings] = useState<NotificationSettings>({
    emailNewAffiliate: true,
    emailNewConversion: true,
    emailPayoutRequest: true,
    emailDailySummary: false,
    smsEnabled: false,
    smsNewAffiliate: false,
    smsPayoutRequest: false,
  });

  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>({
    maxLoginAttempts: 5,
    sessionTimeout: 60,
    require2FA: false,
    apiRateLimit: 1000,
  });

  const tabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: "general", label: "General", icon: <Settings className="h-4 w-4" /> },
    { id: "commission", label: "Commission", icon: <Percent className="h-4 w-4" /> },
    { id: "sepay", label: "SePay", icon: <CreditCard className="h-4 w-4" /> },
    { id: "notifications", label: "Notifications", icon: <Bell className="h-4 w-4" /> },
    { id: "security", label: "Security", icon: <Shield className="h-4 w-4" /> },
  ];

  const timezones = [
    { value: "Asia/Ho_Chi_Minh", label: "Asia/Ho Chi Minh (GMT+7)" },
    { value: "Asia/Bangkok", label: "Asia/Bangkok (GMT+7)" },
    { value: "Asia/Singapore", label: "Asia/Singapore (GMT+8)" },
    { value: "Asia/Tokyo", label: "Asia/Tokyo (GMT+9)" },
    { value: "UTC", label: "UTC" },
  ];

  const bankCodes = [
    { value: "VCB", label: "Vietcombank (VCB)" },
    { value: "TCB", label: "Techcombank (TCB)" },
    { value: "ACB", label: "ACB" },
    { value: "MB", label: "MB Bank" },
    { value: "VPB", label: "VPBank" },
    { value: "BIDV", label: "BIDV" },
  ];

  const handleCopyWebhookUrl = () => {
    navigator.clipboard.writeText(sePaySettings.webhookUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleTestWebhook = () => {
    // Mock test webhook functionality
    alert("Webhook test request sent! Check your webhook endpoint.");
  };

  const handleSave = async () => {
    setIsSaving(true);
    // Mock API call
    await new Promise((resolve) => setTimeout(resolve, 1000));
    setIsSaving(false);
    alert("Settings saved successfully!");
  };

  const InputField = ({
    label,
    children,
    description,
  }: {
    label: string;
    children: React.ReactNode;
    description?: string;
  }) => (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-slate-700">{label}</label>
      {children}
      {description && <p className="text-xs text-slate-500">{description}</p>}
    </div>
  );

  const ToggleField = ({
    label,
    description,
    checked,
    onChange,
  }: {
    label: string;
    description?: string;
    checked: boolean;
    onChange: (checked: boolean) => void;
  }) => (
    <div className="flex items-center justify-between py-3">
      <div>
        <p className="text-sm font-medium text-slate-700">{label}</p>
        {description && <p className="text-xs text-slate-500 mt-0.5">{description}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 ${
          checked ? "bg-primary-600" : "bg-slate-200"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">System Settings</h1>
          <p className="text-slate-600 mt-1">
            Configure your affiliate system preferences and settings
          </p>
        </div>
        <Button
          onClick={handleSave}
          isLoading={isSaving}
          leftIcon={<Save className="h-4 w-4" />}
        >
          Save Changes
        </Button>
      </div>

      {/* Tab Navigation */}
      <div className="border-b border-slate-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`group inline-flex items-center gap-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                activeTab === tab.id
                  ? "border-primary-600 text-primary-600"
                  : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
              }`}
            >
              {tab.icon}
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      <div className="space-y-6">
        {/* General Tab */}
        {activeTab === "general" && (
          <Card>
            <CardHeader>
              <CardTitle>General Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField label="Site Name">
                  <input
                    type="text"
                    value={generalSettings.siteName}
                    onChange={(e) =>
                      setGeneralSettings({ ...generalSettings, siteName: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Enter site name"
                  />
                </InputField>

                <InputField label="Timezone" description="Default timezone for all date/time displays">
                  <select
                    value={generalSettings.timezone}
                    onChange={(e) =>
                      setGeneralSettings({ ...generalSettings, timezone: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    {timezones.map((tz) => (
                      <option key={tz.value} value={tz.value}>
                        {tz.label}
                      </option>
                    ))}
                  </select>
                </InputField>
              </div>

              <InputField label="Site Logo" description="Recommended size: 200x50px, PNG or SVG">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-32 border-2 border-dashed border-slate-300 rounded-lg flex items-center justify-center bg-slate-50">
                    {generalSettings.siteLogo ? (
                      <img
                        src={generalSettings.siteLogo}
                        alt="Site Logo"
                        className="h-full w-full object-contain p-2"
                      />
                    ) : (
                      <span className="text-sm text-slate-400">No logo</span>
                    )}
                  </div>
                  <button
                    type="button"
                    className="inline-flex items-center gap-2 px-4 py-2 border border-slate-300 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-50"
                  >
                    <Upload className="h-4 w-4" />
                    Upload Logo
                  </button>
                </div>
              </InputField>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField
                  label="Default Cookie Duration"
                  description="Number of days to track affiliate cookies"
                >
                  <div className="relative">
                    <input
                      type="number"
                      min={1}
                      max={365}
                      value={generalSettings.cookieDuration}
                      onChange={(e) =>
                        setGeneralSettings({
                          ...generalSettings,
                          cookieDuration: parseInt(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                      days
                    </span>
                  </div>
                </InputField>

                <InputField
                  label="Default Attribution Model"
                  description="How conversions are attributed to affiliates"
                >
                  <select
                    value={generalSettings.attributionModel}
                    onChange={(e) =>
                      setGeneralSettings({
                        ...generalSettings,
                        attributionModel: e.target.value as "first_click" | "last_click",
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    <option value="first_click">First Click</option>
                    <option value="last_click">Last Click</option>
                  </select>
                </InputField>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Commission Tab */}
        {activeTab === "commission" && (
          <Card>
            <CardHeader>
              <CardTitle>Commission Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField
                  label="Default Tier 1 Commission Rate"
                  description="Commission rate for direct referrals"
                >
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={0.1}
                      value={commissionSettings.tier1Rate}
                      onChange={(e) =>
                        setCommissionSettings({
                          ...commissionSettings,
                          tier1Rate: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                      %
                    </span>
                  </div>
                </InputField>

                <InputField
                  label="Default Tier 2 Commission Rate"
                  description="Commission rate for sub-affiliate referrals"
                >
                  <div className="relative">
                    <input
                      type="number"
                      min={0}
                      max={100}
                      step={0.1}
                      value={commissionSettings.tier2Rate}
                      onChange={(e) =>
                        setCommissionSettings({
                          ...commissionSettings,
                          tier2Rate: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                      disabled={!commissionSettings.enableTier2}
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                      %
                    </span>
                  </div>
                </InputField>
              </div>

              <InputField
                label="Minimum Payout Amount"
                description="Minimum balance required to request a payout"
              >
                <div className="relative">
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={commissionSettings.minPayoutAmount}
                    onChange={(e) =>
                      setCommissionSettings({
                        ...commissionSettings,
                        minPayoutAmount: parseInt(e.target.value) || 0,
                      })
                    }
                    className="w-full px-3 py-2 pl-12 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                    VND
                  </span>
                </div>
              </InputField>

              <div className="border-t border-slate-200 pt-4">
                <ToggleField
                  label="Enable Tier 2 System"
                  description="Allow affiliates to recruit sub-affiliates and earn from their referrals"
                  checked={commissionSettings.enableTier2}
                  onChange={(checked) =>
                    setCommissionSettings({ ...commissionSettings, enableTier2: checked })
                  }
                />
              </div>

              <div className="border-t border-slate-200">
                <ToggleField
                  label="Allow Custom Commission Rates"
                  description="Allow setting custom commission rates per affiliate"
                  checked={commissionSettings.allowCustomRates}
                  onChange={(checked) =>
                    setCommissionSettings({ ...commissionSettings, allowCustomRates: checked })
                  }
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* SePay Tab */}
        {activeTab === "sepay" && (
          <Card>
            <CardHeader>
              <CardTitle>SePay Integration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 flex items-start gap-3">
                <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-sm font-medium text-amber-800">Important</p>
                  <p className="text-sm text-amber-700 mt-1">
                    Ensure your webhook URL is publicly accessible and properly configured in your
                    SePay dashboard.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField label="Bank Code">
                  <select
                    value={sePaySettings.bankCode}
                    onChange={(e) =>
                      setSePaySettings({ ...sePaySettings, bankCode: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  >
                    {bankCodes.map((bank) => (
                      <option key={bank.value} value={bank.value}>
                        {bank.label}
                      </option>
                    ))}
                  </select>
                </InputField>

                <InputField label="Account Number">
                  <input
                    type="text"
                    value={sePaySettings.accountNumber}
                    onChange={(e) =>
                      setSePaySettings({ ...sePaySettings, accountNumber: e.target.value })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    placeholder="Enter account number"
                  />
                </InputField>
              </div>

              <InputField label="Account Holder Name">
                <input
                  type="text"
                  value={sePaySettings.accountHolderName}
                  onChange={(e) =>
                    setSePaySettings({ ...sePaySettings, accountHolderName: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter account holder name"
                />
              </InputField>

              <InputField label="Webhook URL" description="Copy this URL to your SePay dashboard">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={sePaySettings.webhookUrl}
                    readOnly
                    className="flex-1 px-3 py-2 bg-slate-50 border border-slate-300 rounded-lg text-slate-600"
                  />
                  <Button
                    variant="secondary"
                    onClick={handleCopyWebhookUrl}
                    leftIcon={copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  >
                    {copied ? "Copied" : "Copy"}
                  </Button>
                </div>
              </InputField>

              <InputField label="Webhook Secret" description="Keep this secret secure">
                <input
                  type="password"
                  value={sePaySettings.webhookSecret}
                  onChange={(e) =>
                    setSePaySettings({ ...sePaySettings, webhookSecret: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  placeholder="Enter webhook secret"
                />
              </InputField>

              <div className="pt-4 border-t border-slate-200">
                <Button variant="secondary" onClick={handleTestWebhook}>
                  Test Webhook
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Notifications Tab */}
        {activeTab === "notifications" && (
          <Card>
            <CardHeader>
              <CardTitle>Notification Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <span className="w-1 h-4 bg-primary-600 rounded-full" />
                  Email Notifications
                </h3>
                <div className="space-y-1">
                  <ToggleField
                    label="New affiliate registration"
                    description="Receive email when a new affiliate signs up"
                    checked={notificationSettings.emailNewAffiliate}
                    onChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        emailNewAffiliate: checked,
                      })
                    }
                  />
                  <ToggleField
                    label="New conversion"
                    description="Receive email when a conversion is recorded"
                    checked={notificationSettings.emailNewConversion}
                    onChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        emailNewConversion: checked,
                      })
                    }
                  />
                  <ToggleField
                    label="Payout request"
                    description="Receive email when an affiliate requests a payout"
                    checked={notificationSettings.emailPayoutRequest}
                    onChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        emailPayoutRequest: checked,
                      })
                    }
                  />
                  <ToggleField
                    label="Daily summary"
                    description="Receive daily summary of affiliate activity"
                    checked={notificationSettings.emailDailySummary}
                    onChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        emailDailySummary: checked,
                      })
                    }
                  />
                </div>
              </div>

              <div className="border-t border-slate-200 pt-6">
                <h3 className="text-sm font-semibold text-slate-900 mb-4 flex items-center gap-2">
                  <span className="w-1 h-4 bg-success-600 rounded-full" />
                  SMS Notifications
                </h3>
                <div className="space-y-1">
                  <ToggleField
                    label="Enable SMS notifications"
                    description="Send SMS notifications for critical events (requires SMS provider setup)"
                    checked={notificationSettings.smsEnabled}
                    onChange={(checked) =>
                      setNotificationSettings({
                        ...notificationSettings,
                        smsEnabled: checked,
                      })
                    }
                  />
                  {notificationSettings.smsEnabled && (
                    <>
                      <ToggleField
                        label="New affiliate registration"
                        checked={notificationSettings.smsNewAffiliate}
                        onChange={(checked) =>
                          setNotificationSettings({
                            ...notificationSettings,
                            smsNewAffiliate: checked,
                          })
                        }
                      />
                      <ToggleField
                        label="Payout request"
                        checked={notificationSettings.smsPayoutRequest}
                        onChange={(checked) =>
                          setNotificationSettings({
                            ...notificationSettings,
                            smsPayoutRequest: checked,
                          })
                        }
                      />
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Security Tab */}
        {activeTab === "security" && (
          <Card>
            <CardHeader>
              <CardTitle>Security Settings</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <InputField
                  label="Max Login Attempts"
                  description="Number of failed attempts before account lockout"
                >
                  <input
                    type="number"
                    min={1}
                    max={10}
                    value={securitySettings.maxLoginAttempts}
                    onChange={(e) =>
                      setSecuritySettings({
                        ...securitySettings,
                        maxLoginAttempts: parseInt(e.target.value) || 1,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                </InputField>

                <InputField
                  label="Session Timeout"
                  description="Minutes of inactivity before automatic logout"
                >
                  <div className="relative">
                    <input
                      type="number"
                      min={5}
                      max={1440}
                      value={securitySettings.sessionTimeout}
                      onChange={(e) =>
                        setSecuritySettings({
                          ...securitySettings,
                          sessionTimeout: parseInt(e.target.value) || 5,
                        })
                      }
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                      min
                    </span>
                  </div>
                </InputField>
              </div>

              <InputField
                label="API Rate Limit"
                description="Maximum API requests per hour per user"
              >
                <div className="relative">
                  <input
                    type="number"
                    min={100}
                    max={10000}
                    step={100}
                    value={securitySettings.apiRateLimit}
                    onChange={(e) =>
                      setSecuritySettings({
                        ...securitySettings,
                        apiRateLimit: parseInt(e.target.value) || 100,
                      })
                    }
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-slate-500">
                    req/hour
                  </span>
                </div>
              </InputField>

              <div className="border-t border-slate-200 pt-4">
                <ToggleField
                  label="Require 2FA for Admin"
                  description="Enforce two-factor authentication for all admin users"
                  checked={securitySettings.require2FA}
                  onChange={(checked) =>
                    setSecuritySettings({ ...securitySettings, require2FA: checked })
                  }
                />
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}

export default SettingsPage;

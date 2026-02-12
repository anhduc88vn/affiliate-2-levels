package models

import (
	"time"

	"gorm.io/gorm"
)

// AffiliateProfile represents an affiliate's profile and settings
type AffiliateProfile struct {
	ID        uint           `gorm:"primaryKey" json:"id"`
	UserID    uint           `gorm:"uniqueIndex;not null" json:"user_id"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`

	// Referral
	ReferralCode string `gorm:"uniqueIndex;size:50;not null" json:"referral_code"`

	// 2-Tier Relationship
	// ╔════════════════════════════════════════════════════════════╗
	// ║  Tier Level:                                               ║
	// ║    1 = Tier 1 (Manager): Có thể tuyển sub-affiliate       ║
	// ║    2 = Tier 2 (User): Không thể tuyển thêm               ║
	// ╚════════════════════════════════════════════════════════════╝
	ParentID   *uint  `gorm:"index" json:"parent_id,omitempty"`
	TierLevel  uint8 `gorm:"default:1;check:tier_level in (1,2)" json:"tier_level"`

	// Commission Configuration (can override global settings)
	Tier1CommissionRate float64 `gorm:"type:decimal(5,2);default:20.00" json:"tier1_commission_rate"`
	Tier2CommissionRate float64 `gorm:"type:decimal(5,2);default:5.00" json:"tier2_commission_rate"`

	// Settings
	CookieDurationDays int  `gorm:"default:30" json:"cookie_duration_days"`
	TwoTierEnabled     bool `gorm:"default:true" json:"two_tier_enabled"`

	// Payout Information
	PayoutMethod   string `gorm:"type:enum('sepay','bank_transfer');default:'sepay'" json:"payout_method"`
	PayoutInfo     JSON   `gorm:"type:json" json:"payout_info,omitempty"`
	MinimumPayout  int    `gorm:"default:100000" json:"minimum_payout"` // VND

	// Stats (denormalized for quick queries)
	TotalClicks          int64   `gorm:"default:0" json:"total_clicks"`
	TotalConversions     int64   `gorm:"default:0" json:"total_conversions"`
	TotalRevenue         float64 `gorm:"type:decimal(15,2);default:0" json:"total_revenue"`
	TotalCommissionTier1 float64 `gorm:"type:decimal(15,2);default:0" json:"total_commission_tier1"`
	TotalCommissionTier2 float64 `gorm:"type:decimal(15,2);default:0" json:"total_commission_tier2"`

	// Relations
	User   User    `gorm:"foreignKey:UserID" json:"-"`
	Parent *AffiliateProfile `gorm:"foreignKey:ParentID" json:"parent,omitempty"`
}

// TableName specifies the table name
func (AffiliateProfile) TableName() string {
	return "affiliate_profiles"
}

// IsTier1 checks if affiliate is tier 1
func (a *AffiliateProfile) IsTier1() bool {
	return a.TierLevel == 1
}

// IsTier2 checks if affiliate is tier 2
func (a *AffiliateProfile) IsTier2() bool {
	return a.TierLevel == 2
}

// CanRecruit checks if affiliate can recruit sub-affiliates
func (a *AffiliateProfile) CanRecruit() bool {
	return a.TierLevel == 1 && a.TwoTierEnabled
}

// GetTotalCommission returns total commission earned
func (a *AffiliateProfile) GetTotalCommission() float64 {
	return a.TotalCommissionTier1 + a.TotalCommissionTier2
}

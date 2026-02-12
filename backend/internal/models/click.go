package models

import (
	"time"

	"gorm.io/gorm"
)

// SourceType constants
const (
	SourceLink    = "link"
	SourceCoupon  = "coupon"
	SourceAPI     = "api"
	SourcePostback = "postback"
)

// DeviceType constants
const (
	DeviceDesktop = "desktop"
	DeviceMobile  = "mobile"
	DeviceTablet  = "tablet"
)

// Click represents a click tracking record
type Click struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	ClickID   string    `gorm:"uniqueIndex;size:64;not null" json:"click_id"`
	CreatedAt time.Time `json:"created_at"`

	// Referral Info
	AffiliateID uint `gorm:"not null;index" json:"affiliate_id"`
	CampaignID  *uint `gorm:"index" json:"campaign_id,omitempty"`
	ProductID   *string `gorm:"size:100" json:"product_id,omitempty"`

	// 2-Tier Info
	ParentAffiliateID *uint `gorm:"index" json:"parent_affiliate_id,omitempty"`
	TierLevel         uint8 `gorm:"default:1" json:"tier_level"`

	// Tracking Source
	SourceType   string `gorm:"type:enum('link','coupon','api','postback');default:'link'" json:"source_type"`
	ReferralCode string `gorm:"size:50;index" json:"referral_code,omitempty"`
	CouponCode   string `gorm:"size:50;index" json:"coupon_code,omitempty"`
	SubID        string `gorm:"size:255" json:"sub_id,omitempty"`
	LandingPage  string `gorm:"size:500" json:"landing_page,omitempty"`

	// User Agent Info
	IPAddress   string `gorm:"size:45;index" json:"ip_address,omitempty"`
	UserAgent   string `gorm:"type:text" json:"user_agent,omitempty"`
	DeviceType  string `gorm:"size:20" json:"device_type,omitempty"`
	Browser     string `gorm:"size:100" json:"browser,omitempty"`
	OS          string `gorm:"size:100" json:"os,omitempty"`
	Country     string `gorm:"size:2" json:"country,omitempty"`

	// Fingerprint (for fraud detection)
	FingerprintHash string `gorm:"size:64;index" json:"fingerprint_hash,omitempty"`

	// Cookie
	CookieID      string     `gorm:"size:64;index" json:"cookie_id,omitempty"`
	CookieExpires *time.Time `json:"cookie_expires,omitempty"`

	// Attribution
	IsFirstClick bool `gorm:"default:false" json:"is_first_click"`
	IsLastClick  bool `gorm:"default:false" json:"is_last_click"`

	// Relations
	Affiliate       AffiliateProfile  `gorm:"foreignKey:AffiliateID" json:"-"`
	ParentAffiliate *AffiliateProfile `gorm:"foreignKey:ParentAffiliateID" json:"-"`
}

// TableName specifies the table name
func (Click) TableName() string {
	return "clicks"
}

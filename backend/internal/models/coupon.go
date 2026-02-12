package models

import (
	"time"

	"gorm.io/gorm"
)

// CouponStatus constants
const (
	CouponActive   = "active"
	CouponInactive = "inactive"
)

// DiscountType constants
const (
	DiscountPercentage = "percentage"
	DiscountFixed      = "fixed"
)

// Coupon represents a discount coupon
type Coupon struct {
	ID        uint           `gorm:"primaryKey" json:"id"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`

	Code string `gorm:"uniqueIndex;size:50;not null" json:"code"`

	// Relations
	CampaignID  *uint `gorm:"index" json:"campaign_id,omitempty"`
	AffiliateID *uint `gorm:"index" json:"affiliate_id,omitempty"`

	// Discount Configuration
	DiscountType  string  `gorm:"type:enum('percentage','fixed');default:'percentage'" json:"discount_type"`
	DiscountValue float64 `gorm:"type:decimal(10,2);default:0" json:"discount_value"`

	// Usage Limits
	UsageLimit  *int `json:"usage_limit,omitempty"`
	UsageCount  int  `gorm:"default:0" json:"usage_count"`

	// Validity
	ValidFrom *time.Time `json:"valid_from,omitempty"`
	ValidUntil *time.Time `json:"valid_until,omitempty"`

	Status string `gorm:"size:20;default:'active'" json:"status"`

	// Relations
	Campaign  *Campaign         `gorm:"foreignKey:CampaignID" json:"campaign,omitempty"`
	Affiliate *AffiliateProfile `gorm:"foreignKey:AffiliateID" json:"affiliate,omitempty"`
}

// TableName specifies the table name
func (Coupon) TableName() string {
	return "coupons"
}

// IsValid checks if coupon is valid
func (c *Coupon) IsValid() bool {
	if c.Status != CouponActive {
		return false
	}

	now := time.Now()

	if c.ValidFrom != nil && now.Before(*c.ValidFrom) {
		return false
	}

	if c.ValidUntil != nil && now.After(*c.ValidUntil) {
		return false
	}

	if c.UsageLimit != nil && c.UsageCount >= *c.UsageLimit {
		return false
	}

	return true
}

// IncrementUsage increments the usage count
func (c *Coupon) IncrementUsage() {
	c.UsageCount++
}

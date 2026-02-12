package models

import (
	"time"

	"gorm.io/gorm"
)

// ConversionType constants
const (
	ConversionSale    = "sale"
	ConversionLead    = "lead"
	ConversionInstall = "install"
	ConversionSignup  = "signup"
)

// ConversionStatus constants
const (
	ConversionPending  = "pending"
	ConversionApproved = "approved"
	ConversionRejected = "rejected"
	ConversionPaid     = "paid"
)

// Conversion represents a conversion (sale, lead, etc.)
type Conversion struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	ConversionID string `gorm:"uniqueIndex;size:64;not null" json:"conversion_id"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`

	// Link to Click
	ClickID string `gorm:"size:64;not null;index" json:"click_id"`

	// Affiliate Info
	AffiliateID       uint  `gorm:"not null;index" json:"affiliate_id"`
	ParentAffiliateID *uint `gorm:"index" json:"parent_affiliate_id,omitempty"`

	// Campaign & Product
	CampaignID  *uint   `gorm:"index" json:"campaign_id,omitempty"`
	ProductID   *string `gorm:"size:100" json:"product_id,omitempty"`
	ProductName *string `gorm:"size:255" json:"product_name,omitempty"`

	// Conversion Details
	ConversionType string  `gorm:"type:enum('sale','lead','install','signup');default:'sale'" json:"conversion_type"`
	OrderID        string  `gorm:"size:100;index" json:"order_id"`
	OrderValue     float64 `gorm:"type:decimal(12,2);not null" json:"order_value"`
	Currency       string  `gorm:"size:3;default:'VND'" json:"currency"`

	// Customer Info (for fraud detection)
	CustomerEmail *string `gorm:"size:255" json:"customer_email,omitempty"`
	CustomerID    *string `gorm:"size:100" json:"customer_id,omitempty"`

	// Commission Calculation
	Tier1Commission float64 `gorm:"type:decimal(12,2);default:0" json:"tier1_commission"`
	Tier2Commission float64 `gorm:"type:decimal(12,2);default:0" json:"tier2_commission"`
	TotalCommission float64 `gorm:"type:decimal(12,2);generated:always as (tier1_commission + tier2_commission) stored" json:"total_commission"`

	// Status
	Status string `gorm:"size:20;default:'pending';index" json:"status"`

	// Timestamps
	ConvertedAt time.Time  `json:"converted_at"`
	ApprovedAt  *time.Time `json:"approved_at,omitempty"`
	PaidAt      *time.Time `json:"paid_at,omitempty"`

	// Additional Data
	Metadata JSON `gorm:"type:json" json:"metadata,omitempty"`

	// Relations
	Affiliate       AffiliateProfile  `gorm:"foreignKey:AffiliateID" json:"affiliate,omitempty"`
	ParentAffiliate *AffiliateProfile `gorm:"foreignKey:ParentAffiliateID" json:"parent_affiliate,omitempty"`
}

// TableName specifies the table name
func (Conversion) TableName() string {
	return "conversions"
}

// Approve marks conversion as approved
func (c *Conversion) Approve() {
	now := time.Now()
	c.Status = ConversionApproved
	c.ApprovedAt = &now
}

// Reject marks conversion as rejected
func (c *Conversion) Reject() {
	c.Status = ConversionRejected
}

// MarkAsPaid marks conversion as paid
func (c *Conversion) MarkAsPaid() {
	now := time.Now()
	c.Status = ConversionPaid
	c.PaidAt = &now
}

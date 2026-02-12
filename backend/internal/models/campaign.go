package models

import (
	"time"

	"gorm.io/gorm"
)

// CampaignStatus constants
const (
	CampaignActive  = "active"
	CampaignPaused  = "paused"
	CampaignEnded   = "ended"
)

// CommissionType constants
const (
	CommissionPercentage = "percentage"
	CommissionFlat       = "flat"
)

// AttributionModel constants
const (
	AttributionFirstClick = "first_click"
	AttributionLastClick  = "last_click"
)

// Campaign represents an affiliate campaign
type Campaign struct {
	ID        uint           `gorm:"primaryKey" json:"id"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`

	// Basic Info
	Name        string `gorm:"size:255;not null" json:"name"`
	Description string `gorm:"type:text" json:"description,omitempty"`
	Status      string `gorm:"size:20;default:'active'" json:"status"`

	// Commission Configuration
	CommissionType   string  `gorm:"type:enum('percentage','flat');default:'percentage'" json:"commission_type"`
	CommissionValue  float64 `gorm:"type:decimal(10,2);default:20.00" json:"commission_value"`
	
	// 2-Tier Configuration
	Tier2CommissionEnabled bool    `gorm:"default:true" json:"tier2_commission_enabled"`
	Tier2CommissionRate    float64 `gorm:"type:decimal(5,2);default:5.00" json:"tier2_commission_rate"`

	// Cookie & Attribution
	CookieDurationDays int    `gorm:"default:30" json:"cookie_duration_days"`
	AttributionModel   string `gorm:"type:enum('first_click','last_click');default:'last_click'" json:"attribution_model"`

	// Dates
	StartDate *time.Time `json:"start_date,omitempty"`
	EndDate   *time.Time `json:"end_date,omitempty"`

	// Creator
	CreatedBy *uint `json:"created_by,omitempty"`

	// Relations
	Products []CampaignProduct `json:"products,omitempty"`
}

// TableName specifies the table name
func (Campaign) TableName() string {
	return "campaigns"
}

// IsActive checks if campaign is active
func (c *Campaign) IsActive() bool {
	now := time.Now()
	
	if c.Status != CampaignActive {
		return false
	}
	
	if c.StartDate != nil && now.Before(*c.StartDate) {
		return false
	}
	
	if c.EndDate != nil && now.After(*c.EndDate) {
		return false
	}
	
	return true
}

// CampaignProduct represents a product within a campaign
type CampaignProduct struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	CreatedAt time.Time `json:"created_at"`

	CampaignID  uint    `gorm:"not null;index" json:"campaign_id"`
	ProductID   string  `gorm:"size:100;not null" json:"product_id"`
	ProductName string  `gorm:"size:255" json:"product_name,omitempty"`
	ProductPrice float64 `gorm:"type:decimal(12,2)" json:"product_price,omitempty"`

	// Commission override for this product
	CommissionType  *string  `gorm:"type:enum('percentage','flat')" json:"commission_type,omitempty"`
	CommissionValue *float64 `gorm:"type:decimal(10,2)" json:"commission_value,omitempty"`

	// Relations
	Campaign Campaign `gorm:"foreignKey:CampaignID" json:"-"`
}

// TableName specifies the table name
func (CampaignProduct) TableName() string {
	return "campaign_products"
}

// GetCommissionRate returns the commission rate for this product
func (cp *CampaignProduct) GetCommissionRate(defaultRate float64) float64 {
	if cp.CommissionValue != nil {
		return *cp.CommissionValue
	}
	return defaultRate
}

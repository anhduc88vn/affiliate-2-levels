package models

import (
	"time"

	"gorm.io/gorm"
)

// PayoutStatus constants
const (
	PayoutPending    = "pending"
	PayoutProcessing = "processing"
	PayoutCompleted  = "completed"
	PayoutFailed     = "failed"
	PayoutCancelled  = "cancelled"
)

// PayoutMethod constants
const (
	PayoutSePay       = "sepay"
	PayoutBankTransfer = "bank_transfer"
)

// CommissionPayout represents a commission payout request
type CommissionPayout struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	PayoutID  string    `gorm:"uniqueIndex;size:64;not null" json:"payout_id"`
	CreatedAt time.Time `json:"created_at"`
	UpdatedAt time.Time `json:"updated_at"`

	// Affiliate Info
	AffiliateID uint  `gorm:"not null;index" json:"affiliate_id"`
	TierLevel   uint8 `json:"tier_level"`

	// Amount
	Amount     float64 `gorm:"type:decimal(12,2);not null" json:"amount"`
	Fee        float64 `gorm:"type:decimal(12,2);default:0" json:"fee"`
	NetAmount  float64 `gorm:"type:decimal(12,2);generated:always as (amount - fee) stored" json:"net_amount"`

	// Method
	Method      string `gorm:"type:enum('sepay','bank_transfer');default:'sepay'" json:"method"`
	PaymentInfo JSON   `gorm:"type:json" json:"payment_info,omitempty"`

	// Status
	Status string `gorm:"size:20;default:'pending';index" json:"status"`

	// References
	ReferenceID *string `gorm:"size:255" json:"reference_id,omitempty"` // Transaction ID from SePay
	Notes       string  `gorm:"type:text" json:"notes,omitempty"`

	// QR Code for payout
	QRCodeURL   string     `json:"qr_code_url,omitempty"`
	QRExpiresAt *time.Time `json:"qr_expires_at,omitempty"`

	// Related Conversions
	ConversionIDs JSON `gorm:"type:json" json:"conversion_ids,omitempty"`

	// Timestamps
	RequestedAt  time.Time  `json:"requested_at"`
	ProcessedAt  *time.Time `json:"processed_at,omitempty"`
	CompletedAt  *time.Time `json:"completed_at,omitempty"`

	// Processor
	ProcessedBy *uint `json:"processed_by,omitempty"`

	// Relations
	Affiliate AffiliateProfile `gorm:"foreignKey:AffiliateID" json:"affiliate,omitempty"`
	Processor *User            `gorm:"foreignKey:ProcessedBy" json:"processor,omitempty"`
}

// TableName specifies the table name
func (CommissionPayout) TableName() string {
	return "commission_payouts"
}

// Process marks payout as processing
func (p *CommissionPayout) Process() {
	now := time.Now()
	p.Status = PayoutProcessing
	p.ProcessedAt = &now
}

// Complete marks payout as completed
func (p *CommissionPayout) Complete() {
	now := time.Now()
	p.Status = PayoutCompleted
	p.CompletedAt = &now
}

// Fail marks payout as failed
func (p *CommissionPayout) Fail() {
	p.Status = PayoutFailed
}

// GenerateQRCodeURL generates SePay QR code URL
func (p *CommissionPayout) GenerateQRCodeURL(accountNumber, bankCode, description string) string {
	// This will be implemented in the service layer
	return ""
}

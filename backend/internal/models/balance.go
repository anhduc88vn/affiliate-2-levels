package models

import (
	"time"
)

// CommissionBalance represents an affiliate's commission balance
type CommissionBalance struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	AffiliateID uint    `gorm:"uniqueIndex;not null" json:"affiliate_id"`
	UpdatedAt time.Time `json:"updated_at"`

	// Balance Summary
	PendingAmount  float64 `gorm:"type:decimal(12,2);default:0" json:"pending_amount"`
	ApprovedAmount float64 `gorm:"type:decimal(12,2);default:0" json:"approved_amount"`
	PaidAmount     float64 `gorm:"type:decimal(12,2);default:0" json:"paid_amount"`

	// Tier 1 Breakdown
	Tier1Pending  float64 `gorm:"type:decimal(12,2);default:0" json:"tier1_pending"`
	Tier1Approved float64 `gorm:"type:decimal(12,2);default:0" json:"tier1_approved"`

	// Tier 2 Breakdown
	Tier2Pending  float64 `gorm:"type:decimal(12,2);default:0" json:"tier2_pending"`
	Tier2Approved float64 `gorm:"type:decimal(12,2);default:0" json:"tier2_approved"`

	// Relations
	Affiliate AffiliateProfile `gorm:"foreignKey:AffiliateID" json:"-"`
}

// TableName specifies the table name
func (CommissionBalance) TableName() string {
	return "commission_balances"
}

// GetTotalPending returns total pending amount
func (b *CommissionBalance) GetTotalPending() float64 {
	return b.Tier1Pending + b.Tier2Pending
}

// GetTotalApproved returns total approved amount
func (b *CommissionBalance) GetTotalApproved() float64 {
	return b.Tier1Approved + b.Tier2Approved
}

// GetAvailableForPayout returns amount available for payout
func (b *CommissionBalance) GetAvailableForPayout() float64 {
	return b.ApprovedAmount
}

// AddPending adds to pending balance
func (b *CommissionBalance) AddPending(tier1Amount, tier2Amount float64) {
	b.Tier1Pending += tier1Amount
	b.Tier2Pending += tier2Amount
	b.PendingAmount = b.GetTotalPending()
	b.UpdatedAt = time.Now()
}

// MovePendingToApproved moves pending to approved
func (b *CommissionBalance) MovePendingToApproved(tier1Amount, tier2Amount float64) {
	b.Tier1Pending -= tier1Amount
	b.Tier1Approved += tier1Amount
	b.Tier2Pending -= tier2Amount
	b.Tier2Approved += tier2Amount
	
	b.PendingAmount = b.GetTotalPending()
	b.ApprovedAmount = b.GetTotalApproved()
	b.UpdatedAt = time.Now()
}

// DeductApproved deducts from approved (for payout)
func (b *CommissionBalance) DeductApproved(amount float64) {
	b.ApprovedAmount -= amount
	b.PaidAmount += amount
	b.UpdatedAt = time.Now()
}

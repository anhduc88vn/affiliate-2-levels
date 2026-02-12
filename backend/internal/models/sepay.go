package models

import (
	"time"
)

// SePayTransactionStatus constants
const (
	SePayPending    = "pending"
	SePayMatched    = "matched"
	SePayProcessed  = "processed"
	SePayFailed     = "failed"
)

// TransferType constants
const (
	TransferIn  = "in"
	TransferOut = "out"
)

// MatchType constants
const (
	MatchTypeOrder     = "order"
	MatchTypeDeposit   = "deposit"
	MatchTypePayout    = "payout"
	MatchTypeCommission = "commission"
)

// SePayTransaction represents a transaction from SePay webhook
type SePayTransaction struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	CreatedAt time.Time `json:"created_at"`

	// SePay Transaction Info
	SePayID         int64     `gorm:"uniqueIndex;not null" json:"sepay_id"`
	Gateway         string    `gorm:"size:50;not null" json:"gateway"`
	TransactionDate time.Time `json:"transaction_date"`
	AccountNumber   string    `gorm:"size:50;not null" json:"account_number"`

	// Transaction Details
	TransferType   string  `gorm:"type:enum('in','out');not null" json:"transfer_type"`
	TransferAmount float64 `gorm:"type:decimal(12,2);not null" json:"transfer_amount"`
	Accumulated    float64 `gorm:"type:decimal(15,2)" json:"accumulated,omitempty"`

	// Identification
	Code          string `gorm:"size:50;index" json:"code,omitempty"`
	Content       string `gorm:"type:text" json:"content,omitempty"`
	ReferenceCode string `gorm:"size:100;index" json:"reference_code,omitempty"`
	Description   string `gorm:"type:text" json:"description,omitempty"`

	// Matching
	MatchedOrderID *string `json:"matched_order_id,omitempty"`
	MatchedType    *string `gorm:"type:enum('order','deposit','payout','commission')" json:"matched_type,omitempty"`
	MatchedAt      *time.Time `json:"matched_at,omitempty"`

	// Status
	Status string `gorm:"size:20;default:'pending';index" json:"status"`

	// Webhook Tracking
	WebhookReceivedAt time.Time `json:"webhook_received_at"`
	ProcessedAt       *time.Time `json:"processed_at,omitempty"`
	RetryCount        int       `gorm:"default:0" json:"retry_count"`

	// Raw Data
	RawData JSON `gorm:"type:json" json:"raw_data,omitempty"`
}

// TableName specifies the table name
func (SePayTransaction) TableName() string {
	return "sepay_transactions"
}

// MarkAsMatched marks transaction as matched
func (t *SePayTransaction) MarkAsMatched(orderID, matchType string) {
	now := time.Now()
	t.Status = SePayMatched
	t.MatchedOrderID = &orderID
	t.MatchedType = &matchType
	t.MatchedAt = &now
}

// MarkAsProcessed marks transaction as processed
func (t *SePayTransaction) MarkAsProcessed() {
	now := time.Now()
	t.Status = SePayProcessed
	t.ProcessedAt = &now
}

// IsIncoming checks if transaction is incoming (tiền vào)
func (t *SePayTransaction) IsIncoming() bool {
	return t.TransferType == TransferIn
}

// IsOutgoing checks if transaction is outgoing (tiền ra)
func (t *SePayTransaction) IsOutgoing() bool {
	return t.TransferType == TransferOut
}

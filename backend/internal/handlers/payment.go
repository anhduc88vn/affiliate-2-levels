package handlers

import (
	"context"
	"fmt"
	"net/http"
	"net/url"
	"strconv"

	"affiliate-system/internal/models"
	"affiliate-system/internal/repository"

	"github.com/gin-gonic/gin"
)

// SePayWebhookPayload represents the payload from SePay
type SePayWebhookPayload struct {
	ID              int64   `json:"id"`
	Gateway         string  `json:"gateway"`
	TransactionDate string  `json:"transactionDate"`
	AccountNumber   string  `json:"accountNumber"`
	Code            string  `json:"code"`
	Content         string  `json:"content"`
	TransferType    string  `json:"transferType"` // "in" or "out"
	TransferAmount  float64 `json:"transferAmount"`
	Accumulated     float64 `json:"accumulated"`
	SubAccount      string  `json:"subAccount"`
	ReferenceCode   string  `json:"referenceCode"`
	Description     string  `json:"description"`
}

// PaymentHandler handles payment-related requests
type PaymentHandler struct {
	h          *Handler
	sepayRepo  *repository.SePayRepository
	config     *SePayConfig
}

type SePayConfig struct {
	AccountNumber string
	BankCode      string
	AccountHolder string
}

// NewPaymentHandler creates a new payment handler
func NewPaymentHandler(h *Handler) *PaymentHandler {
	return &PaymentHandler{
		h:         h,
		sepayRepo: repository.NewSePayRepository(h.DB.DB),
		config: &SePayConfig{
			AccountNumber: h.Config.SePay.AccountNumber,
			BankCode:      h.Config.SePay.BankCode,
			AccountHolder: h.Config.SePay.AccountHolder,
		},
	}
}

// GenerateQRCode generates a QR code for payment
func (ph *PaymentHandler) GenerateQRCode(c *gin.Context) {
	orderID := c.Query("order_id")
	amountStr := c.Query("amount")

	if orderID == "" {
		c.JSON(http.StatusBadRequest, errorResponse("VALIDATION_ERROR", "order_id is required"))
		return
	}

	amount := 0.0
	if amountStr != "" {
		var err error
		amount, err = strconv.ParseFloat(amountStr, 64)
		if err != nil {
			c.JSON(http.StatusBadRequest, errorResponse("VALIDATION_ERROR", "invalid amount"))
			return
		}
	}

	// Generate description
	description := fmt.Sprintf("ORDER%s", orderID)

	// Generate QR URL
	qrURL := fmt.Sprintf(
		"https://qr.sepay.vn/img?acc=%s&bank=%s&amount=%.0f&des=%s",
		ph.config.AccountNumber,
		ph.config.BankCode,
		amount,
		url.QueryEscape(description),
	)

	c.JSON(http.StatusOK, successResponse(gin.H{
		"qr_url":      qrURL,
		"order_id":    orderID,
		"amount":      amount,
		"bank": gin.H{
			"name":    ph.config.BankCode,
			"account": ph.config.AccountNumber,
			"holder":  ph.config.AccountHolder,
		},
		"description": description,
		"expires_at":  "",
	}))
}

// HandleSePayWebhook handles SePay webhook notifications
func (ph *PaymentHandler) HandleSePayWebhook(c *gin.Context) {
	var payload SePayWebhookPayload
	if err := c.ShouldBindJSON(&payload); err != nil {
		// Return 200 anyway to prevent SePay from retrying
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}

	// Check for duplicate
	existing, err := ph.sepayRepo.GetBySePayID(c.Request.Context(), payload.ID)
	if err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}
	if existing != nil {
		// Already processed
		c.JSON(http.StatusOK, gin.H{"success": true, "message": "Already processed"})
		return
	}

	// Create transaction record
	transaction := &models.SePayTransaction{
		SePayID:         payload.ID,
		Gateway:         payload.Gateway,
		AccountNumber:   payload.AccountNumber,
		TransferType:    payload.TransferType,
		TransferAmount:  payload.TransferAmount,
		Accumulated:     payload.Accumulated,
		Code:            payload.Code,
		Content:         payload.Content,
		ReferenceCode:   payload.ReferenceCode,
		Description:     payload.Description,
		Status:          models.SePayPending,
		RawData:         map[string]interface{}{},
	}

	if err := ph.sepayRepo.Create(c.Request.Context(), transaction); err != nil {
		c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
		return
	}

	// Process based on transfer type
	if payload.TransferType == models.TransferIn {
		// Incoming payment - try to match with order
		if err := ph.processIncomingPayment(c.Request.Context(), transaction); err != nil {
			c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
			return
		}
	} else {
		// Outgoing payment - commission payout
		if err := ph.processOutgoingPayment(c.Request.Context(), transaction); err != nil {
			c.JSON(http.StatusOK, gin.H{"success": false, "error": err.Error()})
			return
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data": gin.H{
			"transaction_id": payload.ID,
			"status":         transaction.Status,
		},
	})
}

func (ph *PaymentHandler) processIncomingPayment(ctx context.Context, tx *models.SePayTransaction) error {
	// Extract order ID from code or content
	var orderID string
	if tx.Code != "" {
		orderID = tx.Code
	} else {
		// Try to parse from content
		orderID = extractOrderIDFromContent(tx.Content)
	}

	if orderID == "" {
		// Can't identify order, leave as pending
		return nil
	}

	// TODO: Match with order and update status
	// For now, just mark as matched
	tx.Status = models.SePayMatched
	tx.MatchedOrderID = &orderID
	tx.MatchedType = strPtr(models.MatchTypeOrder)
	
	return ph.sepayRepo.Update(ctx, tx)
}

func (ph *PaymentHandler) processOutgoingPayment(ctx context.Context, tx *models.SePayTransaction) error {
	// This is a payout, mark as processed
	tx.Status = models.SePayProcessed
	return ph.sepayRepo.Update(ctx, tx)
}

func extractOrderIDFromContent(content string) string {
	// Simple extraction - look for ORDER followed by alphanumeric
	// TODO: Implement proper regex extraction
	return ""
}

func strPtr(s string) *string {
	return &s
}

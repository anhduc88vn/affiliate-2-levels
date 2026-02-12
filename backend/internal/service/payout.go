package service

import (
	"encoding/json"
	"affiliate-system/internal/config"
	"affiliate-system/internal/models"
	"affiliate-system/internal/repository"
	"context"
	"fmt"
	"net/url"
	"time"

	"github.com/google/uuid"
)

// PayoutService handles commission payout logic
type PayoutService struct {
	payoutRepo    *repository.PayoutRepository
	affiliateRepo *repository.AffiliateRepository
	balanceRepo   *repository.CommissionBalanceRepository
	convRepo      *repository.ConversionRepository
	config        *config.SePayConfig
}

// NewPayoutService creates a new payout service
func NewPayoutService(
	payoutRepo *repository.PayoutRepository,
	affiliateRepo *repository.AffiliateRepository,
	balanceRepo *repository.CommissionBalanceRepository,
	convRepo *repository.ConversionRepository,
	config *config.SePayConfig,
) *PayoutService {
	return &PayoutService{
		payoutRepo:    payoutRepo,
		affiliateRepo: affiliateRepo,
		balanceRepo:   balanceRepo,
		convRepo:      convRepo,
		config:        config,
	}
}

// RequestPayoutRequest represents a payout request
type RequestPayoutRequest struct {
	AffiliateID uint
	Amount      float64
	Method      string
	BankInfo    *BankInfo
}

// BankInfo represents bank account information
type BankInfo struct {
	BankName      string
	AccountNumber string
	AccountHolder string
}

// RequestPayout creates a new payout request
func (s *PayoutService) RequestPayout(ctx context.Context, req RequestPayoutRequest) (*models.CommissionPayout, error) {
	// 1. Check affiliate exists and is active
	affiliate, err := s.affiliateRepo.GetByID(ctx, req.AffiliateID)
	if err != nil {
		return nil, err
	}
	if affiliate == nil {
		return nil, fmt.Errorf("affiliate not found")
	}

	// 2. Get available balance
	balance, err := s.balanceRepo.GetByAffiliateID(ctx, req.AffiliateID)
	if err != nil {
		return nil, err
	}

	availableBalance := balance.GetAvailableForPayout()

	// 3. Validate amount
	if req.Amount > availableBalance {
		return nil, fmt.Errorf("insufficient balance: requested %.2f, available %.2f", req.Amount, availableBalance)
	}

	if req.Amount < float64(s.config.MinPayoutAmount) {
		return nil, fmt.Errorf("minimum payout amount is %.2f", float64(s.config.MinPayoutAmount))
	}

	// 4. Get pending conversions to include in this payout
	conversions, totalAmount, err := s.convRepo.GetPendingForPayout(ctx, req.AffiliateID, req.Amount)
	if err != nil {
		return nil, err
	}

	if totalAmount < req.Amount {
		return nil, fmt.Errorf("not enough approved conversions for this amount")
	}

	// 5. Create payout record
	payout := &models.CommissionPayout{
		PayoutID:      generatePayoutID(),
		AffiliateID:   req.AffiliateID,
		TierLevel:     affiliate.TierLevel,
		Amount:        req.Amount,
		Fee:           0, // No fee for now
		Method:        req.Method,
		Status:        models.PayoutPending,
		ConversionIDs: conversionIDsToJSON(conversions),
		RequestedAt:   time.Now(),
	}

	// 6. Add bank info if provided
	if req.BankInfo != nil {
		payout.PaymentInfo = map[string]interface{}{
			"bank_name":       req.BankInfo.BankName,
			"account_number":  req.BankInfo.AccountNumber,
			"account_holder":  req.BankInfo.AccountHolder,
		}
		payout.BankName = req.BankInfo.BankName
		payout.AccountNumber = req.BankInfo.AccountNumber
		payout.AccountHolder = req.BankInfo.AccountHolder
	}

	// 7. Save payout
	if err := s.payoutRepo.Create(ctx, payout); err != nil {
		return nil, err
	}

	// 8. Mark conversions as processing
	for _, conv := range conversions {
		conv.Status = models.ConversionPaid
		conv.PaidAt = timePtr(time.Now())
		s.convRepo.Update(ctx, conv)
	}

	// 9. Deduct from balance
	if err := s.balanceRepo.DeductForPayout(ctx, req.AffiliateID, req.Amount); err != nil {
		return nil, err
	}

	return payout, nil
}

// GeneratePayoutQR generates QR code for payout
func (s *PayoutService) GeneratePayoutQR(ctx context.Context, payoutID uint) (string, error) {
	payout, err := s.payoutRepo.GetByID(ctx, payoutID)
	if err != nil {
		return "", err
	}
	if payout == nil {
		return "", fmt.Errorf("payout not found")
	}

	// Generate QR URL for SePay
	description := fmt.Sprintf("HOAHONG_%s", payout.PayoutID)
	qrURL := fmt.Sprintf(
		"https://qr.sepay.vn/img?acc=%s&bank=%s&amount=%.0f&des=%s",
		s.config.AccountNumber,
		s.config.BankCode,
		payout.NetAmount,
		url.QueryEscape(description),
	)

	// Update payout with QR info
	payout.QRCodeURL = qrURL
	expiresAt := time.Now().Add(time.Duration(s.config.PayoutExpiryMin) * time.Minute)
	payout.QRExpiresAt = &expiresAt
	payout.Status = models.PayoutProcessing

	if err := s.payoutRepo.Update(ctx, payout); err != nil {
		return "", err
	}

	return qrURL, nil
}

// ProcessPayout processes a payout (admin action)
func (s *PayoutService) ProcessPayout(ctx context.Context, payoutID uint, processedBy uint) error {
	payout, err := s.payoutRepo.GetByID(ctx, payoutID)
	if err != nil {
		return err
	}
	if payout == nil {
		return fmt.Errorf("payout not found")
	}

	if payout.Status != models.PayoutPending {
		return fmt.Errorf("payout is not in pending status")
	}

	payout.Status = models.PayoutProcessing
	payout.ProcessedBy = &processedBy
	now := time.Now()
	payout.ProcessedAt = &now

	return s.payoutRepo.Update(ctx, payout)
}

// CompletePayout marks payout as completed
func (s *PayoutService) CompletePayout(ctx context.Context, payoutID uint, referenceID string) error {
	payout, err := s.payoutRepo.GetByID(ctx, payoutID)
	if err != nil {
		return err
	}
	if payout == nil {
		return fmt.Errorf("payout not found")
	}

	payout.Status = models.PayoutCompleted
	payout.ReferenceID = &referenceID
	now := time.Now()
	payout.CompletedAt = &now

	return s.payoutRepo.Update(ctx, payout)
}

// GetPayoutHistory gets payout history for an affiliate
func (s *PayoutService) GetPayoutHistory(ctx context.Context, affiliateID uint) ([]models.CommissionPayout, error) {
	return s.payoutRepo.GetByAffiliateID(ctx, affiliateID)
}

// GetPendingPayouts gets all pending payouts (admin)
func (s *PayoutService) GetPendingPayouts(ctx context.Context) ([]models.CommissionPayout, error) {
	return s.payoutRepo.GetByStatus(ctx, models.PayoutPending)
}

// generatePayoutID generates unique payout ID
func generatePayoutID() string {
	return "PAY" + uuid.New().String()[:12]
}

// conversionIDsToJSON extracts IDs from conversions
func conversionIDsToJSON(conversions []models.Conversion) []byte {
	ids := make([]uint, len(conversions))
	for i, conv := range conversions {
		ids[i] = conv.ID
	}
	data, _ := json.Marshal(ids)
	return data
}

func timePtr(t time.Time) *time.Time {
	return &t
}



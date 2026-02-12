package service

import (
	"affiliate-system/internal/models"
	"affiliate-system/internal/repository"
	"affiliate-system/pkg/cache"
	"context"
	"crypto/sha256"
	"encoding/hex"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/google/uuid"
	"github.com/mileusna/useragent"
)

// TrackingService handles click tracking and fraud detection
type TrackingService struct {
	clickRepo     *repository.ClickRepository
	affiliateRepo *repository.AffiliateRepository
	convRepo      *repository.ConversionRepository
	cache         *cache.Cache
}

// NewTrackingService creates a new tracking service
func NewTrackingService(
	clickRepo *repository.ClickRepository,
	affiliateRepo *repository.AffiliateRepository,
	convRepo *repository.ConversionRepository,
	cache *cache.Cache,
) *TrackingService {
	return &TrackingService{
		clickRepo:     clickRepo,
		affiliateRepo: affiliateRepo,
		convRepo:      convRepo,
		cache:         cache,
	}
}

// TrackClickRequest represents a click tracking request
type TrackClickRequest struct {
	ReferralCode string
	CampaignID   *uint
	ProductID    *string
	LandingPage  string
	IPAddress    string
	UserAgent    string
	CookieID     string
	SubID        string
}

// ClickResult represents the result of tracking a click
type ClickResult struct {
	ClickID     string
	RedirectURL string
	IsFraud     bool
	Reason      string
}

// TrackClick processes a click and returns tracking info
func (s *TrackingService) TrackClick(ctx context.Context, req TrackClickRequest) (*ClickResult, error) {
	// 1. Get affiliate by referral code
	affiliate, err := s.affiliateRepo.GetByReferralCode(ctx, req.ReferralCode)
	if err != nil {
		return nil, err
	}
	if affiliate == nil {
		return nil, fmt.Errorf("affiliate not found")
	}

	// 2. Check if affiliate is active
	if affiliate.User.Status != models.StatusActive {
		return nil, fmt.Errorf("affiliate not active")
	}

	// 3. Fraud detection
	fraudCheck := s.checkFraud(ctx, req, affiliate.ID)
	if fraudCheck.IsFraud {
		return &ClickResult{
			ClickID:     "",
			RedirectURL: "/",
			IsFraud:     true,
			Reason:      fraudCheck.Reason,
		}, nil
	}

	// 4. Parse user agent
	ua := useragent.Parse(req.UserAgent)

	// 5. Generate fingerprint
	fingerprint := s.generateFingerprint(req.IPAddress, req.UserAgent)

	// 6. Generate click ID and cookie
	clickID := generateClickID()
	cookieID := req.CookieID
	if cookieID == "" {
		cookieID = uuid.New().String()
	}

	// 7. Determine tier level
	tierLevel := uint8(1)
	if affiliate.TierLevel > 0 {
		tierLevel = affiliate.TierLevel
	}

	// 8. Create click record
	click := &models.Click{
		ClickID:           clickID,
		AffiliateID:       affiliate.ID,
		CampaignID:        req.CampaignID,
		ProductID:         req.ProductID,
		ParentAffiliateID: affiliate.ParentID,
		TierLevel:         tierLevel,
		SourceType:        models.SourceLink,
		ReferralCode:      req.ReferralCode,
		SubID:             req.SubID,
		LandingPage:       req.LandingPage,
		IPAddress:         req.IPAddress,
		UserAgent:         req.UserAgent,
		DeviceType:        getDeviceType(ua),
		Browser:           ua.Name,
		OS:                ua.OS,
		Country:           "VN", // TODO: Get from IP geolocation
		FingerprintHash:   fingerprint,
		CookieID:          cookieID,
		CookieExpiresAt:   timePtr(time.Now().Add(time.Duration(affiliate.CookieDurationDays) * 24 * time.Hour)),
		IsFirstClick:      s.isFirstClick(ctx, req.IPAddress, affiliate.ID),
		IsLastClick:       true, // This is the latest click
		ClickedAt:         time.Now(),
	}

	// 9. Save click
	if err := s.clickRepo.Create(ctx, click); err != nil {
		return nil, err
	}

	// 10. Update last click status for previous clicks
	s.updateLastClickStatus(ctx, req.IPAddress, affiliate.ID, clickID)

	// 11. Cache click for quick lookup
	s.cacheClick(ctx, click)

	return &ClickResult{
		ClickID:     clickID,
		RedirectURL: "/", // TODO: Get from campaign/product
		IsFraud:     false,
		Reason:      "",
	}, nil
}

// FraudCheckResult represents fraud detection result
type FraudCheckResult struct {
	IsFraud bool
	Reason  string
}

// checkFraud performs fraud detection checks
func (s *TrackingService) checkFraud(ctx context.Context, req TrackClickRequest, affiliateID uint) FraudCheckResult {
	// Check 1: IP rate limiting (max 10 clicks per hour per IP)
	ipKey := fmt.Sprintf("click:ip:%s", req.IPAddress)
	count, _ := s.cache.Incr(ctx, ipKey)
	if count == 1 {
		s.cache.Expire(ctx, ipKey, time.Hour)
	}
	if count > 10 {
		return FraudCheckResult{IsFraud: true, Reason: "IP rate limit exceeded"}
	}

	// Check 2: Same fingerprint recently (prevent duplicate clicks)
	fingerprint := s.generateFingerprint(req.IPAddress, req.UserAgent)
	exists, _ := s.clickRepo.CheckFingerprintExists(ctx, fingerprint, 5*time.Minute)
	if exists {
		return FraudCheckResult{IsFraud: true, Reason: "Duplicate fingerprint"}
	}

	// Check 3: Self-referral (if user is logged in)
	// TODO: Check if IP matches affiliate's own IP

	return FraudCheckResult{IsFraud: false, Reason: ""}
}

// generateFingerprint creates a device fingerprint
func (s *TrackingService) generateFingerprint(ip, userAgent string) string {
	hash := sha256.New()
	hash.Write([]byte(ip))
	hash.Write([]byte(userAgent))
	return hex.EncodeToString(hash.Sum(nil))[:32]
}

// generateClickID generates a unique click ID
func generateClickID() string {
	return "CLK" + uuid.New().String()[:16]
}

// getDeviceType determines device type from user agent
func getDeviceType(ua useragent.UserAgent) string {
	if ua.Mobile {
		return models.DeviceMobile
	}
	if ua.Tablet {
		return models.DeviceTablet
	}
	return models.DeviceDesktop
}

// isFirstClick checks if this is the first click from this IP for this affiliate
func (s *TrackingService) isFirstClick(ctx context.Context, ip string, affiliateID uint) bool {
	count, _ := s.clickRepo.CountClicksByIP(ctx, ip, 24*time.Hour)
	return count == 0
}

// updateLastClickStatus updates is_last_click for previous clicks
func (s *TrackingService) updateLastClickStatus(ctx context.Context, ip string, affiliateID uint, currentClickID string) {
	// Get recent clicks from this IP
	clicks, _, _ := s.clickRepo.List(ctx, 0, 10, map[string]interface{}{
		"ip_address":   ip,
		"affiliate_id": affiliateID,
	})

	// Update previous clicks to not be last click
	for _, click := range clicks {
		if click.ClickID != currentClickID {
			click.IsLastClick = false
			s.clickRepo.Update(ctx, &click)
		}
	}
}

// cacheClick caches click data for quick lookup
func (s *TrackingService) cacheClick(ctx context.Context, click *models.Click) {
	cacheKey := fmt.Sprintf("click:%s", click.ClickID)
	s.cache.Set(ctx, cacheKey, click, 24*time.Hour)
}

// GetClickByID retrieves a click by ID (from cache or DB)
func (s *TrackingService) GetClickByID(ctx context.Context, clickID string) (*models.Click, error) {
	// Try cache first
	var click models.Click
	found, _ := s.cache.Get(ctx, "click:"+clickID, &click)
	if found {
		return &click, nil
	}

	// Get from DB
	return s.clickRepo.GetByClickID(ctx, clickID)
}

// RecordConversionRequest represents a conversion tracking request
type RecordConversionRequest struct {
	ClickID      string
	OrderID      string
	OrderValue   float64
	Currency     string
	CustomerEmail string
	Products     []ConversionProduct
}

// ConversionProduct represents a product in conversion
type ConversionProduct struct {
	ProductID string
	Name      string
	Price     float64
	Quantity  int
}

// RecordConversion records a conversion and calculates commission
func (s *TrackingService) RecordConversion(ctx context.Context, req RecordConversionRequest) (*models.Conversion, error) {
	// 1. Get click data
	click, err := s.GetClickByID(ctx, req.ClickID)
	if err != nil {
		return nil, fmt.Errorf("click not found: %w", err)
	}
	if click == nil {
		return nil, fmt.Errorf("invalid click ID")
	}

	// 2. Check if conversion already exists for this order
	existing, _ := s.convRepo.GetByOrderID(ctx, req.OrderID)
	if existing != nil {
		return nil, fmt.Errorf("conversion already exists for this order")
	}

	// 3. Get affiliate for commission rates
	affiliate, err := s.affiliateRepo.GetByID(ctx, click.AffiliateID)
	if err != nil {
		return nil, err
	}

	// 4. Calculate commissions
	tier1Rate := affiliate.Tier1CommissionRate / 100
	tier1Commission := req.OrderValue * tier1Rate

	var tier2Commission float64
	var parentID *uint
	
	// If affiliate has parent (is Tier 2), calculate Tier 2 commission for parent
	if affiliate.ParentID != nil {
		parent, _ := s.affiliateRepo.GetByID(ctx, *affiliate.ParentID)
		if parent != nil {
			tier2Rate := parent.Tier2CommissionRate / 100
			tier2Commission = req.OrderValue * tier2Rate
			parentID = affiliate.ParentID
		}
	}

	// 5. Create conversion
	conversion := &models.Conversion{
		ConversionID:      generateConversionID(),
		ClickID:           req.ClickID,
		AffiliateID:       click.AffiliateID,
		ParentAffiliateID: parentID,
		CampaignID:        click.CampaignID,
		ProductID:         click.ProductID,
		ConversionType:    models.ConversionSale,
		OrderID:           req.OrderID,
		OrderValue:        req.OrderValue,
		Currency:          req.Currency,
		CustomerEmail:     &req.CustomerEmail,
		Tier1Commission:   tier1Commission,
		Tier2Commission:   tier2Commission,
		Status:            models.ConversionPending,
		ConvertedAt:       time.Now(),
	}

	// 6. Save conversion
	if err := s.convRepo.Create(ctx, conversion); err != nil {
		return nil, err
	}

	// 7. Update affiliate stats
	s.affiliateRepo.IncrementStats(ctx, click.AffiliateID, 0, 1, req.OrderValue)
	s.affiliateRepo.AddCommission(ctx, click.AffiliateID, tier1Commission, 0)

	// 8. Update parent stats if Tier 2
	if parentID != nil {
		s.affiliateRepo.AddCommission(ctx, *parentID, 0, tier2Commission)
	}

	return conversion, nil
}

// generateConversionID generates a unique conversion ID
func generateConversionID() string {
	return "CONV" + uuid.New().String()[:16]
}

// ValidateCoupon validates a coupon code
func (s *TrackingService) ValidateCoupon(ctx context.Context, code string) (*models.Coupon, error) {
	// TODO: Implement coupon validation
	return nil, nil
}

// timePtr returns a pointer to time
func timePtr(t time.Time) *time.Time {
	return &t
}

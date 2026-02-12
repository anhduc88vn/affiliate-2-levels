package handlers

import (
	"net/http"
	"strconv"

	"affiliate-system/internal/middleware"
	"affiliate-system/internal/models"
	"affiliate-system/internal/repository"
	"affiliate-system/internal/service"

	"github.com/gin-gonic/gin"
)

// AffiliateHandler handles affiliate-related requests
type AffiliateHandler struct {
	h              *Handler
	affiliateRepo  *repository.AffiliateRepository
	convRepo       *repository.ConversionRepository
	payoutRepo     *repository.PayoutRepository
	commissionSvc  *service.CommissionService
	payoutSvc      *service.PayoutService
}

// NewAffiliateHandler creates a new affiliate handler
func NewAffiliateHandler(h *Handler) *AffiliateHandler {
	return &AffiliateHandler{
		h:             h,
		affiliateRepo: repository.NewAffiliateRepository(h.DB.DB),
		convRepo:      repository.NewConversionRepository(h.DB.DB),
		payoutRepo:    repository.NewPayoutRepository(h.DB.DB),
		commissionSvc: service.NewCommissionService(
			repository.NewAffiliateRepository(h.DB.DB),
			repository.NewCommissionBalanceRepository(h.DB.DB),
			repository.NewConversionRepository(h.DB.DB),
			h.Cache,
		),
		payoutSvc: service.NewPayoutService(
			repository.NewPayoutRepository(h.DB.DB),
			repository.NewAffiliateRepository(h.DB.DB),
			repository.NewCommissionBalanceRepository(h.DB.DB),
			repository.NewConversionRepository(h.DB.DB),
			&h.Config.SePay,
		),
	}
}

// GetDashboard returns affiliate dashboard data
func (ah *AffiliateHandler) GetDashboard(c *gin.Context) {
	userID := middleware.GetUserID(c)

	profile, err := ah.affiliateRepo.GetByUserID(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}
	if profile == nil {
		c.JSON(http.StatusNotFound, errorResponse("AFFILIATE_NOT_FOUND", "Affiliate profile not found"))
		return
	}

	stats, err := ah.commissionSvc.GetAffiliateDashboardStats(c.Request.Context(), profile.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}

	c.JSON(http.StatusOK, successResponse(gin.H{
		"overview": gin.H{
			"total_clicks":       stats.Overview.TotalClicks,
			"total_conversions":  stats.Overview.TotalConversions,
			"conversion_rate":    stats.Overview.ConversionRate,
			"total_revenue":      stats.Overview.TotalRevenue,
		},
		"earnings": gin.H{
			"today":     stats.Earnings.Today,
			"this_week": stats.Earnings.ThisWeek,
			"this_month": stats.Earnings.ThisMonth,
			"total":     stats.Earnings.Total,
		},
		"tier_breakdown": gin.H{
			"tier1": gin.H{
				"clicks":      stats.TierBreakdown.Tier1.Clicks,
				"conversions": stats.TierBreakdown.Tier1.Conversions,
				"commission":  stats.TierBreakdown.Tier1.Commission,
			},
			"tier2": gin.H{
				"sub_affiliates": stats.TierBreakdown.Tier2.SubAffiliates,
				"commission":     stats.TierBreakdown.Tier2.Commission,
			},
		},
		"balance": gin.H{
			"pending":              stats.Balance.Pending,
			"approved":             stats.Balance.Approved,
			"available_for_payout": stats.Balance.AvailableForPayout,
		},
	}))
}

// GetProfile returns affiliate profile
func (ah *AffiliateHandler) GetProfile(c *gin.Context) {
	userID := middleware.GetUserID(c)

	profile, err := ah.affiliateRepo.GetByUserID(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}
	if profile == nil {
		c.JSON(http.StatusNotFound, errorResponse("AFFILIATE_NOT_FOUND", "Affiliate profile not found"))
		return
	}

	c.JSON(http.StatusOK, successResponse(profile))
}

// UpdateProfile updates affiliate profile
func (ah *AffiliateHandler) UpdateProfile(c *gin.Context) {
	userID := middleware.GetUserID(c)

	var req struct {
		FullName   string                 `json:"full_name"`
		Phone      string                 `json:"phone"`
		PayoutInfo map[string]interface{} `json:"payout_info"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, errorResponse("VALIDATION_ERROR", err.Error()))
		return
	}

	profile, err := ah.affiliateRepo.GetByUserID(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}
	if profile == nil {
		c.JSON(http.StatusNotFound, errorResponse("AFFILIATE_NOT_FOUND", "Affiliate profile not found"))
		return
	}

	// Update user info
	user, err := repository.NewUserRepository(ah.h.DB.DB).GetByID(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}

	if req.FullName != "" {
		user.FullName = req.FullName
	}
	if req.Phone != "" {
		user.Phone = req.Phone
	}

	if err := repository.NewUserRepository(ah.h.DB.DB).Update(c.Request.Context(), user); err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}

	// Update payout info
	if req.PayoutInfo != nil {
		profile.PayoutInfo = req.PayoutInfo
		if bankName, ok := req.PayoutInfo["bank_name"].(string); ok {
			profile.BankName = bankName
		}
		if accNum, ok := req.PayoutInfo["account_number"].(string); ok {
			profile.AccountNumber = accNum
		}
		if accHolder, ok := req.PayoutInfo["account_holder"].(string); ok {
			profile.AccountHolder = accHolder
		}
	}

	if err := ah.affiliateRepo.Update(c.Request.Context(), profile); err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}

	c.JSON(http.StatusOK, successResponse(gin.H{
		"message": "Profile updated successfully",
		"profile": profile,
	}))
}

// GetSubAffiliates returns sub-affiliates (Tier 1 only)
func (ah *AffiliateHandler) GetSubAffiliates(c *gin.Context) {
	userID := middleware.GetUserID(c)

	profile, err := ah.affiliateRepo.GetByUserID(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}
	if profile == nil {
		c.JSON(http.StatusNotFound, errorResponse("AFFILIATE_NOT_FOUND", "Affiliate profile not found"))
		return
	}

	if profile.IsTier2() {
		c.JSON(http.StatusForbidden, errorResponse("TIER2_CANNOT_ACCESS", "Tier 2 affiliates cannot access sub-affiliates"))
		return
	}

	subs, err := ah.affiliateRepo.GetSubAffiliates(c.Request.Context(), profile.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}

	c.JSON(http.StatusOK, successResponse(subs))
}

// GetNetworkTree returns network tree (Tier 1 only)
func (ah *AffiliateHandler) GetNetworkTree(c *gin.Context) {
	userID := middleware.GetUserID(c)

	profile, err := ah.affiliateRepo.GetByUserID(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}
	if profile == nil {
		c.JSON(http.StatusNotFound, errorResponse("AFFILIATE_NOT_FOUND", "Affiliate profile not found"))
		return
	}

	tree := ah.buildNetworkTree(c.Request.Context(), profile.ID, 2)

	c.JSON(http.StatusOK, successResponse(gin.H{
		"me": gin.H{
			"id":         profile.ID,
			"full_name":  profile.User.FullName,
			"avatar":     profile.User.AvatarURL,
			"tier":       profile.TierLevel,
			"commission": profile.TotalCommissionTier1 + profile.TotalCommissionTier2,
		},
		"tree": tree,
	}))
}

// buildNetworkTree builds recursive network tree
func (ah *AffiliateHandler) buildNetworkTree(ctx context.Context, parentID uint, depth int) []gin.H {
	if depth <= 0 {
		return nil
	}

	subs, err := ah.affiliateRepo.GetSubAffiliates(ctx, parentID)
	if err != nil {
		return nil
	}

	var tree []gin.H
	for _, sub := range subs {
		node := gin.H{
			"id":         sub.ID,
			"full_name":  sub.User.FullName,
			"avatar":     sub.User.AvatarURL,
			"tier":       sub.TierLevel,
			"joined_at":  sub.CreatedAt,
			"stats": gin.H{
				"revenue":        sub.TotalRevenue,
				"my_commission":  sub.TotalCommissionTier1,
			},
			"children": ah.buildNetworkTree(ctx, sub.ID, depth-1),
		}
		tree = append(tree, node)
	}

	return tree
}

// GetConversions returns affiliate conversions
func (ah *AffiliateHandler) GetConversions(c *gin.Context) {
	userID := middleware.GetUserID(c)

	profile, err := ah.affiliateRepo.GetByUserID(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}
	if profile == nil {
		c.JSON(http.StatusNotFound, errorResponse("AFFILIATE_NOT_FOUND", "Affiliate profile not found"))
		return
	}

	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	perPage, _ := strconv.Atoi(c.DefaultQuery("per_page", "20"))
	offset := (page - 1) * perPage

	filters := map[string]interface{}{
		"affiliate_id": profile.ID,
	}
	if status := c.Query("status"); status != "" {
		filters["status"] = status
	}

	conversions, total, err := ah.convRepo.List(c.Request.Context(), offset, perPage, filters)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    conversions,
		"pagination": gin.H{
			"page":        page,
			"per_page":    perPage,
			"total":       total,
			"total_pages": (total + int64(perPage) - 1) / int64(perPage),
		},
	})
}

// GetEarnings returns affiliate earnings
func (ah *AffiliateHandler) GetEarnings(c *gin.Context) {
	userID := middleware.GetUserID(c)

	profile, err := ah.affiliateRepo.GetByUserID(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}
	if profile == nil {
		c.JSON(http.StatusNotFound, errorResponse("AFFILIATE_NOT_FOUND", "Affiliate profile not found"))
		return
	}

	stats, err := ah.commissionSvc.GetAffiliateDashboardStats(c.Request.Context(), profile.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}

	c.JSON(http.StatusOK, successResponse(gin.H{
		"today":      stats.Earnings.Today,
		"this_week":  stats.Earnings.ThisWeek,
		"this_month": stats.Earnings.ThisMonth,
		"total":      stats.Earnings.Total,
	}))
}

// GetEarningsBreakdown returns earnings breakdown by tier
func (ah *AffiliateHandler) GetEarningsBreakdown(c *gin.Context) {
	userID := middleware.GetUserID(c)

	profile, err := ah.affiliateRepo.GetByUserID(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}
	if profile == nil {
		c.JSON(http.StatusNotFound, errorResponse("AFFILIATE_NOT_FOUND", "Affiliate profile not found"))
		return
	}

	period := c.DefaultQuery("period", "all")

	breakdown, err := ah.convRepo.GetAffiliateEarningsBreakdown(c.Request.Context(), profile.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}

	breakdown["summary"] = gin.H{
		"total_tier1": profile.TotalCommissionTier1,
		"total_tier2": profile.TotalCommissionTier2,
		"grand_total": profile.GetTotalCommission(),
	}

	_ = period

	c.JSON(http.StatusOK, successResponse(breakdown))
}

// GetPayouts returns affiliate payouts
func (ah *AffiliateHandler) GetPayouts(c *gin.Context) {
	userID := middleware.GetUserID(c)

	profile, err := ah.affiliateRepo.GetByUserID(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}
	if profile == nil {
		c.JSON(http.StatusNotFound, errorResponse("AFFILIATE_NOT_FOUND", "Affiliate profile not found"))
		return
	}

	payouts, err := ah.payoutSvc.GetPayoutHistory(c.Request.Context(), profile.ID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}

	c.JSON(http.StatusOK, successResponse(payouts))
}

// RequestPayout creates a payout request
func (ah *AffiliateHandler) RequestPayout(c *gin.Context) {
	userID := middleware.GetUserID(c)

	profile, err := ah.affiliateRepo.GetByUserID(c.Request.Context(), userID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}
	if profile == nil {
		c.JSON(http.StatusNotFound, errorResponse("AFFILIATE_NOT_FOUND", "Affiliate profile not found"))
		return
	}

	var req struct {
		Amount   float64 `json:"amount" binding:"required,min=100000"`
		Method   string  `json:"method" binding:"required"`
		BankInfo struct {
			BankName      string `json:"bank_name"`
			AccountNumber string `json:"account_number"`
			AccountHolder string `json:"account_holder"`
		} `json:"bank_info"`
	}

	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, errorResponse("VALIDATION_ERROR", err.Error()))
		return
	}

	payout, err := ah.payoutSvc.RequestPayout(c.Request.Context(), service.RequestPayoutRequest{
		AffiliateID: profile.ID,
		Amount:      req.Amount,
		Method:      req.Method,
		BankInfo: &service.BankInfo{
			BankName:      req.BankInfo.BankName,
			AccountNumber: req.BankInfo.AccountNumber,
			AccountHolder: req.BankInfo.AccountHolder,
		},
	})
	if err != nil {
		c.JSON(http.StatusBadRequest, errorResponse("PAYOUT_ERROR", err.Error()))
		return
	}

	c.JSON(http.StatusCreated, successResponse(payout))
}

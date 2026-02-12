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

// AdminHandler handles admin-related requests
type AdminHandler struct {
	h              *Handler
	affiliateRepo  *repository.AffiliateRepository
	convRepo       *repository.ConversionRepository
	commissionSvc  *service.CommissionService
}

// NewAdminHandler creates a new admin handler
func NewAdminHandler(h *Handler) *AdminHandler {
	return &AdminHandler{
		h:             h,
		affiliateRepo: repository.NewAffiliateRepository(h.DB.DB),
		convRepo:      repository.NewConversionRepository(h.DB.DB),
		commissionSvc: service.NewCommissionService(
			repository.NewAffiliateRepository(h.DB.DB),
			repository.NewCommissionBalanceRepository(h.DB.DB),
			repository.NewConversionRepository(h.DB.DB),
			h.Cache,
		),
	}
}

// Dashboard
func (ah *AdminHandler) GetDashboardStats(c *gin.Context) {
	stats, err := ah.commissionSvc.GetAdminDashboardStats(c.Request.Context())
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}

	c.JSON(http.StatusOK, successResponse(gin.H{
		"overview": gin.H{
			"total_affiliates":        stats.TotalAffiliates,
			"active_affiliates":       stats.ActiveAffiliates,
			"total_sub_affiliates":    stats.TotalSubAffiliates,
			"total_clicks_today":      stats.TodayClicks,
			"total_conversions_today": stats.TodayConversions,
			"revenue_today":           stats.TodayRevenue,
			"commission_today":        stats.TodayCommission,
		},
		"tier_breakdown": gin.H{
			"tier1_commission": stats.Tier1Commission,
			"tier2_commission": stats.Tier2Commission,
		},
	}))
}

func (ah *AdminHandler) GetDashboardCharts(c *gin.Context) {
	period := c.DefaultQuery("period", "30d")
	_ = period // TODO: Use period

	// TODO: Get real chart data
	charts := gin.H{
		"clicks": []gin.H{
			{"date": "2026-02-01", "value": 100},
			{"date": "2026-02-02", "value": 150},
		},
		"conversions": []gin.H{
			{"date": "2026-02-01", "value": 5},
			{"date": "2026-02-02", "value": 8},
		},
		"revenue": []gin.H{
			{"date": "2026-02-01", "value": 500000},
			{"date": "2026-02-02", "value": 750000},
		},
	}
	c.JSON(http.StatusOK, successResponse(charts))
}

// Affiliates
func (ah *AdminHandler) ListAffiliates(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	perPage, _ := strconv.Atoi(c.DefaultQuery("per_page", "20"))
	offset := (page - 1) * perPage

	filters := map[string]interface{}{}
	if status := c.Query("status"); status != "" {
		filters["status"] = status
	}

	affiliates, total, err := ah.affiliateRepo.List(c.Request.Context(), offset, perPage, filters)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data":    affiliates,
		"pagination": gin.H{
			"page":        page,
			"per_page":    perPage,
			"total":       total,
			"total_pages": (total + int64(perPage) - 1) / int64(perPage),
		},
	})
}

func (ah *AdminHandler) GetAffiliate(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, errorResponse("VALIDATION_ERROR", "Invalid ID"))
		return
	}

	affiliate, err := ah.affiliateRepo.GetByID(c.Request.Context(), uint(id))
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}
	if affiliate == nil {
		c.JSON(http.StatusNotFound, errorResponse("NOT_FOUND", "Affiliate not found"))
		return
	}

	c.JSON(http.StatusOK, successResponse(affiliate))
}

func (ah *AdminHandler) GetAffiliateTree(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, errorResponse("VALIDATION_ERROR", "Invalid ID"))
		return
	}

	affiliate, err := ah.affiliateRepo.GetByID(c.Request.Context(), uint(id))
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}
	if affiliate == nil {
		c.JSON(http.StatusNotFound, errorResponse("NOT_FOUND", "Affiliate not found"))
		return
	}

	subs, _ := ah.affiliateRepo.GetSubAffiliates(c.Request.Context(), affiliate.ID)

	c.JSON(http.StatusOK, successResponse(gin.H{
		"affiliate": affiliate,
		"sub_affiliates": subs,
	}))
}

func (ah *AdminHandler) UpdateAffiliateStatus(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, errorResponse("VALIDATION_ERROR", "Invalid ID"))
		return
	}

	var req struct {
		Status string `json:"status" binding:"required"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, errorResponse("VALIDATION_ERROR", err.Error()))
		return
	}

	affiliate, err := ah.affiliateRepo.GetByID(c.Request.Context(), uint(id))
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}
	if affiliate == nil {
		c.JSON(http.StatusNotFound, errorResponse("NOT_FOUND", "Affiliate not found"))
		return
	}

	// Get user and update status
	user, err := repository.NewUserRepository(ah.h.DB.DB).GetByID(c.Request.Context(), affiliate.UserID)
	if err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}

	user.Status = req.Status
	if err := repository.NewUserRepository(ah.h.DB.DB).Update(c.Request.Context(), user); err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}

	c.JSON(http.StatusOK, successResponse(gin.H{
		"id":     id,
		"status": req.Status,
	}))
}

// Campaigns
func (ah *AdminHandler) ListCampaigns(c *gin.Context) {
	c.JSON(http.StatusOK, successResponse(gin.H{"message": "List campaigns - TODO"}))
}

func (ah *AdminHandler) CreateCampaign(c *gin.Context) {
	c.JSON(http.StatusOK, successResponse(gin.H{"message": "Create campaign - TODO"}))
}

func (ah *AdminHandler) GetCampaign(c *gin.Context) {
	c.JSON(http.StatusOK, successResponse(gin.H{"message": "Get campaign - TODO"}))
}

func (ah *AdminHandler) UpdateCampaign(c *gin.Context) {
	c.JSON(http.StatusOK, successResponse(gin.H{"message": "Update campaign - TODO"}))
}

func (ah *AdminHandler) DeleteCampaign(c *gin.Context) {
	c.JSON(http.StatusOK, successResponse(gin.H{"message": "Delete campaign - TODO"}))
}

// Conversions
func (ah *AdminHandler) ListConversions(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	perPage, _ := strconv.Atoi(c.DefaultQuery("per_page", "20"))
	offset := (page - 1) * perPage

	filters := map[string]interface{}{}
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

func (ah *AdminHandler) ApproveConversion(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, errorResponse("VALIDATION_ERROR", "Invalid ID"))
		return
	}

	if err := ah.convRepo.UpdateStatus(c.Request.Context(), uint(id), models.ConversionApproved); err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}

	c.JSON(http.StatusOK, successResponse(gin.H{
		"id":     id,
		"status": models.ConversionApproved,
	}))
}

func (ah *AdminHandler) RejectConversion(c *gin.Context) {
	id, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, errorResponse("VALIDATION_ERROR", "Invalid ID"))
		return
	}

	if err := ah.convRepo.UpdateStatus(c.Request.Context(), uint(id), models.ConversionRejected); err != nil {
		c.JSON(http.StatusInternalServerError, errorResponse("INTERNAL_ERROR", err.Error()))
		return
	}

	c.JSON(http.StatusOK, successResponse(gin.H{
		"id":     id,
		"status": models.ConversionRejected,
	}))
}

// Payouts
func (ah *AdminHandler) ListPayouts(c *gin.Context) {
	c.JSON(http.StatusOK, successResponse(gin.H{"message": "List payouts - TODO"}))
}

func (ah *AdminHandler) ProcessPayout(c *gin.Context) {
	c.JSON(http.StatusOK, successResponse(gin.H{"message": "Process payout - TODO"}))
}

func (ah *AdminHandler) CompletePayout(c *gin.Context) {
	c.JSON(http.StatusOK, successResponse(gin.H{"message": "Complete payout - TODO"}))
}

func (ah *AdminHandler) GeneratePayoutQR(c *gin.Context) {
	c.JSON(http.StatusOK, successResponse(gin.H{"message": "Generate payout QR - TODO"}))
}

// SePay Transactions
func (ah *AdminHandler) ListSePayTransactions(c *gin.Context) {
	c.JSON(http.StatusOK, successResponse(gin.H{"message": "List SePay transactions - TODO"}))
}

func (ah *AdminHandler) MatchTransaction(c *gin.Context) {
	c.JSON(http.StatusOK, successResponse(gin.H{"message": "Match transaction - TODO"}))
}

// Settings
func (ah *AdminHandler) GetSettings(c *gin.Context) {
	c.JSON(http.StatusOK, successResponse(gin.H{"message": "Get settings - TODO"}))
}

func (ah *AdminHandler) UpdateSettings(c *gin.Context) {
	c.JSON(http.StatusOK, successResponse(gin.H{"message": "Update settings - TODO"}))
}

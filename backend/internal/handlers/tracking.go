package handlers

import (
	"net/http"

	"affiliate-system/internal/repository"
	"affiliate-system/internal/service"

	"github.com/gin-gonic/gin"
)

// TrackingHandler handles tracking-related requests
type TrackingHandler struct {
	h             *Handler
	trackingSvc   *service.TrackingService
}

// NewTrackingHandler creates a new tracking handler
func NewTrackingHandler(h *Handler) *TrackingHandler {
	return &TrackingHandler{
		h: h,
		trackingSvc: service.NewTrackingService(
			repository.NewClickRepository(h.DB.DB),
			repository.NewAffiliateRepository(h.DB.DB),
			repository.NewConversionRepository(h.DB.DB),
			h.Cache,
		),
	}
}

// TrackClick handles click tracking via redirect
func (th *TrackingHandler) TrackClick(c *gin.Context) {
	referralCode := c.Param("referral_code")
	
	// Get request info
	req := service.TrackClickRequest{
		ReferralCode: referralCode,
		LandingPage:  c.Query("landing_page"),
		IPAddress:    c.ClientIP(),
		UserAgent:    c.GetHeader("User-Agent"),
		CookieID:     c.Query("cookie_id"),
		SubID:        c.Query("sub_id"),
	}

	// Parse optional campaign/product
	if campaignID := c.Query("campaign_id"); campaignID != "" {
		// TODO: Parse campaign ID
	}

	// Track click
	result, err := th.trackingSvc.TrackClick(c.Request.Context(), req)
	if err != nil {
		c.Redirect(http.StatusFound, "/")
		return
	}

	// Set cookie if new
	if req.CookieID == "" {
		c.SetCookie("affiliate_click", result.ClickID, 3600*24*30, "/", "", false, true)
	}

	// Redirect to landing page
	redirectURL := result.RedirectURL
	if redirectURL == "" {
		redirectURL = "/"
	}
	c.Redirect(http.StatusFound, redirectURL)
}

// RecordClick handles click tracking via API (for SPAs)
func (th *TrackingHandler) RecordClick(c *gin.Context) {
	var req service.TrackClickRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, errorResponse("VALIDATION_ERROR", err.Error()))
		return
	}

	// Set IP and User-Agent from request
	req.IPAddress = c.ClientIP()
	req.UserAgent = c.GetHeader("User-Agent")

	result, err := th.trackingSvc.TrackClick(c.Request.Context(), req)
	if err != nil {
		c.JSON(http.StatusBadRequest, errorResponse("TRACKING_ERROR", err.Error()))
		return
	}

	c.JSON(http.StatusOK, successResponse(gin.H{
		"click_id":     result.ClickID,
		"redirect_url": result.RedirectURL,
		"is_fraud":     result.IsFraud,
		"cookie_id":    req.CookieID,
	}))
}

// RecordConversion handles conversion tracking (server-to-server)
func (th *TrackingHandler) RecordConversion(c *gin.Context) {
	var req service.RecordConversionRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, errorResponse("VALIDATION_ERROR", err.Error()))
		return
	}

	conversion, err := th.trackingSvc.RecordConversion(c.Request.Context(), req)
	if err != nil {
		c.JSON(http.StatusBadRequest, errorResponse("CONVERSION_ERROR", err.Error()))
		return
	}

	c.JSON(http.StatusOK, successResponse(gin.H{
		"conversion_id":    conversion.ConversionID,
		"order_id":         conversion.OrderID,
		"tier1_commission": conversion.Tier1Commission,
		"tier2_commission": conversion.Tier2Commission,
		"status":           conversion.Status,
	}))
}

// ValidateCoupon validates a coupon code
func (th *TrackingHandler) ValidateCoupon(c *gin.Context) {
	code := c.Param("code")
	
	coupon, err := th.trackingSvc.ValidateCoupon(c.Request.Context(), code)
	if err != nil {
		c.JSON(http.StatusOK, successResponse(gin.H{
			"valid": false,
			"error": err.Error(),
		}))
		return
	}

	if coupon == nil {
		c.JSON(http.StatusOK, successResponse(gin.H{
			"valid": false,
		}))
		return
	}

	c.JSON(http.StatusOK, successResponse(gin.H{
		"valid": true,
		"coupon": gin.H{
			"code":           coupon.Code,
			"discount_type":  coupon.DiscountType,
			"discount_value": coupon.DiscountValue,
		},
	}))
}

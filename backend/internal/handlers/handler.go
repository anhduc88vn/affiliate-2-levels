package handlers

import (
	"affiliate-system/internal/config"
	"affiliate-system/pkg/cache"
	"affiliate-system/pkg/database"
	
	"github.com/gin-gonic/gin"
)

// Handler holds all handler instances
type Handler struct {
	DB     *database.DB
	Cache  *cache.Cache
	Config *config.Config

	// Sub-handlers
	Auth      *AuthHandler
	Admin     *AdminHandler
	Affiliate *AffiliateHandler
	Tracking  *TrackingHandler
	Payment   *PaymentHandler
}

// NewHandler creates a new handler instance
func NewHandler(db *database.DB, cache *cache.Cache, cfg *config.Config) *Handler {
	h := &Handler{
		DB:     db,
		Cache:  cache,
		Config: cfg,
	}

	// Initialize sub-handlers
	h.Auth = NewAuthHandler(h)
	h.Admin = NewAdminHandler(h)
	h.Affiliate = NewAffiliateHandler(h)
	h.Tracking = NewTrackingHandler(h)
	h.Payment = NewPaymentHandler(h)

	return h
}

// Response helpers
func successResponse(data interface{}) gin.H {
	return gin.H{
		"success": true,
		"data":    data,
	}
}

func errorResponse(code, message string, details ...interface{}) gin.H {
	response := gin.H{
		"success": false,
		"error": gin.H{
			"code":    code,
			"message": message,
		},
	}
	
	if len(details) > 0 {
		response["error"].(gin.H)["details"] = details[0]
	}
	
	return response
}

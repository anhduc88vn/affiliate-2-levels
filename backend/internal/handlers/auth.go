package handlers

import (
	"net/http"

	"affiliate-system/internal/repository"
	"affiliate-system/internal/service"

	"github.com/gin-gonic/gin"
)

// RegisterRequest represents registration request
type RegisterRequest struct {
	Email        string `json:"email" binding:"required,email"`
	Password     string `json:"password" binding:"required,min=8"`
	FullName     string `json:"full_name" binding:"required"`
	Phone        string `json:"phone"`
	ReferralCode string `json:"referral_code"`
}

// LoginRequest represents login request
type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

// RefreshRequest represents token refresh request
type RefreshRequest struct {
	RefreshToken string `json:"refresh_token" binding:"required"`
}

// AuthHandler handles authentication-related requests
type AuthHandler struct {
	h       *Handler
	authSvc *service.AuthService
}

// NewAuthHandler creates a new auth handler
func NewAuthHandler(h *Handler) *AuthHandler {
	return &AuthHandler{
		h:       h,
		authSvc: service.NewAuthService(
			repository.NewUserRepository(h.DB.DB),
			repository.NewAffiliateRepository(h.DB.DB),
			h.Cache,
			&h.Config.JWT,
		),
	}
}

// Register handles user registration
func (ah *AuthHandler) Register(c *gin.Context) {
	var req RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, errorResponse("VALIDATION_ERROR", err.Error()))
		return
	}

	resp, err := ah.authSvc.Register(c.Request.Context(), service.RegisterRequest{
		Email:        req.Email,
		Password:     req.Password,
		FullName:     req.FullName,
		Phone:        req.Phone,
		ReferralCode: req.ReferralCode,
	})
	if err != nil {
		c.JSON(http.StatusBadRequest, errorResponse("REGISTRATION_FAILED", err.Error()))
		return
	}

	c.JSON(http.StatusCreated, successResponse(resp))
}

// Login handles user login
func (ah *AuthHandler) Login(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, errorResponse("VALIDATION_ERROR", err.Error()))
		return
	}

	resp, err := ah.authSvc.Login(c.Request.Context(), service.LoginRequest{
		Email:    req.Email,
		Password: req.Password,
	})
	if err != nil {
		c.JSON(http.StatusUnauthorized, errorResponse("INVALID_CREDENTIALS", err.Error()))
		return
	}

	c.JSON(http.StatusOK, successResponse(resp))
}

// Refresh handles token refresh
func (ah *AuthHandler) Refresh(c *gin.Context) {
	var req RefreshRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, errorResponse("VALIDATION_ERROR", err.Error()))
		return
	}

	// TODO: Implement token refresh
	c.JSON(http.StatusOK, successResponse(gin.H{
		"message": "Token refresh - TODO",
	}))
}

// Logout handles user logout
func (ah *AuthHandler) Logout(c *gin.Context) {
	// TODO: Implement logout (blacklist token)
	c.JSON(http.StatusOK, successResponse(gin.H{
		"message": "Logged out successfully",
	}))
}

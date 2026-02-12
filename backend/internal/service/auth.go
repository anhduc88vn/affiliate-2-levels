package service

import (
	"affiliate-system/internal/config"
	"affiliate-system/internal/models"
	"affiliate-system/internal/repository"
	"affiliate-system/pkg/cache"
	"context"
	"errors"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
)

// AuthService handles authentication business logic
type AuthService struct {
	userRepo     *repository.UserRepository
	affiliateRepo *repository.AffiliateRepository
	cache        *cache.Cache
	config       *config.JWTConfig
}

// NewAuthService creates a new auth service
func NewAuthService(
	userRepo *repository.UserRepository,
	affiliateRepo *repository.AffiliateRepository,
	cache *cache.Cache,
	config *config.JWTConfig,
) *AuthService {
	return &AuthService{
		userRepo:     userRepo,
		affiliateRepo: affiliateRepo,
		cache:        cache,
		config:       config,
	}
}

// RegisterRequest represents registration request
type RegisterRequest struct {
	Email        string
	Password     string
	FullName     string
	Phone        string
	ReferralCode string // Optional - for 2-tier signup
}

// LoginRequest represents login request
type LoginRequest struct {
	Email    string
	Password string
}

// AuthResponse represents authentication response
type AuthResponse struct {
	User         *models.User
	Token        string
	RefreshToken string
}

// Register creates a new user and affiliate profile
func (s *AuthService) Register(ctx context.Context, req RegisterRequest) (*AuthResponse, error) {
	// Check if email exists
	existing, err := s.userRepo.GetByEmail(ctx, req.Email)
	if err != nil {
		return nil, err
	}
	if existing != nil {
		return nil, errors.New("email already exists")
	}

	// Hash password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		return nil, err
	}

	// Create user
	user := &models.User{
		Email:        req.Email,
		PasswordHash: string(hashedPassword),
		FullName:     req.FullName,
		Phone:        req.Phone,
		Role:         models.RoleAffiliate,
		Status:       models.StatusPending,
	}

	if err := s.userRepo.Create(ctx, user); err != nil {
		return nil, err
	}

	// Create affiliate profile
	profile := &models.AffiliateProfile{
		UserID:              user.ID,
		ReferralCode:        generateReferralCode(),
		TierLevel:           1, // Default to Tier 1
		Tier1CommissionRate: 20.0,
		Tier2CommissionRate: 5.0,
		CookieDurationDays:  30,
		TwoTierEnabled:      true,
	}

	// If referral code provided, set parent and tier level
	if req.ReferralCode != "" {
		parent, err := s.affiliateRepo.GetByReferralCode(ctx, req.ReferralCode)
		if err != nil {
			return nil, err
		}
		if parent != nil {
			profile.ParentID = &parent.ID
			profile.TierLevel = 2 // This is a Tier 2 affiliate
		}
	}

	if err := s.affiliateRepo.Create(ctx, profile); err != nil {
		return nil, err
	}

	// Generate tokens
	token, refreshToken, err := s.generateTokens(user)
	if err != nil {
		return nil, err
	}

	return &AuthResponse{
		User:         user,
		Token:        token,
		RefreshToken: refreshToken,
	}, nil
}

// Login authenticates a user
func (s *AuthService) Login(ctx context.Context, req LoginRequest) (*AuthResponse, error) {
	// Get user by email
	user, err := s.userRepo.GetByEmail(ctx, req.Email)
	if err != nil {
		return nil, err
	}
	if user == nil {
		return nil, errors.New("invalid email or password")
	}

	// Check password
	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password)); err != nil {
		return nil, errors.New("invalid email or password")
	}

	// Check status
	if !user.IsActive() {
		return nil, errors.New("account is not active")
	}

	// Generate tokens
	token, refreshToken, err := s.generateTokens(user)
	if err != nil {
		return nil, err
	}

	return &AuthResponse{
		User:         user,
		Token:        token,
		RefreshToken: refreshToken,
	}, nil
}

// generateTokens generates JWT tokens
func (s *AuthService) generateTokens(user *models.User) (string, string, error) {
	// Access token
	accessClaims := jwt.MapClaims{
		"user_id": user.ID,
		"email":   user.Email,
		"role":    user.Role,
		"exp":     time.Now().Add(s.config.ExpiryDuration).Unix(),
	}
	accessToken := jwt.NewWithClaims(jwt.SigningMethodHS256, accessClaims)
	accessTokenString, err := accessToken.SignedString([]byte(s.config.Secret))
	if err != nil {
		return "", "", err
	}

	// Refresh token
	refreshClaims := jwt.MapClaims{
		"user_id": user.ID,
		"exp":     time.Now().Add(s.config.RefreshExpiry).Unix(),
	}
	refreshToken := jwt.NewWithClaims(jwt.SigningMethodHS256, refreshClaims)
	refreshTokenString, err := refreshToken.SignedString([]byte(s.config.Secret))
	if err != nil {
		return "", "", err
	}

	return accessTokenString, refreshTokenString, nil
}

// generateReferralCode generates a random referral code
func generateReferralCode() string {
	// TODO: Implement proper code generation
	// For now, return a simple code
	return "REF" + time.Now().Format("20060102150405")
}

package repository

import (
	"affiliate-system/internal/models"
	"context"
	"errors"

	"gorm.io/gorm"
)

// AffiliateRepository handles affiliate data access
type AffiliateRepository struct {
	db *gorm.DB
}

// NewAffiliateRepository creates a new affiliate repository
func NewAffiliateRepository(db *gorm.DB) *AffiliateRepository {
	return &AffiliateRepository{db: db}
}

// Create creates a new affiliate profile
func (r *AffiliateRepository) Create(ctx context.Context, profile *models.AffiliateProfile) error {
	return r.db.WithContext(ctx).Create(profile).Error
}

// GetByID gets affiliate by ID
func (r *AffiliateRepository) GetByID(ctx context.Context, id uint) (*models.AffiliateProfile, error) {
	var profile models.AffiliateProfile
	err := r.db.WithContext(ctx).Preload("User").First(&profile, id).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &profile, nil
}

// GetByUserID gets affiliate by user ID
func (r *AffiliateRepository) GetByUserID(ctx context.Context, userID uint) (*models.AffiliateProfile, error) {
	var profile models.AffiliateProfile
	err := r.db.WithContext(ctx).Preload("User").Where("user_id = ?", userID).First(&profile).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &profile, nil
}

// GetByReferralCode gets affiliate by referral code
func (r *AffiliateRepository) GetByReferralCode(ctx context.Context, code string) (*models.AffiliateProfile, error) {
	var profile models.AffiliateProfile
	err := r.db.WithContext(ctx).Where("referral_code = ?", code).First(&profile).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &profile, nil
}

// GetSubAffiliates gets sub-affiliates of a parent
func (r *AffiliateRepository) GetSubAffiliates(ctx context.Context, parentID uint) ([]models.AffiliateProfile, error) {
	var profiles []models.AffiliateProfile
	err := r.db.WithContext(ctx).
		Preload("User").
		Where("parent_id = ?", parentID).
		Find(&profiles).Error
	return profiles, err
}

// GetNetworkTree gets the full network tree
func (r *AffiliateRepository) GetNetworkTree(ctx context.Context, rootID uint) (*models.AffiliateProfile, error) {
	var profile models.AffiliateProfile
	// This requires recursive query, for now just get the root
	err := r.db.WithContext(ctx).Preload("User").First(&profile, rootID).Error
	if err != nil {
		return nil, err
	}
	return &profile, nil
}

// Update updates an affiliate profile
func (r *AffiliateRepository) Update(ctx context.Context, profile *models.AffiliateProfile) error {
	return r.db.WithContext(ctx).Save(profile).Error
}

// List lists affiliates with pagination and filters
func (r *AffiliateRepository) List(ctx context.Context, offset, limit int, filters map[string]interface{}) ([]models.AffiliateProfile, int64, error) {
	var profiles []models.AffiliateProfile
	var total int64

	db := r.db.WithContext(ctx).Model(&models.AffiliateProfile{}).Preload("User")

	// Apply filters
	for key, value := range filters {
		db = db.Where(key+" = ?", value)
	}

	if err := db.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	if err := db.Offset(offset).Limit(limit).Find(&profiles).Error; err != nil {
		return nil, 0, err
	}

	return profiles, total, nil
}

// CountSubAffiliates counts sub-affiliates
func (r *AffiliateRepository) CountSubAffiliates(ctx context.Context, parentID uint) (int64, error) {
	var count int64
	err := r.db.WithContext(ctx).Model(&models.AffiliateProfile{}).
		Where("parent_id = ?", parentID).
		Count(&count).Error
	return count, err
}

// IncrementStats increments affiliate stats
func (r *AffiliateRepository) IncrementStats(ctx context.Context, id uint, clicks, conversions int64, revenue float64) error {
	return r.db.WithContext(ctx).Model(&models.AffiliateProfile{}).
		Where("id = ?", id).
		Updates(map[string]interface{}{
			"total_clicks":       gorm.Expr("total_clicks + ?", clicks),
			"total_conversions":  gorm.Expr("total_conversions + ?", conversions),
			"total_revenue":      gorm.Expr("total_revenue + ?", revenue),
		}).Error
}

// AddCommission adds commission to affiliate
func (r *AffiliateRepository) AddCommission(ctx context.Context, id uint, tier1Amount, tier2Amount float64) error {
	return r.db.WithContext(ctx).Model(&models.AffiliateProfile{}).
		Where("id = ?", id).
		Updates(map[string]interface{}{
			"total_commission_tier1": gorm.Expr("total_commission_tier1 + ?", tier1Amount),
			"total_commission_tier2": gorm.Expr("total_commission_tier2 + ?", tier2Amount),
		}).Error
}

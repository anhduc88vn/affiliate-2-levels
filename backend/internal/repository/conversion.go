package repository

import (
	"affiliate-system/internal/models"
	"context"
	"errors"
	"time"

	"gorm.io/gorm"
)

// ConversionRepository handles conversion data access
type ConversionRepository struct {
	db *gorm.DB
}

// NewConversionRepository creates a new conversion repository
func NewConversionRepository(db *gorm.DB) *ConversionRepository {
	return &ConversionRepository{db: db}
}

// Create creates a new conversion
func (r *ConversionRepository) Create(ctx context.Context, conversion *models.Conversion) error {
	return r.db.WithContext(ctx).Create(conversion).Error
}

// GetByID gets conversion by ID
func (r *ConversionRepository) GetByID(ctx context.Context, id uint) (*models.Conversion, error) {
	var conversion models.Conversion
	err := r.db.WithContext(ctx).First(&conversion, id).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &conversion, nil
}

// GetByConversionID gets conversion by conversion ID string
func (r *ConversionRepository) GetByConversionID(ctx context.Context, conversionID string) (*models.Conversion, error) {
	var conversion models.Conversion
	err := r.db.WithContext(ctx).Where("conversion_id = ?", conversionID).First(&conversion).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &conversion, nil
}

// GetByOrderID gets conversion by order ID
func (r *ConversionRepository) GetByOrderID(ctx context.Context, orderID string) (*models.Conversion, error) {
	var conversion models.Conversion
	err := r.db.WithContext(ctx).Where("order_id = ?", orderID).First(&conversion).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &conversion, nil
}

// UpdateStatus updates conversion status
func (r *ConversionRepository) UpdateStatus(ctx context.Context, id uint, status string) error {
	updates := map[string]interface{}{
		"status": status,
	}

	if status == models.ConversionApproved {
		now := time.Now()
		updates["approved_at"] = &now
	}

	return r.db.WithContext(ctx).Model(&models.Conversion{}).
		Where("id = ?", id).
		Updates(updates).Error
}

// MarkAsPaid marks conversion as paid
func (r *ConversionRepository) MarkAsPaid(ctx context.Context, id uint) error {
	now := time.Now()
	return r.db.WithContext(ctx).Model(&models.Conversion{}).
		Where("id = ?", id).
		Updates(map[string]interface{}{
			"status":  models.ConversionPaid,
			"paid_at": &now,
		}).Error
}

// List lists conversions with pagination and filters
func (r *ConversionRepository) List(ctx context.Context, offset, limit int, filters map[string]interface{}) ([]models.Conversion, int64, error) {
	var conversions []models.Conversion
	var total int64

	db := r.db.WithContext(ctx).Model(&models.Conversion{})

	// Apply filters
	for key, value := range filters {
		db = db.Where(key+" = ?", value)
	}

	if err := db.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	if err := db.Order("created_at DESC").Offset(offset).Limit(limit).Find(&conversions).Error; err != nil {
		return nil, 0, err
	}

	return conversions, total, nil
}

// GetAffiliateStats gets affiliate conversion stats
func (r *ConversionRepository) GetAffiliateStats(ctx context.Context, affiliateID uint, startDate, endDate time.Time) (map[string]interface{}, error) {
	var result struct {
		TotalConversions int64
		TotalRevenue     float64
		TotalCommission  float64
	}

	err := r.db.WithContext(ctx).Model(&models.Conversion{}).
		Select("COUNT(*) as total_conversions, SUM(order_value) as total_revenue, SUM(total_commission) as total_commission").
		Where("affiliate_id = ?", affiliateID).
		Where("created_at BETWEEN ? AND ?", startDate, endDate).
		Scan(&result).Error

	if err != nil {
		return nil, err
	}

	return map[string]interface{}{
		"total_conversions": result.TotalConversions,
		"total_revenue":     result.TotalRevenue,
		"total_commission":  result.TotalCommission,
	}, nil
}

// GetPendingForPayout gets pending conversions ready for payout
func (r *ConversionRepository) GetPendingForPayout(ctx context.Context, affiliateID uint, minAmount float64) ([]models.Conversion, float64, error) {
	var conversions []models.Conversion
	var totalAmount float64

	// Get approved conversions
	err := r.db.WithContext(ctx).
		Where("affiliate_id = ?", affiliateID).
		Where("status = ?", models.ConversionApproved).
		Find(&conversions).Error
	if err != nil {
		return nil, 0, err
	}

	// Calculate total
	for _, c := range conversions {
		totalAmount += c.TotalCommission
	}

	return conversions, totalAmount, nil
}

// GetAffiliateEarningsBreakdown gets earnings breakdown by tier
func (r *ConversionRepository) GetAffiliateEarningsBreakdown(ctx context.Context, affiliateID uint) (map[string]interface{}, error) {
	var tier1Result struct {
		Commission float64
		Count      int64
	}
	var tier2Result struct {
		Commission float64
		Count      int64
	}

	// Tier 1 earnings (direct)
	err := r.db.WithContext(ctx).Model(&models.Conversion{}).
		Select("SUM(tier1_commission) as commission, COUNT(*) as count").
		Where("affiliate_id = ?", affiliateID).
		Scan(&tier1Result).Error
	if err != nil {
		return nil, err
	}

	// Tier 2 earnings (from sub-affiliates)
	err = r.db.WithContext(ctx).Model(&models.Conversion{}).
		Select("SUM(tier2_commission) as commission, COUNT(*) as count").
		Where("parent_affiliate_id = ?", affiliateID).
		Scan(&tier2Result).Error
	if err != nil {
		return nil, err
	}

	return map[string]interface{}{
		"tier1": map[string]interface{}{
			"commission": tier1Result.Commission,
			"count":      tier1Result.Count,
		},
		"tier2": map[string]interface{}{
			"commission": tier2Result.Commission,
			"count":      tier2Result.Count,
		},
	}, nil
}

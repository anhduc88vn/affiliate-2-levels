package repository

import (
	"affiliate-system/internal/models"
	"context"
	"errors"

	"gorm.io/gorm"
)

// PayoutRepository handles payout data access
type PayoutRepository struct {
	db *gorm.DB
}

// NewPayoutRepository creates a new payout repository
func NewPayoutRepository(db *gorm.DB) *PayoutRepository {
	return &PayoutRepository{db: db}
}

// Create creates a new payout
func (r *PayoutRepository) Create(ctx context.Context, payout *models.CommissionPayout) error {
	return r.db.WithContext(ctx).Create(payout).Error
}

// GetByID gets payout by ID
func (r *PayoutRepository) GetByID(ctx context.Context, id uint) (*models.CommissionPayout, error) {
	var payout models.CommissionPayout
	err := r.db.WithContext(ctx).First(&payout, id).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &payout, nil
}

// GetByPayoutID gets payout by payout ID string
func (r *PayoutRepository) GetByPayoutID(ctx context.Context, payoutID string) (*models.CommissionPayout, error) {
	var payout models.CommissionPayout
	err := r.db.WithContext(ctx).Where("payout_id = ?", payoutID).First(&payout).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &payout, nil
}

// GetByAffiliateID gets payouts for an affiliate
func (r *PayoutRepository) GetByAffiliateID(ctx context.Context, affiliateID uint) ([]models.CommissionPayout, error) {
	var payouts []models.CommissionPayout
	err := r.db.WithContext(ctx).
		Where("affiliate_id = ?", affiliateID).
		Order("requested_at DESC").
		Find(&payouts).Error
	return payouts, err
}

// GetByStatus gets payouts by status
func (r *PayoutRepository) GetByStatus(ctx context.Context, status string) ([]models.CommissionPayout, error) {
	var payouts []models.CommissionPayout
	err := r.db.WithContext(ctx).
		Where("status = ?", status).
		Order("requested_at ASC").
		Find(&payouts).Error
	return payouts, err
}

// Update updates a payout
func (r *PayoutRepository) Update(ctx context.Context, payout *models.CommissionPayout) error {
	return r.db.WithContext(ctx).Save(payout).Error
}

// List lists payouts with pagination
func (r *PayoutRepository) List(ctx context.Context, offset, limit int, filters map[string]interface{}) ([]models.CommissionPayout, int64, error) {
	var payouts []models.CommissionPayout
	var total int64

	db := r.db.WithContext(ctx).Model(&models.CommissionPayout{})

	for key, value := range filters {
		db = db.Where(key+" = ?", value)
	}

	if err := db.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	if err := db.Order("requested_at DESC").Offset(offset).Limit(limit).Find(&payouts).Error; err != nil {
		return nil, 0, err
	}

	return payouts, total, nil
}

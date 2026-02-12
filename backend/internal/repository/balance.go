package repository

import (
	"affiliate-system/internal/models"
	"context"
	"errors"
	"time"

	"gorm.io/gorm"
)

// CommissionBalanceRepository handles commission balance data access
type CommissionBalanceRepository struct {
	db *gorm.DB
}

// NewCommissionBalanceRepository creates a new balance repository
func NewCommissionBalanceRepository(db *gorm.DB) *CommissionBalanceRepository {
	return &CommissionBalanceRepository{db: db}
}

// GetByAffiliateID gets balance by affiliate ID
func (r *CommissionBalanceRepository) GetByAffiliateID(ctx context.Context, affiliateID uint) (*models.CommissionBalance, error) {
	var balance models.CommissionBalance
	err := r.db.WithContext(ctx).Where("affiliate_id = ?", affiliateID).First(&balance).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			// Create new balance if not exists
			balance = models.CommissionBalance{
				AffiliateID:    affiliateID,
				PendingAmount:  0,
				ApprovedAmount: 0,
				PaidAmount:     0,
				Tier1Pending:   0,
				Tier1Approved:  0,
				Tier2Pending:   0,
				Tier2Approved:  0,
				LastUpdated:    time.Now(),
			}
			if err := r.db.WithContext(ctx).Create(&balance).Error; err != nil {
				return nil, err
			}
			return &balance, nil
		}
		return nil, err
	}
	return &balance, nil
}

// Create creates a new balance record
func (r *CommissionBalanceRepository) Create(ctx context.Context, balance *models.CommissionBalance) error {
	return r.db.WithContext(ctx).Create(balance).Error
}

// Update updates a balance record
func (r *CommissionBalanceRepository) Update(ctx context.Context, balance *models.CommissionBalance) error {
	balance.LastUpdated = time.Now()
	return r.db.WithContext(ctx).Save(balance).Error
}

// AddPending adds to pending balance
func (r *CommissionBalanceRepository) AddPending(ctx context.Context, affiliateID uint, tier1Amount, tier2Amount float64) error {
	balance, err := r.GetByAffiliateID(ctx, affiliateID)
	if err != nil {
		return err
	}
	balance.AddPending(tier1Amount, tier2Amount)
	return r.Update(ctx, balance)
}

// MovePendingToApproved moves pending to approved
func (r *CommissionBalanceRepository) MovePendingToApproved(ctx context.Context, affiliateID uint, tier1Amount, tier2Amount float64) error {
	balance, err := r.GetByAffiliateID(ctx, affiliateID)
	if err != nil {
		return err
	}
	balance.MovePendingToApproved(tier1Amount, tier2Amount)
	return r.Update(ctx, balance)
}

// DeductForPayout deducts from approved balance for payout
func (r *CommissionBalanceRepository) DeductForPayout(ctx context.Context, affiliateID uint, amount float64) error {
	balance, err := r.GetByAffiliateID(ctx, affiliateID)
	if err != nil {
		return err
	}
	balance.DeductApproved(amount)
	return r.Update(ctx, balance)
}

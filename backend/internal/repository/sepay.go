package repository

import (
	"affiliate-system/internal/models"
	"context"
	"errors"

	"gorm.io/gorm"
)

// SePayRepository handles SePay transaction data access
type SePayRepository struct {
	db *gorm.DB
}

// NewSePayRepository creates a new SePay repository
func NewSePayRepository(db *gorm.DB) *SePayRepository {
	return &SePayRepository{db: db}
}

// Create creates a new SePay transaction
func (r *SePayRepository) Create(ctx context.Context, tx *models.SePayTransaction) error {
	return r.db.WithContext(ctx).Create(tx).Error
}

// GetByID gets transaction by ID
func (r *SePayRepository) GetByID(ctx context.Context, id uint) (*models.SePayTransaction, error) {
	var tx models.SePayTransaction
	err := r.db.WithContext(ctx).First(&tx, id).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &tx, nil
}

// GetBySePayID gets transaction by SePay ID
func (r *SePayRepository) GetBySePayID(ctx context.Context, sepayID int64) (*models.SePayTransaction, error) {
	var tx models.SePayTransaction
	err := r.db.WithContext(ctx).Where("sepay_id = ?", sepayID).First(&tx).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &tx, nil
}

// GetByReferenceCode gets transaction by reference code
func (r *SePayRepository) GetByReferenceCode(ctx context.Context, refCode string) (*models.SePayTransaction, error) {
	var tx models.SePayTransaction
	err := r.db.WithContext(ctx).Where("reference_code = ?", refCode).First(&tx).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &tx, nil
}

// Update updates a transaction
func (r *SePayRepository) Update(ctx context.Context, tx *models.SePayTransaction) error {
	return r.db.WithContext(ctx).Save(tx).Error
}

// List lists transactions with pagination and filters
func (r *SePayRepository) List(ctx context.Context, offset, limit int, filters map[string]interface{}) ([]models.SePayTransaction, int64, error) {
	var transactions []models.SePayTransaction
	var total int64

	db := r.db.WithContext(ctx).Model(&models.SePayTransaction{})

	// Apply filters
	for key, value := range filters {
		db = db.Where(key+" = ?", value)
	}

	if err := db.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	if err := db.Order("transaction_date DESC").Offset(offset).Limit(limit).Find(&transactions).Error; err != nil {
		return nil, 0, err
	}

	return transactions, total, nil
}

// GetUnmatchedIncoming gets unmatched incoming transactions
func (r *SePayRepository) GetUnmatchedIncoming(ctx context.Context, limit int) ([]models.SePayTransaction, error) {
	var transactions []models.SePayTransaction
	err := r.db.WithContext(ctx).
		Where("transfer_type = ?", models.TransferIn).
		Where("status = ?", models.SePayPending).
		Limit(limit).
		Find(&transactions).Error
	return transactions, err
}

// MatchTransaction matches a transaction to an order
func (r *SePayRepository) MatchTransaction(ctx context.Context, id uint, orderID, matchType string) error {
	return r.db.WithContext(ctx).Model(&models.SePayTransaction{}).
		Where("id = ?", id).
		Updates(map[string]interface{}{
			"status":             models.SePayMatched,
			"matched_order_id":   orderID,
			"matched_type":       matchType,
		}).Error
}

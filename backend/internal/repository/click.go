package repository

import (
	"affiliate-system/internal/models"
	"context"
	"errors"
	"time"

	"gorm.io/gorm"
)

// ClickRepository handles click tracking data access
type ClickRepository struct {
	db *gorm.DB
}

// NewClickRepository creates a new click repository
func NewClickRepository(db *gorm.DB) *ClickRepository {
	return &ClickRepository{db: db}
}

// Create creates a new click record
func (r *ClickRepository) Create(ctx context.Context, click *models.Click) error {
	return r.db.WithContext(ctx).Create(click).Error
}

// GetByID gets click by ID
func (r *ClickRepository) GetByID(ctx context.Context, id uint) (*models.Click, error) {
	var click models.Click
	err := r.db.WithContext(ctx).First(&click, id).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &click, nil
}

// GetByClickID gets click by click ID string
func (r *ClickRepository) GetByClickID(ctx context.Context, clickID string) (*models.Click, error) {
	var click models.Click
	err := r.db.WithContext(ctx).Where("click_id = ?", clickID).First(&click).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &click, nil
}

// GetByCookieID gets click by cookie ID
func (r *ClickRepository) GetByCookieID(ctx context.Context, cookieID string) (*models.Click, error) {
	var click models.Click
	err := r.db.WithContext(ctx).Where("cookie_id = ?", cookieID).First(&click).Error
	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return nil, nil
		}
		return nil, err
	}
	return &click, nil
}

// CountClicksByAffiliate counts clicks for an affiliate
func (r *ClickRepository) CountClicksByAffiliate(ctx context.Context, affiliateID uint, startDate, endDate time.Time) (int64, error) {
	var count int64
	err := r.db.WithContext(ctx).Model(&models.Click{}).
		Where("affiliate_id = ?", affiliateID).
		Where("clicked_at BETWEEN ? AND ?", startDate, endDate).
		Count(&count).Error
	return count, err
}

// CountClicksByIP counts clicks from an IP address in a time window
func (r *ClickRepository) CountClicksByIP(ctx context.Context, ipAddress string, window time.Duration) (int64, error) {
	var count int64
	since := time.Now().Add(-window)
	err := r.db.WithContext(ctx).Model(&models.Click{}).
		Where("ip_address = ?", ipAddress).
		Where("clicked_at > ?", since).
		Count(&count).Error
	return count, err
}

// CheckFingerprintExists checks if fingerprint exists recently
func (r *ClickRepository) CheckFingerprintExists(ctx context.Context, fingerprint string, window time.Duration) (bool, error) {
	var count int64
	since := time.Now().Add(-window)
	err := r.db.WithContext(ctx).Model(&models.Click{}).
		Where("fingerprint_hash = ?", fingerprint).
		Where("clicked_at > ?", since).
		Count(&count).Error
	if err != nil {
		return false, err
	}
	return count > 0, nil
}

// List lists clicks with pagination and filters
func (r *ClickRepository) List(ctx context.Context, offset, limit int, filters map[string]interface{}) ([]models.Click, int64, error) {
	var clicks []models.Click
	var total int64

	db := r.db.WithContext(ctx).Model(&models.Click{})

	// Apply filters
	for key, value := range filters {
		db = db.Where(key+" = ?", value)
	}

	if err := db.Count(&total).Error; err != nil {
		return nil, 0, err
	}

	if err := db.Order("clicked_at DESC").Offset(offset).Limit(limit).Find(&clicks).Error; err != nil {
		return nil, 0, err
	}

	return clicks, total, nil
}

// Update updates a click record
func (r *ClickRepository) Update(ctx context.Context, click *models.Click) error {
	return r.db.WithContext(ctx).Save(click).Error
}

// GetStats gets click statistics
func (r *ClickRepository) GetStats(ctx context.Context, affiliateID uint, startDate, endDate time.Time) (map[string]interface{}, error) {
	var totalClicks int64
	var uniqueIPs int64

	err := r.db.WithContext(ctx).Model(&models.Click{}).
		Where("affiliate_id = ?", affiliateID).
		Where("clicked_at BETWEEN ? AND ?", startDate, endDate).
		Count(&totalClicks).Error
	if err != nil {
		return nil, err
	}

	err = r.db.WithContext(ctx).Model(&models.Click{}).
		Where("affiliate_id = ?", affiliateID).
		Where("clicked_at BETWEEN ? AND ?", startDate, endDate).
		Select("COUNT(DISTINCT ip_address)").
		Scan(&uniqueIPs).Error
	if err != nil {
		return nil, err
	}

	return map[string]interface{}{
		"total_clicks": totalClicks,
		"unique_ips":   uniqueIPs,
	}, nil
}

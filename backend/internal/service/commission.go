package service

import (
	"affiliate-system/internal/models"
	"affiliate-system/internal/repository"
	"affiliate-system/pkg/cache"
	"context"
	"fmt"
	"time"
)

// CommissionService handles commission calculations and balance management
type CommissionService struct {
	affiliateRepo *repository.AffiliateRepository
	balanceRepo   *repository.CommissionBalanceRepository
	convRepo      *repository.ConversionRepository
	cache         *cache.Cache
}

// NewCommissionService creates a new commission service
func NewCommissionService(
	affiliateRepo *repository.AffiliateRepository,
	balanceRepo *repository.CommissionBalanceRepository,
	convRepo *repository.ConversionRepository,
	cache *cache.Cache,
) *CommissionService {
	return &CommissionService{
		affiliateRepo: affiliateRepo,
		balanceRepo:   balanceRepo,
		convRepo:      convRepo,
		cache:         cache,
	}
}

// CalculateCommissionForOrder calculates commission for an order
func (s *CommissionService) CalculateCommissionForOrder(
	ctx context.Context,
	affiliateID uint,
	orderValue float64,
	campaignID *uint,
) (*CommissionResult, error) {
	// Get affiliate
	affiliate, err := s.affiliateRepo.GetByID(ctx, affiliateID)
	if err != nil {
		return nil, err
	}
	if affiliate == nil {
		return nil, fmt.Errorf("affiliate not found")
	}

	// Calculate Tier 1 commission (direct affiliate)
	tier1Rate := affiliate.Tier1CommissionRate / 100
	tier1Commission := orderValue * tier1Rate

	result := &CommissionResult{
		Tier1Commission: tier1Commission,
		Tier1AffiliateID: affiliateID,
	}

	// Calculate Tier 2 commission (if affiliate has parent)
	if affiliate.ParentID != nil {
		parent, err := s.affiliateRepo.GetByID(ctx, *affiliate.ParentID)
		if err == nil && parent != nil {
			tier2Rate := parent.Tier2CommissionRate / 100
			result.Tier2Commission = orderValue * tier2Rate
			result.Tier2AffiliateID = affiliate.ParentID
		}
	}

	result.TotalCommission = result.Tier1Commission + result.Tier2Commission

	return result, nil
}

// CommissionResult represents commission calculation result
type CommissionResult struct {
	Tier1Commission   float64
	Tier2Commission   float64
	TotalCommission   float64
	Tier1AffiliateID  uint
	Tier2AffiliateID  *uint
}

// GetAffiliateDashboardStats gets real dashboard stats for an affiliate
func (s *CommissionService) GetAffiliateDashboardStats(ctx context.Context, affiliateID uint) (*DashboardStats, error) {
	// Get affiliate with current data
	affiliate, err := s.affiliateRepo.GetByID(ctx, affiliateID)
	if err != nil {
		return nil, err
	}

	// Get today's date range
	now := time.Now()
	startOfDay := time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, now.Location())
	startOfWeek := startOfDay.AddDate(0, 0, -int(now.Weekday()))
	startOfMonth := time.Date(now.Year(), now.Month(), 1, 0, 0, 0, 0, now.Location())

	// Get conversions for different periods
	todayStats, _ := s.getPeriodStats(ctx, affiliateID, startOfDay, now)
	weekStats, _ := s.getPeriodStats(ctx, affiliateID, startOfWeek, now)
	monthStats, _ := s.getPeriodStats(ctx, affiliateID, startOfMonth, now)

	// Get balance
	balance, _ := s.balanceRepo.GetByAffiliateID(ctx, affiliateID)
	if balance == nil {
		balance = &models.CommissionBalance{
			AffiliateID:    affiliateID,
			PendingAmount:  0,
			ApprovedAmount: 0,
			PaidAmount:     0,
		}
	}

	// Get Tier 2 sub-affiliates count
	var subAffiliateCount int64
	if affiliate.IsTier1() {
		subAffiliateCount, _ = s.affiliateRepo.CountSubAffiliates(ctx, affiliateID)
	}

	// Calculate conversion rate
	conversionRate := 0.0
	if affiliate.TotalClicks > 0 {
		conversionRate = float64(affiliate.TotalConversions) / float64(affiliate.TotalClicks) * 100
	}

	return &DashboardStats{
		Overview: OverviewStats{
			TotalClicks:          affiliate.TotalClicks,
			TotalConversions:     affiliate.TotalConversions,
			ConversionRate:       conversionRate,
			TotalRevenue:         affiliate.TotalRevenue,
			TodayClicks:          todayStats.Clicks,
			TodayConversions:     todayStats.Conversions,
			TodayRevenue:         todayStats.Revenue,
			TodayCommission:      todayStats.Commission,
		},
		Earnings: EarningsStats{
			Today:     todayStats.Commission,
			ThisWeek:  weekStats.Commission,
			ThisMonth: monthStats.Commission,
			Total:     affiliate.TotalCommissionTier1 + affiliate.TotalCommissionTier2,
		},
		TierBreakdown: TierBreakdownStats{
			Tier1: TierStats{
				Clicks:        affiliate.TotalClicks,
				Conversions:   affiliate.TotalConversions,
				Commission:    affiliate.TotalCommissionTier1,
			},
			Tier2: TierStats{
				SubAffiliates: int(subAffiliateCount),
				Commission:    affiliate.TotalCommissionTier2,
			},
		},
		Balance: BalanceStats{
			Pending:              balance.PendingAmount,
			Approved:             balance.ApprovedAmount,
			AvailableForPayout:   balance.ApprovedAmount,
		},
	}, nil
}

// periodStats represents stats for a time period
type periodStats struct {
	Clicks       int64
	Conversions  int64
	Revenue      float64
	Commission   float64
}

// getPeriodStats gets stats for a specific time period
func (s *CommissionService) getPeriodStats(ctx context.Context, affiliateID uint, start, end time.Time) (*periodStats, error) {
	stats := &periodStats{}

	// Get conversions in period
	filters := map[string]interface{}{
		"affiliate_id": affiliateID,
	}
	conversions, _, err := s.convRepo.List(ctx, 0, 1000, filters)
	if err != nil {
		return stats, err
	}

	for _, conv := range conversions {
		if conv.ConvertedAt.After(start) && conv.ConvertedAt.Before(end) {
			stats.Conversions++
			stats.Revenue += conv.OrderValue
			stats.Commission += conv.Tier1Commission
		}
	}

	return stats, nil
}

// DashboardStats represents dashboard statistics
type DashboardStats struct {
	Overview      OverviewStats
	Earnings      EarningsStats
	TierBreakdown TierBreakdownStats
	Balance       BalanceStats
}

type OverviewStats struct {
	TotalClicks          int64
	TotalConversions     int64
	ConversionRate       float64
	TotalRevenue         float64
	TodayClicks          int64
	TodayConversions     int64
	TodayRevenue         float64
	TodayCommission      float64
}

type EarningsStats struct {
	Today     float64
	ThisWeek  float64
	ThisMonth float64
	Total     float64
}

type TierBreakdownStats struct {
	Tier1 TierStats
	Tier2 TierStats
}

type TierStats struct {
	Clicks        int64
	Conversions   int64
	Commission    float64
	SubAffiliates int
}

type BalanceStats struct {
	Pending            float64
	Approved           float64
	AvailableForPayout float64
}

// GetAdminDashboardStats gets stats for admin dashboard
func (s *CommissionService) GetAdminDashboardStats(ctx context.Context) (*AdminDashboardStats, error) {
	// TODO: Aggregate stats from all affiliates
	return &AdminDashboardStats{
		TotalAffiliates:      0,
		ActiveAffiliates:     0,
		TotalSubAffiliates:   0,
		TodayClicks:          0,
		TodayConversions:     0,
		TodayRevenue:         0,
		TodayCommission:      0,
		Tier1Commission:      0,
		Tier2Commission:      0,
	}, nil
}

// AdminDashboardStats represents admin dashboard statistics
type AdminDashboardStats struct {
	TotalAffiliates      int64
	ActiveAffiliates     int64
	TotalSubAffiliates   int64
	TodayClicks          int64
	TodayConversions     int64
	TodayRevenue         float64
	TodayCommission      float64
	Tier1Commission      float64
	Tier2Commission      float64
}

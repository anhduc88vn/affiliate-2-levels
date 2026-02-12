package main

import (
	"context"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"affiliate-system/internal/config"
	"affiliate-system/internal/handlers"
	"affiliate-system/internal/middleware"
	"affiliate-system/internal/models"
	"affiliate-system/pkg/cache"
	"affiliate-system/pkg/database"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
)

func main() {
	// Load configuration
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("Failed to load configuration: %v", err)
	}

	// Set Gin mode
	if cfg.Env == "production" {
		gin.SetMode(gin.ReleaseMode)
	}

	// Initialize database
	db, err := database.New(&cfg.Database)
	if err != nil {
		log.Fatalf("Failed to connect to database: %v", err)
	}
	defer db.Close()

	// Run migrations
	if err := db.Migrate(
		&models.User{},
		&models.AffiliateProfile{},
		&models.Campaign{},
		&models.CampaignProduct{},
		&models.Coupon{},
		&models.Click{},
		&models.Conversion{},
		&models.CommissionBalance{},
		&models.CommissionPayout{},
		&models.SePayTransaction{},
	); err != nil {
		log.Fatalf("Failed to migrate database: %v", err)
	}

	// Initialize cache
	cacheClient := cache.New(&cfg.Redis)
	if err := cacheClient.Ping(context.Background()); err != nil {
		log.Printf("Warning: Redis connection failed: %v", err)
		log.Println("Continuing with local cache only...")
	}
	defer cacheClient.Close()

	// Initialize handlers
	handler := handlers.NewHandler(db, cacheClient, cfg)

	// Setup router
	router := setupRouter(cfg, handler)

	// Create HTTP server
	srv := &http.Server{
		Addr:    cfg.Server.GetAddr(),
		Handler: router,
	}

	// Start server in a goroutine
	go func() {
		log.Printf("🚀 Server starting on %s", cfg.Server.GetAddr())
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("Failed to start server: %v", err)
		}
	}()

	// Wait for interrupt signal
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	<-quit

	log.Println("⚠️  Shutting down server...")

	// Graceful shutdown with timeout
	ctx, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()

	if err := srv.Shutdown(ctx); err != nil {
		log.Fatalf("Server forced to shutdown: %v", err)
	}

	log.Println("✅ Server exited gracefully")
}

func setupRouter(cfg *config.Config, handler *handlers.Handler) *gin.Engine {
	router := gin.Default()

	// CORS middleware
	corsConfig := cors.DefaultConfig()
	corsConfig.AllowOrigins = []string{"*"} // Configure appropriately for production
	corsConfig.AllowHeaders = []string{"Origin", "Content-Type", "Accept", "Authorization"}
	corsConfig.AllowMethods = []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"}
	router.Use(cors.New(corsConfig))

	// Health check
	router.GET("/health", func(c *gin.Context) {
		c.JSON(http.StatusOK, gin.H{
			"status":    "healthy",
			"timestamp": time.Now().Unix(),
		})
	})

	// API routes
	api := router.Group("/api")
	{
		// Public routes
		api.POST("/auth/register", handler.Auth.Register)
		api.POST("/auth/login", handler.Auth.Login)
		api.POST("/auth/refresh", handler.Auth.Refresh)

		// Tracking routes (public)
		api.GET("/t/:referral_code", handler.Tracking.TrackClick)
		api.POST("/track/click", handler.Tracking.RecordClick)
		api.POST("/track/conversion", handler.Tracking.RecordConversion)
		api.GET("/track/validate-coupon/:code", handler.Tracking.ValidateCoupon)

		// SePay webhook (public, no auth)
		api.POST("/webhooks/sepay", handler.Payment.HandleSePayWebhook)

		// Payment QR (can be public or protected depending on requirements)
		api.GET("/payments/qr", handler.Payment.GenerateQRCode)

		// Protected routes
		authorized := api.Group("/")
		authorized.Use(middleware.JWTAuth(cfg.JWT.Secret))
		{
			// Auth
			authorized.POST("/auth/logout", handler.Auth.Logout)

			// Affiliate routes
			authorized.GET("/affiliate/dashboard", handler.Affiliate.GetDashboard)
			authorized.GET("/affiliate/profile", handler.Affiliate.GetProfile)
			authorized.PUT("/affiliate/profile", handler.Affiliate.UpdateProfile)
			authorized.GET("/affiliate/sub-affiliates", handler.Affiliate.GetSubAffiliates)
			authorized.GET("/affiliate/network-tree", handler.Affiliate.GetNetworkTree)
			authorized.GET("/affiliate/conversions", handler.Affiliate.GetConversions)
			authorized.GET("/affiliate/earnings", handler.Affiliate.GetEarnings)
			authorized.GET("/affiliate/earnings/breakdown", handler.Affiliate.GetEarningsBreakdown)
			authorized.GET("/affiliate/payouts", handler.Affiliate.GetPayouts)
			authorized.POST("/affiliate/payouts/request", handler.Affiliate.RequestPayout)
		}

		// Admin routes (require admin role)
		admin := api.Group("/admin")
		admin.Use(middleware.JWTAuth(cfg.JWT.Secret))
		admin.Use(middleware.RequireAdmin())
		{
			// Dashboard
			admin.GET("/dashboard/stats", handler.Admin.GetDashboardStats)
			admin.GET("/dashboard/charts", handler.Admin.GetDashboardCharts)

			// Affiliates
			admin.GET("/affiliates", handler.Admin.ListAffiliates)
			admin.GET("/affiliates/:id", handler.Admin.GetAffiliate)
			admin.GET("/affiliates/:id/tree", handler.Admin.GetAffiliateTree)
			admin.PUT("/affiliates/:id/status", handler.Admin.UpdateAffiliateStatus)

			// Campaigns
			admin.GET("/campaigns", handler.Admin.ListCampaigns)
			admin.POST("/campaigns", handler.Admin.CreateCampaign)
			admin.GET("/campaigns/:id", handler.Admin.GetCampaign)
			admin.PUT("/campaigns/:id", handler.Admin.UpdateCampaign)
			admin.DELETE("/campaigns/:id", handler.Admin.DeleteCampaign)

			// Conversions
			admin.GET("/conversions", handler.Admin.ListConversions)
			admin.PUT("/conversions/:id/approve", handler.Admin.ApproveConversion)
			admin.PUT("/conversions/:id/reject", handler.Admin.RejectConversion)

			// Payouts
			admin.GET("/payouts", handler.Admin.ListPayouts)
			admin.POST("/payouts/:id/process", handler.Admin.ProcessPayout)
			admin.POST("/payouts/:id/complete", handler.Admin.CompletePayout)
			admin.POST("/payouts/:id/generate-qr", handler.Admin.GeneratePayoutQR)

			// SePay Transactions
			admin.GET("/sepay/transactions", handler.Admin.ListSePayTransactions)
			admin.POST("/sepay/transactions/:id/match", handler.Admin.MatchTransaction)

			// Settings
			admin.GET("/settings", handler.Admin.GetSettings)
			admin.PUT("/settings", handler.Admin.UpdateSettings)
		}
	}

	return router
}

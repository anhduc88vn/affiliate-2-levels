package config

import (
	"log"
	"os"
	"strconv"
	"time"

	"github.com/caarlos0/env/v10"
	"github.com/joho/godotenv"
)

// Config holds all application configuration
type Config struct {
	// Server
	Server ServerConfig

	// Database
	Database DatabaseConfig

	// Redis
	Redis RedisConfig

	// JWT
	JWT JWTConfig

	// SePay
	SePay SePayConfig

	// Affiliate
	Affiliate AffiliateConfig

	// Fraud Detection
	Fraud FraudConfig

	// Environment
	Env       string
	LogLevel  string
}

// ServerConfig holds server-related configuration
type ServerConfig struct {
	Host string `env:"SERVER_HOST" envDefault:"0.0.0.0"`
	Port int    `env:"SERVER_PORT" envDefault:"8080"`
}

// DatabaseConfig holds database-related configuration
type DatabaseConfig struct {
	Host     string `env:"DB_HOST" envDefault:"localhost"`
	Port     int    `env:"DB_PORT" envDefault:"3306"`
	User     string `env:"DB_USER" envDefault:"root"`
	Password string `env:"DB_PASSWORD" envDefault:""`
	Name     string `env:"DB_NAME" envDefault:"affiliate_db"`
	Charset  string `env:"DB_CHARSET" envDefault:"utf8mb4"`
	ParseTime bool  `env:"DB_PARSE_TIME" envDefault:"true"`
	Loc      string `env:"DB_LOC" envDefault:"Local"`
}

// RedisConfig holds Redis-related configuration
type RedisConfig struct {
	Host     string `env:"REDIS_HOST" envDefault:"localhost"`
	Port     int    `env:"REDIS_PORT" envDefault:"6379"`
	Password string `env:"REDIS_PASSWORD" envDefault:""`
	DB       int    `env:"REDIS_DB" envDefault:"0"`
}

// JWTConfig holds JWT-related configuration
type JWTConfig struct {
	Secret            string        `env:"JWT_SECRET" envDefault:"your-secret-key"`
	ExpiryDuration    time.Duration `env:"JWT_EXPIRY_HOURS" envDefault:"24h"`
	RefreshExpiry     time.Duration `env:"JWT_REFRESH_EXPIRY_HOURS" envDefault:"168h"`
}

// SePayConfig holds SePay.vn payment configuration
type SePayConfig struct {
	AccountNumber   string `env:"SEPAY_ACCOUNT_NUMBER" envDefault:""`
	BankCode        string `env:"SEPAY_BANK_CODE" envDefault:"Vietcombank"`
	AccountHolder   string `env:"SEPAY_ACCOUNT_HOLDER" envDefault:""`
	WebhookSecret   string `env:"SEPAY_WEBHOOK_SECRET" envDefault:""`
	APIKey          string `env:"SEPAY_API_KEY" envDefault:""`
	APIURL          string `env:"SEPAY_API_URL" envDefault:"https://api.sepay.vn"`
	PayoutExpiryMin int    `env:"PAYOUT_EXPIRY_MINUTES" envDefault:"30"`
	MinPayoutAmount int    `env:"MINIMUM_PAYOUT_AMOUNT" envDefault:"100000"`
}

// AffiliateConfig holds affiliate system configuration
type AffiliateConfig struct {
	DefaultTier1Rate   float64 `env:"DEFAULT_TIER1_RATE" envDefault:"20.0"`
	DefaultTier2Rate   float64 `env:"DEFAULT_TIER2_RATE" envDefault:"5.0"`
	DefaultCookieDays  int     `env:"DEFAULT_COOKIE_DAYS" envDefault:"30"`
	TwoTierEnabled     bool    `env:"TWO_TIER_ENABLED" envDefault:"true"`
}

// FraudConfig holds fraud detection configuration
type FraudConfig struct {
	MaxClicksPerIPPerHour int  `env:"MAX_CLICKS_PER_IP_PER_HOUR" envDefault:"10"`
	SelfReferralBlock     bool `env:"SELF_REFERRAL_BLOCK" envDefault:"true"`
	FingerprintEnabled    bool `env:"FINGERPRINT_ENABLED" envDefault:"true"`
}

// Load loads configuration from environment variables
func Load() (*Config, error) {
	// Try to load .env file, but don't fail if it doesn't exist
	_ = godotenv.Load()

	cfg := &Config{}

	// Use env package to parse environment variables
	if err := env.Parse(cfg); err != nil {
		return nil, err
	}

	// Parse durations manually if needed
	if expiryHours := os.Getenv("JWT_EXPIRY_HOURS"); expiryHours != "" {
		hours, err := strconv.Atoi(expiryHours)
		if err == nil {
			cfg.JWT.ExpiryDuration = time.Duration(hours) * time.Hour
		}
	}

	if refreshExpiry := os.Getenv("JWT_REFRESH_EXPIRY_HOURS"); refreshExpiry != "" {
		hours, err := strconv.Atoi(refreshExpiry)
		if err == nil {
			cfg.JWT.RefreshExpiry = time.Duration(hours) * time.Hour
		}
	}

	// Set environment
	cfg.Env = os.Getenv("ENV")
	if cfg.Env == "" {
		cfg.Env = "development"
	}

	cfg.LogLevel = os.Getenv("LOG_LEVEL")
	if cfg.LogLevel == "" {
		cfg.LogLevel = "info"
	}

	// Validate required configurations
	if err := cfg.Validate(); err != nil {
		return nil, err
	}

	return cfg, nil
}

// Validate validates the configuration
func (c *Config) Validate() error {
	// Validate JWT secret
	if len(c.JWT.Secret) < 32 {
		log.Println("WARNING: JWT_SECRET should be at least 32 characters for security")
	}

	// Validate database configuration
	if c.Database.Password == "" {
		log.Println("WARNING: DB_PASSWORD is empty")
	}

	return nil
}

// GetDSN returns the database DSN string
func (c *DatabaseConfig) GetDSN() string {
	return c.User + ":" + c.Password + "@tcp(" + c.Host + ":" + strconv.Itoa(c.Port) + ")/" +
		c.Name + "?charset=" + c.Charset + "&parseTime=" + strconv.FormatBool(c.ParseTime) + "&loc=" + c.Loc
}

// GetAddr returns the Redis address
func (c *RedisConfig) GetAddr() string {
	return c.Host + ":" + strconv.Itoa(c.Port)
}

// GetAddr returns the server address
func (c *ServerConfig) GetAddr() string {
	return c.Host + ":" + strconv.Itoa(c.Port)
}

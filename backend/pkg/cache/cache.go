package cache

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"affiliate-system/internal/config"
	
	gocache "github.com/patrickmn/go-cache"
	"github.com/redis/go-redis/v9"
)

// Cache provides a two-layer caching system (local + Redis)
type Cache struct {
	local  *gocache.Cache
	redis  *redis.Client
	config *config.RedisConfig
}

// New creates a new cache instance
func New(cfg *config.RedisConfig) *Cache {
	// Initialize local cache (5 min default, 10 min cleanup)
	localCache := gocache.New(5*time.Minute, 10*time.Minute)

	// Initialize Redis client
	redisClient := redis.NewClient(&redis.Options{
		Addr:     cfg.GetAddr(),
		Password: cfg.Password,
		DB:       cfg.DB,
	})

	return &Cache{
		local:  localCache,
		redis:  redisClient,
		config: cfg,
	}
}

// Ping tests the Redis connection
func (c *Cache) Ping(ctx context.Context) error {
	return c.redis.Ping(ctx).Err()
}

// Close closes the Redis connection
func (c *Cache) Close() error {
	return c.redis.Close()
}

// Get retrieves a value from cache (local -> Redis)
func (c *Cache) Get(ctx context.Context, key string, dest interface{}) (bool, error) {
	// Try local cache first
	if val, found := c.local.Get(key); found {
		if err := copyValue(val, dest); err != nil {
			return false, err
		}
		return true, nil
	}

	// Try Redis
	val, err := c.redis.Get(ctx, key).Result()
	if err == redis.Nil {
		return false, nil
	}
	if err != nil {
		return false, err
	}

	// Deserialize and set to local cache
	if err := json.Unmarshal([]byte(val), dest); err != nil {
		return false, err
	}

	// Also set to local cache for faster access next time
	c.local.Set(key, dest, gocache.DefaultExpiration)

	return true, nil
}

// Set stores a value in both local and Redis cache
func (c *Cache) Set(ctx context.Context, key string, value interface{}, ttl time.Duration) error {
	// Set to local cache
	c.local.Set(key, value, ttl)

	// Serialize and set to Redis
	data, err := json.Marshal(value)
	if err != nil {
		return fmt.Errorf("failed to marshal value: %w", err)
	}

	return c.redis.Set(ctx, key, data, ttl).Err()
}

// Delete removes a value from both caches
func (c *Cache) Delete(ctx context.Context, key string) error {
	c.local.Delete(key)
	return c.redis.Del(ctx, key).Err()
}

// DeleteByPattern removes keys matching a pattern from Redis
func (c *Cache) DeleteByPattern(ctx context.Context, pattern string) error {
	// Get all matching keys
	keys, err := c.redis.Keys(ctx, pattern).Result()
	if err != nil {
		return err
	}

	if len(keys) == 0 {
		return nil
	}

	// Delete from Redis
	if err := c.redis.Del(ctx, keys...).Err(); err != nil {
		return err
	}

	// Delete from local cache (we need to iterate since go-cache doesn't support patterns)
	// Note: This is a simplified version. In production, you might want to track keys differently
	for _, key := range keys {
		c.local.Delete(key)
	}

	return nil
}

// FlushLocal clears the local cache
func (c *Cache) FlushLocal() {
	c.local.Flush()
}

// FlushAll clears both local and Redis cache
func (c *Cache) FlushAll(ctx context.Context) error {
	c.FlushLocal()
	return c.redis.FlushDB(ctx).Err()
}

// Incr increments a counter in Redis
func (c *Cache) Incr(ctx context.Context, key string) (int64, error) {
	return c.redis.Incr(ctx, key).Result()
}

// Expire sets expiration for a key
func (c *Cache) Expire(ctx context.Context, key string, ttl time.Duration) error {
	return c.redis.Expire(ctx, key, ttl).Err()
}

// copyValue copies a value using JSON serialization
func copyValue(src, dest interface{}) error {
	data, err := json.Marshal(src)
	if err != nil {
		return err
	}
	return json.Unmarshal(data, dest)
}

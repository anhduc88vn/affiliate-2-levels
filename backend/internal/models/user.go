package models

import (
	"time"

	"gorm.io/gorm"
)

// Role constants
const (
	RoleAdmin     = "admin"
	RoleAffiliate = "affiliate"
)

// Status constants
const (
	StatusActive   = "active"
	StatusInactive = "inactive"
	StatusPending  = "pending"
	StatusBanned   = "banned"
)

// User represents a system user (admin or affiliate)
type User struct {
	ID           uint           `gorm:"primaryKey" json:"id"`
	Email        string         `gorm:"uniqueIndex;size:255;not null" json:"email"`
	PasswordHash string         `gorm:"size:255;not null" json:"-"`
	FullName     string         `gorm:"size:255" json:"full_name"`
	Phone        string         `gorm:"size:20" json:"phone"`
	AvatarURL    string         `gorm:"size:500" json:"avatar_url,omitempty"`
	Role         string         `gorm:"size:20;default:'affiliate'" json:"role"`
	Status       string         `gorm:"size:20;default:'pending'" json:"status"`
	CreatedAt    time.Time      `json:"created_at"`
	UpdatedAt    time.Time      `json:"updated_at"`
	DeletedAt    gorm.DeletedAt `gorm:"index" json:"-"`

	// Relations
	AffiliateProfile *AffiliateProfile `json:"affiliate_profile,omitempty"`
}

// TableName specifies the table name
func (User) TableName() string {
	return "users"
}

// IsAdmin checks if user is admin
func (u *User) IsAdmin() bool {
	return u.Role == RoleAdmin
}

// IsActive checks if user is active
func (u *User) IsActive() bool {
	return u.Status == StatusActive
}

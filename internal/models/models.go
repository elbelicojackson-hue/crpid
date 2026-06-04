package models

import (
	"time"

	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"
)

// User represents a user in the system
type User struct {
	ID           uint           `gorm:"primaryKey" json:"id"`
	Email        string         `gorm:"uniqueIndex;not null" json:"email"`
	PasswordHash string         `gorm:"not null" json:"-"`
	Balance      float64        `gorm:"type:decimal(10,2);default:0" json:"balance"`
	Role         string         `gorm:"type:varchar(20);default:'user'" json:"role"`
	Status       string         `gorm:"type:varchar(20);default:'active'" json:"status"`
	ReferralCode string         `gorm:"uniqueIndex;not null" json:"referral_code"`
	InvitedBy    *uint          `gorm:"index" json:"invited_by,omitempty"`
	CreatedAt    time.Time      `gorm:"not null" json:"created_at"`
	UpdatedAt    time.Time      `gorm:"not null" json:"updated_at"`
	DeletedAt    gorm.DeletedAt `gorm:"index" json:"-"`

	// Relationships
	APIKeys        []APIKey        `gorm:"foreignKey:UserID;constraint:OnDelete:CASCADE" json:"api_keys,omitempty"`
	BillingRecords []BillingRecord `gorm:"foreignKey:UserID;constraint:OnDelete:CASCADE" json:"billing_records,omitempty"`
	Inviter        *User           `gorm:"foreignKey:InvitedBy" json:"inviter,omitempty"`
	Invitees       []User          `gorm:"foreignKey:InvitedBy" json:"invitees,omitempty"`
}

// TableName specifies the table name for User model
func (User) TableName() string {
	return "users"
}

// SetPassword hashes the plaintext password and stores it
func (u *User) SetPassword(password string) error {
	hash, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)
	if err != nil {
		return err
	}
	u.PasswordHash = string(hash)
	return nil
}

// CheckPassword compares the plaintext password with the stored hash
func (u *User) CheckPassword(password string) bool {
	err := bcrypt.CompareHashAndPassword([]byte(u.PasswordHash), []byte(password))
	return err == nil
}

// APIKey represents an API key for a user
type APIKey struct {
	ID        uint           `gorm:"primaryKey" json:"id"`
	UserID    uint           `gorm:"not null;index" json:"user_id"`
	Name      string         `gorm:"type:varchar(100);not null" json:"name"`
	Key       string         `gorm:"uniqueIndex;not null" json:"key"`
	Budget    float64        `gorm:"type:decimal(10,2);default:0" json:"budget"`
	Used      float64        `gorm:"type:decimal(10,2);default:0" json:"used"`
	ExpiresAt *time.Time     `json:"expires_at,omitempty"`
	Active    bool           `gorm:"default:true" json:"active"`
	CreatedAt time.Time      `gorm:"not null" json:"created_at"`
	UpdatedAt time.Time      `gorm:"not null" json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"-"`

	// Relationships
	User           User            `gorm:"foreignKey:UserID;constraint:OnDelete:CASCADE" json:"user,omitempty"`
	BillingRecords []BillingRecord `gorm:"foreignKey:KeyID;constraint:OnDelete:SET NULL" json:"billing_records,omitempty"`
}

// TableName specifies the table name for APIKey model
func (APIKey) TableName() string {
	return "api_keys"
}

// BillingRecord represents a billing transaction
type BillingRecord struct {
	ID        uint      `gorm:"primaryKey" json:"id"`
	UserID    uint      `gorm:"not null;index" json:"user_id"`
	KeyID     *uint     `gorm:"index" json:"key_id,omitempty"`
	Model     string    `gorm:"type:varchar(100);not null" json:"model"`
	Tokens    int       `gorm:"not null" json:"tokens"`
	Cost      float64   `gorm:"type:decimal(10,6);not null" json:"cost"`
	Type      string    `gorm:"type:varchar(20);not null" json:"type"`
	CreatedAt time.Time `gorm:"not null;index" json:"created_at"`

	// Relationships
	User   User    `gorm:"foreignKey:UserID;constraint:OnDelete:CASCADE" json:"user,omitempty"`
	APIKey *APIKey `gorm:"foreignKey:KeyID;constraint:OnDelete:SET NULL" json:"api_key,omitempty"`
}

// TableName specifies the table name for BillingRecord model
func (BillingRecord) TableName() string {
	return "billing_records"
}

// Model represents an AI model configuration
type Model struct {
	ID            uint           `gorm:"primaryKey" json:"id"`
	Name          string         `gorm:"type:varchar(100);not null" json:"name"`
	ModelID       string         `gorm:"uniqueIndex;type:varchar(100);not null" json:"model_id"`
	InputPrice    float64        `gorm:"type:decimal(10,6);not null" json:"input_price"`
	OutputPrice   float64        `gorm:"type:decimal(10,6);not null" json:"output_price"`
	ContextWindow int            `gorm:"not null" json:"context_window"`
	Rating        float64        `gorm:"type:decimal(3,2);default:0" json:"rating"`
	Active        bool           `gorm:"default:true" json:"active"`
	CreatedAt     time.Time      `gorm:"not null" json:"created_at"`
	UpdatedAt     time.Time      `gorm:"not null" json:"updated_at"`
	DeletedAt     gorm.DeletedAt `gorm:"index" json:"-"`
}

// TableName specifies the table name for Model model
func (Model) TableName() string {
	return "models"
}

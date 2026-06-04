package handlers

import (
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"net/http"
	"strconv"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"nexapi-pro/internal/models"
)

// KeyHandler handles API key-related requests
type KeyHandler struct {
	db *gorm.DB
}

// NewKeyHandler creates a new KeyHandler instance
func NewKeyHandler(db *gorm.DB) *KeyHandler {
	return &KeyHandler{
		db: db,
	}
}

// Request/Response DTOs

// CreateKeyRequest represents the request to create a new API key
type CreateKeyRequest struct {
	Name      string     `json:"name" binding:"required,min=1,max=100"`
	Budget    float64    `json:"budget"`
	ExpiresAt *time.Time `json:"expires_at,omitempty"`
}

// UpdateKeyRequest represents the request to update an API key
type UpdateKeyRequest struct {
	Name      *string    `json:"name,omitempty"`
	Budget    *float64   `json:"budget,omitempty"`
	ExpiresAt *time.Time `json:"expires_at,omitempty"`
	Active    *bool      `json:"active,omitempty"`
}

// KeyResponse represents the response containing API key data
type KeyResponse struct {
	Success bool        `json:"success"`
	Data    interface{} `json:"data,omitempty"`
	Error   string      `json:"error,omitempty"`
	Message string      `json:"message,omitempty"`
}

// APIKeyData represents a single API key in responses
type APIKeyData struct {
	ID        uint       `json:"id"`
	Name      string     `json:"name"`
	Key       string     `json:"key"`
	Budget    float64    `json:"budget"`
	Used      float64    `json:"used"`
	ExpiresAt *time.Time `json:"expires_at,omitempty"`
	Active    bool       `json:"active"`
	CreatedAt time.Time  `json:"created_at"`
	UpdatedAt time.Time  `json:"updated_at"`
}

// APIKeyListData represents a list of API keys
type APIKeyListData struct {
	Keys  []APIKeyData `json:"keys"`
	Total int64        `json:"total"`
}

// GetKeys retrieves all API keys for the authenticated user
func (h *KeyHandler) GetKeys(c *gin.Context) {
	// Get user from context (set by auth middleware)
	userInterface, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, KeyResponse{
			Success: false,
			Error:   "User not authenticated",
		})
		return
	}

	user, ok := userInterface.(*models.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, KeyResponse{
			Success: false,
			Error:   "Invalid user data in context",
		})
		return
	}

	// Fetch all API keys for the user
	var apiKeys []models.APIKey
	if err := h.db.Where("user_id = ?", user.ID).Order("created_at DESC").Find(&apiKeys).Error; err != nil {
		c.JSON(http.StatusInternalServerError, KeyResponse{
			Success: false,
			Error:   "Failed to fetch API keys",
			Message: err.Error(),
		})
		return
	}

	// Convert to response format
	keyData := make([]APIKeyData, len(apiKeys))
	for i, key := range apiKeys {
		keyData[i] = toAPIKeyData(&key)
	}

	c.JSON(http.StatusOK, KeyResponse{
		Success: true,
		Data: APIKeyListData{
			Keys:  keyData,
			Total: int64(len(keyData)),
		},
	})
}

// CreateKey generates a new API key for the authenticated user
func (h *KeyHandler) CreateKey(c *gin.Context) {
	var req CreateKeyRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, KeyResponse{
			Success: false,
			Error:   "Invalid request payload",
			Message: err.Error(),
		})
		return
	}

	// Get user from context
	userInterface, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, KeyResponse{
			Success: false,
			Error:   "User not authenticated",
		})
		return
	}

	user, ok := userInterface.(*models.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, KeyResponse{
			Success: false,
			Error:   "Invalid user data in context",
		})
		return
	}

	// Validate budget
	if req.Budget < 0 {
		c.JSON(http.StatusBadRequest, KeyResponse{
			Success: false,
			Error:   "Budget cannot be negative",
		})
		return
	}

	// Validate expiration date
	if req.ExpiresAt != nil && req.ExpiresAt.Before(time.Now()) {
		c.JSON(http.StatusBadRequest, KeyResponse{
			Success: false,
			Error:   "Expiration date must be in the future",
		})
		return
	}

	// Generate secure random API key
	apiKeyString, err := generateSecureAPIKey()
	if err != nil {
		c.JSON(http.StatusInternalServerError, KeyResponse{
			Success: false,
			Error:   "Failed to generate API key",
			Message: err.Error(),
		})
		return
	}

	// Create API key record
	apiKey := models.APIKey{
		UserID:    user.ID,
		Name:      strings.TrimSpace(req.Name),
		Key:       apiKeyString,
		Budget:    req.Budget,
		Used:      0,
		ExpiresAt: req.ExpiresAt,
		Active:    true,
	}

	if err := h.db.Create(&apiKey).Error; err != nil {
		c.JSON(http.StatusInternalServerError, KeyResponse{
			Success: false,
			Error:   "Failed to create API key",
			Message: err.Error(),
		})
		return
	}

	c.JSON(http.StatusCreated, KeyResponse{
		Success: true,
		Data:    toAPIKeyData(&apiKey),
		Message: "API key created successfully",
	})
}

// GetKey retrieves a single API key by ID
func (h *KeyHandler) GetKey(c *gin.Context) {
	keyIDStr := c.Param("id")
	keyID, err := strconv.ParseUint(keyIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, KeyResponse{
			Success: false,
			Error:   "Invalid key ID",
		})
		return
	}

	userInterface, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, KeyResponse{
			Success: false,
			Error:   "User not authenticated",
		})
		return
	}

	user, ok := userInterface.(*models.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, KeyResponse{
			Success: false,
			Error:   "Invalid user data in context",
		})
		return
	}

	var apiKey models.APIKey
	if err := h.db.Where("id = ? AND user_id = ?", keyID, user.ID).First(&apiKey).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, KeyResponse{
				Success: false,
				Error:   "API key not found",
			})
		} else {
			c.JSON(http.StatusInternalServerError, KeyResponse{
				Success: false,
				Error:   "Failed to fetch API key",
				Message: err.Error(),
			})
		}
		return
	}

	c.JSON(http.StatusOK, KeyResponse{
		Success: true,
		Data:    toAPIKeyData(&apiKey),
	})
}

// UpdateKey updates an existing API key's settings
func (h *KeyHandler) UpdateKey(c *gin.Context) {
	// Get key ID from URL parameter
	keyIDStr := c.Param("id")
	keyID, err := strconv.ParseUint(keyIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, KeyResponse{
			Success: false,
			Error:   "Invalid key ID",
		})
		return
	}

	var req UpdateKeyRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, KeyResponse{
			Success: false,
			Error:   "Invalid request payload",
			Message: err.Error(),
		})
		return
	}

	// Get user from context
	userInterface, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, KeyResponse{
			Success: false,
			Error:   "User not authenticated",
		})
		return
	}

	user, ok := userInterface.(*models.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, KeyResponse{
			Success: false,
			Error:   "Invalid user data in context",
		})
		return
	}

	// Fetch the API key
	var apiKey models.APIKey
	if err := h.db.Where("id = ? AND user_id = ?", keyID, user.ID).First(&apiKey).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, KeyResponse{
				Success: false,
				Error:   "API key not found",
			})
		} else {
			c.JSON(http.StatusInternalServerError, KeyResponse{
				Success: false,
				Error:   "Failed to fetch API key",
				Message: err.Error(),
			})
		}
		return
	}

	// Update fields if provided
	updates := make(map[string]interface{})

	if req.Name != nil {
		trimmedName := strings.TrimSpace(*req.Name)
		if len(trimmedName) == 0 || len(trimmedName) > 100 {
			c.JSON(http.StatusBadRequest, KeyResponse{
				Success: false,
				Error:   "Name must be between 1 and 100 characters",
			})
			return
		}
		updates["name"] = trimmedName
	}

	if req.Budget != nil {
		if *req.Budget < 0 {
			c.JSON(http.StatusBadRequest, KeyResponse{
				Success: false,
				Error:   "Budget cannot be negative",
			})
			return
		}
		updates["budget"] = *req.Budget
	}

	if req.ExpiresAt != nil {
		if req.ExpiresAt.Before(time.Now()) {
			c.JSON(http.StatusBadRequest, KeyResponse{
				Success: false,
				Error:   "Expiration date must be in the future",
			})
			return
		}
		updates["expires_at"] = *req.ExpiresAt
	}

	if req.Active != nil {
		updates["active"] = *req.Active
	}

	// Apply updates
	if len(updates) > 0 {
		if err := h.db.Model(&apiKey).Updates(updates).Error; err != nil {
			c.JSON(http.StatusInternalServerError, KeyResponse{
				Success: false,
				Error:   "Failed to update API key",
				Message: err.Error(),
			})
			return
		}
	}

	// Fetch updated key
	if err := h.db.Where("id = ?", keyID).First(&apiKey).Error; err != nil {
		c.JSON(http.StatusInternalServerError, KeyResponse{
			Success: false,
			Error:   "Failed to fetch updated API key",
		})
		return
	}

	c.JSON(http.StatusOK, KeyResponse{
		Success: true,
		Data:    toAPIKeyData(&apiKey),
		Message: "API key updated successfully",
	})
}

// DeleteKey deletes an API key
func (h *KeyHandler) DeleteKey(c *gin.Context) {
	// Get key ID from URL parameter
	keyIDStr := c.Param("id")
	keyID, err := strconv.ParseUint(keyIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, KeyResponse{
			Success: false,
			Error:   "Invalid key ID",
		})
		return
	}

	// Get user from context
	userInterface, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, KeyResponse{
			Success: false,
			Error:   "User not authenticated",
		})
		return
	}

	user, ok := userInterface.(*models.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, KeyResponse{
			Success: false,
			Error:   "Invalid user data in context",
		})
		return
	}

	// Verify the key belongs to the user before deleting
	var apiKey models.APIKey
	if err := h.db.Where("id = ? AND user_id = ?", keyID, user.ID).First(&apiKey).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, KeyResponse{
				Success: false,
				Error:   "API key not found",
			})
		} else {
			c.JSON(http.StatusInternalServerError, KeyResponse{
				Success: false,
				Error:   "Failed to fetch API key",
				Message: err.Error(),
			})
		}
		return
	}

	// Soft delete the API key
	if err := h.db.Delete(&apiKey).Error; err != nil {
		c.JSON(http.StatusInternalServerError, KeyResponse{
			Success: false,
			Error:   "Failed to delete API key",
			Message: err.Error(),
		})
		return
	}

	c.JSON(http.StatusOK, KeyResponse{
		Success: true,
		Message: "API key deleted successfully",
	})
}

// RotateKey rotates an API key's secret by generating a new key string
func (h *KeyHandler) RotateKey(c *gin.Context) {
	// Get key ID from URL parameter
	keyIDStr := c.Param("id")
	keyID, err := strconv.ParseUint(keyIDStr, 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, KeyResponse{
			Success: false,
			Error:   "Invalid key ID",
		})
		return
	}

	// Get user from context
	userInterface, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, KeyResponse{
			Success: false,
			Error:   "User not authenticated",
		})
		return
	}

	user, ok := userInterface.(*models.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, KeyResponse{
			Success: false,
			Error:   "Invalid user data in context",
		})
		return
	}

	// Fetch the API key
	var apiKey models.APIKey
	if err := h.db.Where("id = ? AND user_id = ?", keyID, user.ID).First(&apiKey).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, KeyResponse{
				Success: false,
				Error:   "API key not found",
			})
		} else {
			c.JSON(http.StatusInternalServerError, KeyResponse{
				Success: false,
				Error:   "Failed to fetch API key",
				Message: err.Error(),
			})
		}
		return
	}

	// Generate new secure API key
	newKeyString, err := generateSecureAPIKey()
	if err != nil {
		c.JSON(http.StatusInternalServerError, KeyResponse{
			Success: false,
			Error:   "Failed to generate new API key",
			Message: err.Error(),
		})
		return
	}

	// Update the key
	if err := h.db.Model(&apiKey).Update("key", newKeyString).Error; err != nil {
		c.JSON(http.StatusInternalServerError, KeyResponse{
			Success: false,
			Error:   "Failed to rotate API key",
			Message: err.Error(),
		})
		return
	}

	// Fetch updated key
	if err := h.db.Where("id = ?", keyID).First(&apiKey).Error; err != nil {
		c.JSON(http.StatusInternalServerError, KeyResponse{
			Success: false,
			Error:   "Failed to fetch rotated API key",
		})
		return
	}

	c.JSON(http.StatusOK, KeyResponse{
		Success: true,
		Data:    toAPIKeyData(&apiKey),
		Message: "API key rotated successfully",
	})
}

// Helper functions

// generateSecureAPIKey generates a cryptographically secure random API key
func generateSecureAPIKey() (string, error) {
	// Generate 32 bytes (256 bits) of random data
	bytes := make([]byte, 32)
	if _, err := rand.Read(bytes); err != nil {
		return "", fmt.Errorf("failed to generate random bytes: %w", err)
	}

	// Encode to hexadecimal and prefix with "nex_"
	keyString := "nex_" + hex.EncodeToString(bytes)
	return keyString, nil
}

// toAPIKeyData converts an APIKey model to APIKeyData DTO
func toAPIKeyData(key *models.APIKey) APIKeyData {
	return APIKeyData{
		ID:        key.ID,
		Name:      key.Name,
		Key:       key.Key,
		Budget:    key.Budget,
		Used:      key.Used,
		ExpiresAt: key.ExpiresAt,
		Active:    key.Active,
		CreatedAt: key.CreatedAt,
		UpdatedAt: key.UpdatedAt,
	}
}

package handlers

import (
	"crypto/rand"
	"encoding/hex"
	"fmt"
	"net/http"
	"regexp"
	"strings"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
	"golang.org/x/crypto/bcrypt"
	"gorm.io/gorm"

	"nexapi-pro/internal/config"
	"nexapi-pro/internal/models"
)

// AuthHandler handles authentication-related requests
type AuthHandler struct {
	db     *gorm.DB
	config *config.Config
}

// NewAuthHandler creates a new AuthHandler instance
func NewAuthHandler(db *gorm.DB, cfg *config.Config) *AuthHandler {
	return &AuthHandler{
		db:     db,
		config: cfg,
	}
}

// Request/Response DTOs

// RegisterRequest represents the registration request payload
type RegisterRequest struct {
	Email           string `json:"email" binding:"required,email"`
	Password        string `json:"password" binding:"required,min=8"`
	ConfirmPassword string `json:"confirm_password" binding:"required"`
	ReferralCode    string `json:"referral_code"`
}

// LoginRequest represents the login request payload
type LoginRequest struct {
	Email    string `json:"email" binding:"required,email"`
	Password string `json:"password" binding:"required"`
}

// RefreshTokenRequest represents the refresh token request payload
type RefreshTokenRequest struct {
	RefreshToken string `json:"refresh_token" binding:"required"`
}

// AuthResponse represents the authentication response
type AuthResponse struct {
	Success      bool        `json:"success"`
	Data         *AuthData   `json:"data,omitempty"`
	Error        string      `json:"error,omitempty"`
	Message      string      `json:"message,omitempty"`
}

// AuthData contains authentication tokens and user info
type AuthData struct {
	User         *UserResponse `json:"user"`
	AccessToken  string        `json:"access_token"`
	RefreshToken string        `json:"refresh_token"`
	ExpiresIn    int64         `json:"expires_in"`
}

// UserResponse represents user data in responses
type UserResponse struct {
	ID           uint      `json:"id"`
	Email        string    `json:"email"`
	Balance      float64   `json:"balance"`
	Role         string    `json:"role"`
	Status       string    `json:"status"`
	ReferralCode string    `json:"referral_code"`
	InvitedBy    *uint     `json:"invited_by,omitempty"`
	CreatedAt    time.Time `json:"created_at"`
	UpdatedAt    time.Time `json:"updated_at"`
}

// JWTClaims represents JWT token claims
type JWTClaims struct {
	UserID uint   `json:"user_id"`
	Email  string `json:"email"`
	Role   string `json:"role"`
	jwt.RegisteredClaims
}

// Register handles user registration
func (h *AuthHandler) Register(c *gin.Context) {
	var req RegisterRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, AuthResponse{
			Success: false,
			Error:   "Invalid request payload",
			Message: err.Error(),
		})
		return
	}

	// Validate password match
	if req.Password != req.ConfirmPassword {
		c.JSON(http.StatusBadRequest, AuthResponse{
			Success: false,
			Error:   "Passwords do not match",
		})
		return
	}

	// Validate password strength
	if err := validatePasswordStrength(req.Password); err != nil {
		c.JSON(http.StatusBadRequest, AuthResponse{
			Success: false,
			Error:   err.Error(),
		})
		return
	}

	// Normalize email
	req.Email = strings.ToLower(strings.TrimSpace(req.Email))

	// Check if user already exists
	var existingUser models.User
	if err := h.db.Where("email = ?", req.Email).First(&existingUser).Error; err == nil {
		c.JSON(http.StatusConflict, AuthResponse{
			Success: false,
			Error:   "User with this email already exists",
		})
		return
	}

	// Hash password
	hashedPassword, err := bcrypt.GenerateFromPassword([]byte(req.Password), bcrypt.DefaultCost)
	if err != nil {
		c.JSON(http.StatusInternalServerError, AuthResponse{
			Success: false,
			Error:   "Failed to process password",
		})
		return
	}

	// Handle referral code if provided
	var inviterID *uint
	if req.ReferralCode != "" {
		var inviter models.User
		if err := h.db.Where("referral_code = ? AND status = ?", req.ReferralCode, "active").First(&inviter).Error; err == nil {
			inviterID = &inviter.ID
		}
	}

	// Generate unique referral code
	referralCode, err := generateReferralCode()
	if err != nil {
		c.JSON(http.StatusInternalServerError, AuthResponse{
			Success: false,
			Error:   "Failed to generate referral code",
		})
		return
	}

	// Create user
	user := models.User{
		Email:        req.Email,
		PasswordHash: string(hashedPassword),
		Balance:      0,
		Role:         "user",
		Status:       "active",
		ReferralCode: referralCode,
		InvitedBy:    inviterID,
	}

	if err := h.db.Create(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, AuthResponse{
			Success: false,
			Error:   "Failed to create user",
			Message: err.Error(),
		})
		return
	}

	// Generate tokens
	accessToken, refreshToken, expiresIn, err := h.generateTokens(&user)
	if err != nil {
		c.JSON(http.StatusInternalServerError, AuthResponse{
			Success: false,
			Error:   "Failed to generate authentication tokens",
		})
		return
	}

	c.JSON(http.StatusCreated, AuthResponse{
		Success: true,
		Data: &AuthData{
			User:         toUserResponse(&user),
			AccessToken:  accessToken,
			RefreshToken: refreshToken,
			ExpiresIn:    expiresIn,
		},
		Message: "User registered successfully",
	})
}

// Login handles user login
func (h *AuthHandler) Login(c *gin.Context) {
	var req LoginRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, AuthResponse{
			Success: false,
			Error:   "Invalid request payload",
			Message: err.Error(),
		})
		return
	}

	// Normalize email
	req.Email = strings.ToLower(strings.TrimSpace(req.Email))

	// Find user by email
	var user models.User
	if err := h.db.Where("email = ?", req.Email).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, AuthResponse{
			Success: false,
			Error:   "Invalid email or password",
		})
		return
	}

	// Check user status
	if user.Status != "active" {
		c.JSON(http.StatusForbidden, AuthResponse{
			Success: false,
			Error:   fmt.Sprintf("Account is %s", user.Status),
		})
		return
	}

	// Verify password
	if err := bcrypt.CompareHashAndPassword([]byte(user.PasswordHash), []byte(req.Password)); err != nil {
		c.JSON(http.StatusUnauthorized, AuthResponse{
			Success: false,
			Error:   "Invalid email or password",
		})
		return
	}

	// Generate tokens
	accessToken, refreshToken, expiresIn, err := h.generateTokens(&user)
	if err != nil {
		c.JSON(http.StatusInternalServerError, AuthResponse{
			Success: false,
			Error:   "Failed to generate authentication tokens",
		})
		return
	}

	c.JSON(http.StatusOK, AuthResponse{
		Success: true,
		Data: &AuthData{
			User:         toUserResponse(&user),
			AccessToken:  accessToken,
			RefreshToken: refreshToken,
			ExpiresIn:    expiresIn,
		},
		Message: "Login successful",
	})
}

// Logout handles user logout
func (h *AuthHandler) Logout(c *gin.Context) {
	// Extract token from header
	token := extractTokenFromHeader(c)
	if token == "" {
		c.JSON(http.StatusBadRequest, AuthResponse{
			Success: false,
			Error:   "No token provided",
		})
		return
	}

	// In a production system, you would:
	// 1. Add token to a blacklist in Redis with TTL = remaining token lifetime
	// 2. Check blacklist in authentication middleware
	// For now, we just return success as the client should discard the token

	c.JSON(http.StatusOK, AuthResponse{
		Success: true,
		Message: "Logout successful",
	})
}

// RefreshToken handles token refresh
func (h *AuthHandler) RefreshToken(c *gin.Context) {
	var req RefreshTokenRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, AuthResponse{
			Success: false,
			Error:   "Invalid request payload",
			Message: err.Error(),
		})
		return
	}

	// Parse and validate refresh token
	claims, err := h.parseToken(req.RefreshToken)
	if err != nil {
		c.JSON(http.StatusUnauthorized, AuthResponse{
			Success: false,
			Error:   "Invalid or expired refresh token",
		})
		return
	}

	// Fetch user from database
	var user models.User
	if err := h.db.Where("id = ?", claims.UserID).First(&user).Error; err != nil {
		c.JSON(http.StatusUnauthorized, AuthResponse{
			Success: false,
			Error:   "User not found",
		})
		return
	}

	// Check user status
	if user.Status != "active" {
		c.JSON(http.StatusForbidden, AuthResponse{
			Success: false,
			Error:   fmt.Sprintf("Account is %s", user.Status),
		})
		return
	}

	// Generate new tokens
	accessToken, refreshToken, expiresIn, err := h.generateTokens(&user)
	if err != nil {
		c.JSON(http.StatusInternalServerError, AuthResponse{
			Success: false,
			Error:   "Failed to generate authentication tokens",
		})
		return
	}

	c.JSON(http.StatusOK, AuthResponse{
		Success: true,
		Data: &AuthData{
			User:         toUserResponse(&user),
			AccessToken:  accessToken,
			RefreshToken: refreshToken,
			ExpiresIn:    expiresIn,
		},
		Message: "Token refreshed successfully",
	})
}

// GetMe returns the current authenticated user's information
func (h *AuthHandler) GetMe(c *gin.Context) {
	// Get user from context (set by auth middleware)
	userInterface, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, AuthResponse{
			Success: false,
			Error:   "User not found in context",
		})
		return
	}

	user, ok := userInterface.(*models.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, AuthResponse{
			Success: false,
			Error:   "Invalid user data in context",
		})
		return
	}

	// Fetch fresh user data from database
	var freshUser models.User
	if err := h.db.Where("id = ?", user.ID).First(&freshUser).Error; err != nil {
		c.JSON(http.StatusNotFound, AuthResponse{
			Success: false,
			Error:   "User not found",
		})
		return
	}

	c.JSON(http.StatusOK, AuthResponse{
		Success: true,
		Data: &AuthData{
			User: toUserResponse(&freshUser),
		},
	})
}

// Helper functions

// generateTokens generates access and refresh tokens for a user
func (h *AuthHandler) generateTokens(user *models.User) (accessToken, refreshToken string, expiresIn int64, err error) {
	expiresIn = int64(h.config.JWT.ExpiresIn.Seconds())

	// Generate access token
	accessClaims := JWTClaims{
		UserID: user.ID,
		Email:  user.Email,
		Role:   user.Role,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(h.config.JWT.ExpiresIn)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Issuer:    "nexapi-pro",
			Subject:   fmt.Sprintf("%d", user.ID),
		},
	}

	accessTokenObj := jwt.NewWithClaims(jwt.SigningMethodHS256, accessClaims)
	accessToken, err = accessTokenObj.SignedString([]byte(h.config.JWT.Secret))
	if err != nil {
		return "", "", 0, err
	}

	// Generate refresh token (valid for 7 days)
	refreshClaims := JWTClaims{
		UserID: user.ID,
		Email:  user.Email,
		Role:   user.Role,
		RegisteredClaims: jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(7 * 24 * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
			Issuer:    "nexapi-pro",
			Subject:   fmt.Sprintf("%d", user.ID),
		},
	}

	refreshTokenObj := jwt.NewWithClaims(jwt.SigningMethodHS256, refreshClaims)
	refreshToken, err = refreshTokenObj.SignedString([]byte(h.config.JWT.Secret))
	if err != nil {
		return "", "", 0, err
	}

	return accessToken, refreshToken, expiresIn, nil
}

// parseToken parses and validates a JWT token
func (h *AuthHandler) parseToken(tokenString string) (*JWTClaims, error) {
	token, err := jwt.ParseWithClaims(tokenString, &JWTClaims{}, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", token.Header["alg"])
		}
		return []byte(h.config.JWT.Secret), nil
	})

	if err != nil {
		return nil, err
	}

	if claims, ok := token.Claims.(*JWTClaims); ok && token.Valid {
		return claims, nil
	}

	return nil, fmt.Errorf("invalid token")
}

// extractTokenFromHeader extracts the bearer token from Authorization header
func extractTokenFromHeader(c *gin.Context) string {
	bearerToken := c.GetHeader("Authorization")
	if bearerToken == "" {
		return ""
	}

	parts := strings.Split(bearerToken, " ")
	if len(parts) == 2 && strings.ToLower(parts[0]) == "bearer" {
		return parts[1]
	}

	return ""
}

// toUserResponse converts a User model to UserResponse DTO
func toUserResponse(user *models.User) *UserResponse {
	return &UserResponse{
		ID:           user.ID,
		Email:        user.Email,
		Balance:      user.Balance,
		Role:         user.Role,
		Status:       user.Status,
		ReferralCode: user.ReferralCode,
		InvitedBy:    user.InvitedBy,
		CreatedAt:    user.CreatedAt,
		UpdatedAt:    user.UpdatedAt,
	}
}

// generateReferralCode generates a unique referral code
func generateReferralCode() (string, error) {
	bytes := make([]byte, 6)
	if _, err := rand.Read(bytes); err != nil {
		return "", err
	}
	return strings.ToUpper(hex.EncodeToString(bytes)), nil
}

// validatePasswordStrength validates password complexity
func validatePasswordStrength(password string) error {
	if len(password) < 8 {
		return fmt.Errorf("password must be at least 8 characters long")
	}

	var (
		hasUpper   = false
		hasLower   = false
		hasNumber  = false
		hasSpecial = false
	)

	for _, char := range password {
		switch {
		case 'A' <= char && char <= 'Z':
			hasUpper = true
		case 'a' <= char && char <= 'z':
			hasLower = true
		case '0' <= char && char <= '9':
			hasNumber = true
		case strings.ContainsRune("!@#$%^&*()_+-=[]{}|;:,.<>?", char):
			hasSpecial = true
		}
	}

	if !hasUpper {
		return fmt.Errorf("password must contain at least one uppercase letter")
	}
	if !hasLower {
		return fmt.Errorf("password must contain at least one lowercase letter")
	}
	if !hasNumber {
		return fmt.Errorf("password must contain at least one number")
	}
	if !hasSpecial {
		return fmt.Errorf("password must contain at least one special character")
	}

	// Check for common patterns
	commonPatterns := []string{
		"password", "12345678", "qwerty", "abc123",
	}
	lowerPassword := strings.ToLower(password)
	for _, pattern := range commonPatterns {
		if strings.Contains(lowerPassword, pattern) {
			return fmt.Errorf("password contains common pattern and is not secure")
		}
	}

	return nil
}

// validateEmail validates email format (additional validation beyond Gin binding)
func validateEmail(email string) bool {
	emailRegex := regexp.MustCompile(`^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$`)
	return emailRegex.MatchString(email)
}

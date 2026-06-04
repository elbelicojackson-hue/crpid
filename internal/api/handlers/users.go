package handlers

import (
	"net/http"
	"strconv"
	"strings"

	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"nexapi-pro/internal/config"
	"nexapi-pro/internal/models"
)

// UserHandler handles user-related requests
type UserHandler struct {
	db     *gorm.DB
	config *config.Config
}

// NewUserHandler creates a new UserHandler instance
func NewUserHandler(db *gorm.DB, cfg *config.Config) *UserHandler {
	return &UserHandler{
		db:     db,
		config: cfg,
	}
}

// Request/Response DTOs

// UpdateUserRequest represents the update user request payload
type UpdateUserRequest struct {
	Email *string `json:"email" binding:"omitempty,email"`
}

// UpdateBalanceRequest represents the update balance request payload
type UpdateBalanceRequest struct {
	Balance float64 `json:"balance" binding:"required,gte=0"`
	Reason  string  `json:"reason" binding:"required"`
}

// UpdateStatusRequest represents the update status request payload
type UpdateStatusRequest struct {
	Status string `json:"status" binding:"required,oneof=active suspended banned"`
	Reason string `json:"reason" binding:"required"`
}

// UsersResponse represents the users list response
type UsersResponse struct {
	Success bool              `json:"success"`
	Data    *UsersData        `json:"data,omitempty"`
	Error   string            `json:"error,omitempty"`
	Message string            `json:"message,omitempty"`
}

// UsersData contains users list and pagination info
type UsersData struct {
	Users      []UserDetailResponse `json:"users"`
	Pagination *PaginationInfo      `json:"pagination"`
}

// UserDetailResponse represents detailed user data in responses
type UserDetailResponse struct {
	ID           uint      `json:"id"`
	Email        string    `json:"email"`
	Balance      float64   `json:"balance"`
	Role         string    `json:"role"`
	Status       string    `json:"status"`
	ReferralCode string    `json:"referral_code"`
	InvitedBy    *uint     `json:"invited_by,omitempty"`
	InviteeCount int64     `json:"invitee_count"`
	APIKeyCount  int64     `json:"api_key_count"`
	TotalSpent   float64   `json:"total_spent"`
	CreatedAt    string    `json:"created_at"`
	UpdatedAt    string    `json:"updated_at"`
}

// PaginationInfo represents pagination metadata
type PaginationInfo struct {
	Page       int   `json:"page"`
	PageSize   int   `json:"page_size"`
	Total      int64 `json:"total"`
	TotalPages int   `json:"total_pages"`
}

// UserAPIResponse represents single user API response
type UserAPIResponse struct {
	Success bool                `json:"success"`
	Data    *UserDetailResponse `json:"data,omitempty"`
	Error   string              `json:"error,omitempty"`
	Message string              `json:"message,omitempty"`
}

// UpdateProfile updates the authenticated user's own profile
// PUT /api/v1/users/me
func (h *UserHandler) UpdateProfile(c *gin.Context) {
	currentUser, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, UserAPIResponse{
			Success: false,
			Error:   "User not found in context",
		})
		return
	}

	user, ok := currentUser.(*models.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, UserAPIResponse{
			Success: false,
			Error:   "Invalid user data in context",
		})
		return
	}

	var req UpdateUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, UserAPIResponse{
			Success: false,
			Error:   "Invalid request payload",
			Message: err.Error(),
		})
		return
	}

	if req.Email != nil {
		normalizedEmail := strings.ToLower(strings.TrimSpace(*req.Email))
		var existingUser models.User
		if err := h.db.Where("email = ? AND id != ?", normalizedEmail, user.ID).First(&existingUser).Error; err == nil {
			c.JSON(http.StatusConflict, UserAPIResponse{
				Success: false,
				Error:   "Email already in use",
			})
			return
		}
		user.Email = normalizedEmail
	}

	if err := h.db.Save(user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, UserAPIResponse{
			Success: false,
			Error:   "Failed to update profile",
		})
		return
	}

	userDetail := h.getUserDetail(user)
	c.JSON(http.StatusOK, UserAPIResponse{
		Success: true,
		Data:    userDetail,
		Message: "Profile updated successfully",
	})
}

// ChangePassword changes the authenticated user's password
// PUT /api/v1/users/me/password
func (h *UserHandler) ChangePassword(c *gin.Context) {
	currentUser, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, UserAPIResponse{
			Success: false,
			Error:   "User not found in context",
		})
		return
	}

	user, ok := currentUser.(*models.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, UserAPIResponse{
			Success: false,
			Error:   "Invalid user data in context",
		})
		return
	}

	var req struct {
		CurrentPassword string `json:"current_password" binding:"required"`
		NewPassword     string `json:"new_password" binding:"required,min=6"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, UserAPIResponse{
			Success: false,
			Error:   "Invalid request payload",
			Message: err.Error(),
		})
		return
	}

	if !user.CheckPassword(req.CurrentPassword) {
		c.JSON(http.StatusBadRequest, UserAPIResponse{
			Success: false,
			Error:   "Current password is incorrect",
		})
		return
	}

	if err := user.SetPassword(req.NewPassword); err != nil {
		c.JSON(http.StatusInternalServerError, UserAPIResponse{
			Success: false,
			Error:   "Failed to hash new password",
		})
		return
	}

	if err := h.db.Save(user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, UserAPIResponse{
			Success: false,
			Error:   "Failed to update password",
		})
		return
	}

	c.JSON(http.StatusOK, UserAPIResponse{
		Success: true,
		Message: "Password changed successfully",
	})
}

// GetUser retrieves a user by ID
// GET /api/v1/users/:id
func (h *UserHandler) GetUser(c *gin.Context) {
	// Get user ID from path parameter
	userID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, UserAPIResponse{
			Success: false,
			Error:   "Invalid user ID",
		})
		return
	}

	// Get current user from context
	currentUser, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, UserAPIResponse{
			Success: false,
			Error:   "User not found in context",
		})
		return
	}

	authUser, ok := currentUser.(*models.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, UserAPIResponse{
			Success: false,
			Error:   "Invalid user data in context",
		})
		return
	}

	// Check permission: users can only view their own profile, admins can view any
	if authUser.Role != "admin" && authUser.ID != uint(userID) {
		c.JSON(http.StatusForbidden, UserAPIResponse{
			Success: false,
			Error:   "You don't have permission to view this user",
		})
		return
	}

	// Fetch user from database
	var user models.User
	if err := h.db.Where("id = ?", userID).First(&user).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, UserAPIResponse{
				Success: false,
				Error:   "User not found",
			})
			return
		}
		c.JSON(http.StatusInternalServerError, UserAPIResponse{
			Success: false,
			Error:   "Failed to fetch user",
		})
		return
	}

	// Get user statistics
	userDetail := h.getUserDetail(&user)

	c.JSON(http.StatusOK, UserAPIResponse{
		Success: true,
		Data:    userDetail,
	})
}

// UpdateUser updates user information
// PUT /api/v1/users/:id
func (h *UserHandler) UpdateUser(c *gin.Context) {
	// Get user ID from path parameter
	userID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, UserAPIResponse{
			Success: false,
			Error:   "Invalid user ID",
		})
		return
	}

	// Get current user from context
	currentUser, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, UserAPIResponse{
			Success: false,
			Error:   "User not found in context",
		})
		return
	}

	authUser, ok := currentUser.(*models.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, UserAPIResponse{
			Success: false,
			Error:   "Invalid user data in context",
		})
		return
	}

	// Check permission: users can only update their own profile, admins can update any
	if authUser.Role != "admin" && authUser.ID != uint(userID) {
		c.JSON(http.StatusForbidden, UserAPIResponse{
			Success: false,
			Error:   "You don't have permission to update this user",
		})
		return
	}

	// Parse request
	var req UpdateUserRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, UserAPIResponse{
			Success: false,
			Error:   "Invalid request payload",
			Message: err.Error(),
		})
		return
	}

	// Fetch user from database
	var user models.User
	if err := h.db.Where("id = ?", userID).First(&user).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, UserAPIResponse{
				Success: false,
				Error:   "User not found",
			})
			return
		}
		c.JSON(http.StatusInternalServerError, UserAPIResponse{
			Success: false,
			Error:   "Failed to fetch user",
		})
		return
	}

	// Update email if provided
	if req.Email != nil {
		normalizedEmail := strings.ToLower(strings.TrimSpace(*req.Email))

		// Check if email already exists (excluding current user)
		var existingUser models.User
		if err := h.db.Where("email = ? AND id != ?", normalizedEmail, userID).First(&existingUser).Error; err == nil {
			c.JSON(http.StatusConflict, UserAPIResponse{
				Success: false,
				Error:   "Email already in use",
			})
			return
		}

		user.Email = normalizedEmail
	}

	// Save changes
	if err := h.db.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, UserAPIResponse{
			Success: false,
			Error:   "Failed to update user",
		})
		return
	}

	// Get updated user detail
	userDetail := h.getUserDetail(&user)

	c.JSON(http.StatusOK, UserAPIResponse{
		Success: true,
		Data:    userDetail,
		Message: "User updated successfully",
	})
}

// GetUsers retrieves a list of users with pagination and filtering (Admin only)
// GET /api/v1/users
func (h *UserHandler) GetUsers(c *gin.Context) {
	// Get current user from context
	currentUser, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, UsersResponse{
			Success: false,
			Error:   "User not found in context",
		})
		return
	}

	authUser, ok := currentUser.(*models.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, UsersResponse{
			Success: false,
			Error:   "Invalid user data in context",
		})
		return
	}

	// Check admin permission
	if authUser.Role != "admin" {
		c.JSON(http.StatusForbidden, UsersResponse{
			Success: false,
			Error:   "Admin access required",
		})
		return
	}

	// Parse query parameters
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	if page < 1 {
		page = 1
	}

	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "20"))
	if pageSize < 1 || pageSize > 100 {
		pageSize = 20
	}

	// Filters
	role := c.Query("role")
	status := c.Query("status")
	search := c.Query("search")
	sortBy := c.DefaultQuery("sort_by", "created_at")
	sortOrder := c.DefaultQuery("sort_order", "desc")

	// Build query
	query := h.db.Model(&models.User{})

	// Apply filters
	if role != "" {
		query = query.Where("role = ?", role)
	}

	if status != "" {
		query = query.Where("status = ?", status)
	}

	if search != "" {
		searchPattern := "%" + search + "%"
		query = query.Where("email LIKE ? OR referral_code LIKE ?", searchPattern, searchPattern)
	}

	// Count total records
	var total int64
	if err := query.Count(&total).Error; err != nil {
		c.JSON(http.StatusInternalServerError, UsersResponse{
			Success: false,
			Error:   "Failed to count users",
		})
		return
	}

	// Apply sorting
	validSortFields := map[string]bool{
		"created_at": true,
		"updated_at": true,
		"email":      true,
		"balance":    true,
		"status":     true,
	}

	if !validSortFields[sortBy] {
		sortBy = "created_at"
	}

	if sortOrder != "asc" && sortOrder != "desc" {
		sortOrder = "desc"
	}

	orderClause := sortBy + " " + sortOrder

	// Fetch users with pagination
	var users []models.User
	offset := (page - 1) * pageSize
	if err := query.Order(orderClause).Limit(pageSize).Offset(offset).Find(&users).Error; err != nil {
		c.JSON(http.StatusInternalServerError, UsersResponse{
			Success: false,
			Error:   "Failed to fetch users",
		})
		return
	}

	// Convert to response format with statistics
	userResponses := make([]UserDetailResponse, 0, len(users))
	for i := range users {
		userDetail := h.getUserDetail(&users[i])
		userResponses = append(userResponses, *userDetail)
	}

	// Calculate total pages
	totalPages := int(total) / pageSize
	if int(total)%pageSize > 0 {
		totalPages++
	}

	c.JSON(http.StatusOK, UsersResponse{
		Success: true,
		Data: &UsersData{
			Users: userResponses,
			Pagination: &PaginationInfo{
				Page:       page,
				PageSize:   pageSize,
				Total:      total,
				TotalPages: totalPages,
			},
		},
	})
}

// UpdateUserBalance updates user balance (Admin only)
// POST /api/v1/users/:id/balance
func (h *UserHandler) UpdateUserBalance(c *gin.Context) {
	// Get user ID from path parameter
	userID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, UserAPIResponse{
			Success: false,
			Error:   "Invalid user ID",
		})
		return
	}

	// Get current user from context
	currentUser, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, UserAPIResponse{
			Success: false,
			Error:   "User not found in context",
		})
		return
	}

	authUser, ok := currentUser.(*models.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, UserAPIResponse{
			Success: false,
			Error:   "Invalid user data in context",
		})
		return
	}

	// Check admin permission
	if authUser.Role != "admin" {
		c.JSON(http.StatusForbidden, UserAPIResponse{
			Success: false,
			Error:   "Admin access required",
		})
		return
	}

	// Parse request
	var req UpdateBalanceRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, UserAPIResponse{
			Success: false,
			Error:   "Invalid request payload",
			Message: err.Error(),
		})
		return
	}

	// Fetch user from database
	var user models.User
	if err := h.db.Where("id = ?", userID).First(&user).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, UserAPIResponse{
				Success: false,
				Error:   "User not found",
			})
			return
		}
		c.JSON(http.StatusInternalServerError, UserAPIResponse{
			Success: false,
			Error:   "Failed to fetch user",
		})
		return
	}

	// Update balance
	oldBalance := user.Balance
	user.Balance = req.Balance

	// Save changes
	if err := h.db.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, UserAPIResponse{
			Success: false,
			Error:   "Failed to update balance",
		})
		return
	}

	// Create audit log record (optional - could be implemented with a separate audit log table)
	// For now, we'll just return success

	// Get updated user detail
	userDetail := h.getUserDetail(&user)

	c.JSON(http.StatusOK, UserAPIResponse{
		Success: true,
		Data:    userDetail,
		Message: "Balance updated successfully from " + strconv.FormatFloat(oldBalance, 'f', 2, 64) + " to " + strconv.FormatFloat(req.Balance, 'f', 2, 64),
	})
}

// UpdateUserStatus updates user status (Admin only)
// POST /api/v1/users/:id/status
func (h *UserHandler) UpdateUserStatus(c *gin.Context) {
	// Get user ID from path parameter
	userID, err := strconv.ParseUint(c.Param("id"), 10, 32)
	if err != nil {
		c.JSON(http.StatusBadRequest, UserAPIResponse{
			Success: false,
			Error:   "Invalid user ID",
		})
		return
	}

	// Get current user from context
	currentUser, exists := c.Get("user")
	if !exists {
		c.JSON(http.StatusUnauthorized, UserAPIResponse{
			Success: false,
			Error:   "User not found in context",
		})
		return
	}

	authUser, ok := currentUser.(*models.User)
	if !ok {
		c.JSON(http.StatusInternalServerError, UserAPIResponse{
			Success: false,
			Error:   "Invalid user data in context",
		})
		return
	}

	// Check admin permission
	if authUser.Role != "admin" {
		c.JSON(http.StatusForbidden, UserAPIResponse{
			Success: false,
			Error:   "Admin access required",
		})
		return
	}

	// Prevent admin from changing their own status
	if authUser.ID == uint(userID) {
		c.JSON(http.StatusBadRequest, UserAPIResponse{
			Success: false,
			Error:   "You cannot change your own status",
		})
		return
	}

	// Parse request
	var req UpdateStatusRequest
	if err := c.ShouldBindJSON(&req); err != nil {
		c.JSON(http.StatusBadRequest, UserAPIResponse{
			Success: false,
			Error:   "Invalid request payload",
			Message: err.Error(),
		})
		return
	}

	// Fetch user from database
	var user models.User
	if err := h.db.Where("id = ?", userID).First(&user).Error; err != nil {
		if err == gorm.ErrRecordNotFound {
			c.JSON(http.StatusNotFound, UserAPIResponse{
				Success: false,
				Error:   "User not found",
			})
			return
		}
		c.JSON(http.StatusInternalServerError, UserAPIResponse{
			Success: false,
			Error:   "Failed to fetch user",
		})
		return
	}

	// Update status
	oldStatus := user.Status
	user.Status = req.Status

	// Save changes
	if err := h.db.Save(&user).Error; err != nil {
		c.JSON(http.StatusInternalServerError, UserAPIResponse{
			Success: false,
			Error:   "Failed to update status",
		})
		return
	}

	// Create audit log record (optional - could be implemented with a separate audit log table)
	// For now, we'll just return success

	// Get updated user detail
	userDetail := h.getUserDetail(&user)

	c.JSON(http.StatusOK, UserAPIResponse{
		Success: true,
		Data:    userDetail,
		Message: "Status updated successfully from " + oldStatus + " to " + req.Status,
	})
}

// Helper functions

// getUserDetail retrieves detailed user information with statistics
func (h *UserHandler) getUserDetail(user *models.User) *UserDetailResponse {
	// Count invitees
	var inviteeCount int64
	h.db.Model(&models.User{}).Where("invited_by = ?", user.ID).Count(&inviteeCount)

	// Count API keys
	var apiKeyCount int64
	h.db.Model(&models.APIKey{}).Where("user_id = ?", user.ID).Count(&apiKeyCount)

	// Calculate total spent
	var totalSpent float64
	h.db.Model(&models.BillingRecord{}).
		Where("user_id = ?", user.ID).
		Select("COALESCE(SUM(cost), 0)").
		Scan(&totalSpent)

	return &UserDetailResponse{
		ID:           user.ID,
		Email:        user.Email,
		Balance:      user.Balance,
		Role:         user.Role,
		Status:       user.Status,
		ReferralCode: user.ReferralCode,
		InvitedBy:    user.InvitedBy,
		InviteeCount: inviteeCount,
		APIKeyCount:  apiKeyCount,
		TotalSpent:   totalSpent,
		CreatedAt:    user.CreatedAt.Format("2006-01-02T15:04:05Z07:00"),
		UpdatedAt:    user.UpdatedAt.Format("2006-01-02T15:04:05Z07:00"),
	}
}

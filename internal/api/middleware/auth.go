package middleware

import (
	"errors"
	"net/http"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/golang-jwt/jwt/v5"
)

const (
	AuthorizationHeader = "Authorization"
	BearerPrefix        = "Bearer "
	UserIDKey           = "user_id"
	UserRoleKey         = "user_role"
)

var (
	ErrMissingAuthHeader = errors.New("authorization header is required")
	ErrInvalidAuthFormat = errors.New("invalid authorization header format")
	ErrInvalidToken      = errors.New("invalid or expired token")
	ErrInsufficientPerms = errors.New("insufficient permissions")
)

// Claims represents the JWT claims structure
type Claims struct {
	UserID int64  `json:"user_id"`
	Role   string `json:"role"`
	jwt.RegisteredClaims
}

// AuthRequired validates JWT from Authorization header
// Sets user_id and user_role in gin context on success
func AuthRequired(jwtSecret string) gin.HandlerFunc {
	return func(c *gin.Context) {
		userID, role, err := extractAndValidateToken(c, jwtSecret)
		if err != nil {
			c.JSON(http.StatusUnauthorized, gin.H{
				"success": false,
				"error":   err.Error(),
			})
			c.Abort()
			return
		}

		c.Set(UserIDKey, userID)
		c.Set(UserRoleKey, role)
		c.Next()
	}
}

// AdminRequired checks that the authenticated user has admin role
// Must be used after AuthRequired middleware
func AdminRequired() gin.HandlerFunc {
	return func(c *gin.Context) {
		role, exists := c.Get(UserRoleKey)
		if !exists {
			c.JSON(http.StatusUnauthorized, gin.H{
				"success": false,
				"error":   "authentication required",
			})
			c.Abort()
			return
		}

		roleStr, ok := role.(string)
		if !ok || roleStr != "admin" {
			c.JSON(http.StatusForbidden, gin.H{
				"success": false,
				"error":   ErrInsufficientPerms.Error(),
			})
			c.Abort()
			return
		}

		c.Next()
	}
}

// ExtractUserFromToken extracts and validates JWT token, returning user ID and role
func ExtractUserFromToken(tokenString, jwtSecret string) (int64, string, error) {
	if tokenString == "" {
		return 0, "", ErrMissingAuthHeader
	}

	claims := &Claims{}
	token, err := jwt.ParseWithClaims(tokenString, claims, func(token *jwt.Token) (interface{}, error) {
		if _, ok := token.Method.(*jwt.SigningMethodHMAC); !ok {
			return nil, ErrInvalidToken
		}
		return []byte(jwtSecret), nil
	})

	if err != nil {
		return 0, "", ErrInvalidToken
	}

	if !token.Valid {
		return 0, "", ErrInvalidToken
	}

	return claims.UserID, claims.Role, nil
}

// extractAndValidateToken is a helper that extracts token from Authorization header
// and validates it using ExtractUserFromToken
func extractAndValidateToken(c *gin.Context, jwtSecret string) (int64, string, error) {
	authHeader := c.GetHeader(AuthorizationHeader)
	if authHeader == "" {
		return 0, "", ErrMissingAuthHeader
	}

	if !strings.HasPrefix(authHeader, BearerPrefix) {
		return 0, "", ErrInvalidAuthFormat
	}

	tokenString := strings.TrimPrefix(authHeader, BearerPrefix)
	return ExtractUserFromToken(tokenString, jwtSecret)
}

// GetUserID retrieves the authenticated user ID from gin context
// Returns 0 if not found or invalid type
func GetUserID(c *gin.Context) int64 {
	userID, exists := c.Get(UserIDKey)
	if !exists {
		return 0
	}

	id, ok := userID.(int64)
	if !ok {
		return 0
	}

	return id
}

// GetUserRole retrieves the authenticated user role from gin context
// Returns empty string if not found or invalid type
func GetUserRole(c *gin.Context) string {
	role, exists := c.Get(UserRoleKey)
	if !exists {
		return ""
	}

	roleStr, ok := role.(string)
	if !ok {
		return ""
	}

	return roleStr
}

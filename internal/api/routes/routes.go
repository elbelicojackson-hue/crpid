package routes

import (
	"github.com/gin-gonic/gin"
	"gorm.io/gorm"

	"nexapi-pro/internal/api/handlers"
	"nexapi-pro/internal/api/middleware"
	"nexapi-pro/internal/config"
)

// SetupRoutes configures all application routes with appropriate middleware
func SetupRoutes(router *gin.Engine, db *gorm.DB, cfg *config.Config) {
	// Initialize handlers
	authHandler := handlers.NewAuthHandler(db, cfg)
	userHandler := handlers.NewUserHandler(db, cfg)
	keyHandler := handlers.NewKeyHandler(db)

	// Health check endpoint (no auth required)
	router.GET("/health", func(c *gin.Context) {
		c.JSON(200, gin.H{
			"success": true,
			"status":  "healthy",
			"service": "nexapi-pro",
		})
	})

	// API v1 group
	v1 := router.Group("/api/v1")
	{
		// Public routes - Authentication endpoints
		authGroup := v1.Group("/auth")
		{
			authGroup.POST("/register", authHandler.Register)
			authGroup.POST("/login", authHandler.Login)
			authGroup.POST("/refresh", authHandler.RefreshToken)
			authGroup.POST("/logout", authHandler.Logout)
		}

		// Public route - List available models
		v1.GET("/models", func(c *gin.Context) {
			c.JSON(200, gin.H{
				"success": true,
				"data": gin.H{
					"models": []gin.H{
						{
							"id":          "gpt-4",
							"name":        "GPT-4",
							"provider":    "openai",
							"input_price": 0.03,
							"output_price": 0.06,
						},
						{
							"id":          "gpt-3.5-turbo",
							"name":        "GPT-3.5 Turbo",
							"provider":    "openai",
							"input_price": 0.0015,
							"output_price": 0.002,
						},
						{
							"id":          "claude-3-opus",
							"name":        "Claude 3 Opus",
							"provider":    "anthropic",
							"input_price": 0.015,
							"output_price": 0.075,
						},
						{
							"id":          "claude-3-sonnet",
							"name":        "Claude 3 Sonnet",
							"provider":    "anthropic",
							"input_price": 0.003,
							"output_price": 0.015,
						},
					},
				},
			})
		})

		// Protected routes - require authentication
		protected := v1.Group("")
		protected.Use(middleware.AuthRequired(cfg.JWT.Secret))
		{
			// User routes - authenticated users only
			userGroup := protected.Group("/users")
			{
				userGroup.GET("/me", authHandler.GetMe)
				userGroup.PUT("/me", userHandler.UpdateProfile)
				userGroup.PUT("/me/password", userHandler.ChangePassword)
			}

			// API Key routes - authenticated users only
			keyGroup := protected.Group("/keys")
			{
				keyGroup.GET("", keyHandler.GetKeys)
				keyGroup.POST("", keyHandler.CreateKey)
				keyGroup.GET("/:id", keyHandler.GetKey)
				keyGroup.PUT("/:id", keyHandler.UpdateKey)
				keyGroup.DELETE("/:id", keyHandler.DeleteKey)
				keyGroup.POST("/:id/regenerate", keyHandler.RotateKey)
			}

			// Account routes - authenticated users only
			accountGroup := protected.Group("/account")
			{
				accountGroup.GET("/balance", func(c *gin.Context) {
					userID := middleware.GetUserID(c)
					if userID == 0 {
						c.JSON(401, gin.H{
							"success": false,
							"error":   "unauthorized",
						})
						return
					}

					c.JSON(200, gin.H{
						"success": true,
						"data": gin.H{
							"user_id": userID,
							"balance": 0.0,
						},
					})
				})

				accountGroup.GET("/usage", func(c *gin.Context) {
					userID := middleware.GetUserID(c)
					if userID == 0 {
						c.JSON(401, gin.H{
							"success": false,
							"error":   "unauthorized",
						})
						return
					}

					c.JSON(200, gin.H{
						"success": true,
						"data": gin.H{
							"user_id":       userID,
							"total_requests": 0,
							"total_tokens":   0,
							"total_cost":     0.0,
						},
					})
				})

				accountGroup.GET("/transactions", func(c *gin.Context) {
					userID := middleware.GetUserID(c)
					if userID == 0 {
						c.JSON(401, gin.H{
							"success": false,
							"error":   "unauthorized",
						})
						return
					}

					c.JSON(200, gin.H{
						"success": true,
						"data": gin.H{
							"transactions": []gin.H{},
							"total":        0,
							"page":         1,
							"page_size":    20,
						},
					})
				})

				accountGroup.POST("/recharge", func(c *gin.Context) {
					userID := middleware.GetUserID(c)
					if userID == 0 {
						c.JSON(401, gin.H{
							"success": false,
							"error":   "unauthorized",
						})
						return
					}

					var req struct {
						Amount float64 `json:"amount" binding:"required,gt=0"`
					}

					if err := c.ShouldBindJSON(&req); err != nil {
						c.JSON(400, gin.H{
							"success": false,
							"error":   "invalid request",
							"message": err.Error(),
						})
						return
					}

					c.JSON(200, gin.H{
						"success": true,
						"data": gin.H{
							"transaction_id": "txn_placeholder",
							"amount":         req.Amount,
							"status":         "pending",
						},
						"message": "recharge initiated",
					})
				})
			}

			// Admin routes - require admin role
			adminGroup := protected.Group("/admin")
			adminGroup.Use(middleware.AdminRequired())
			{
				// User management
				adminGroup.GET("/users", func(c *gin.Context) {
					c.JSON(200, gin.H{
						"success": true,
						"data": gin.H{
							"users":     []gin.H{},
							"total":     0,
							"page":      1,
							"page_size": 20,
						},
					})
				})

				adminGroup.GET("/users/:id", func(c *gin.Context) {
					c.JSON(200, gin.H{
						"success": true,
						"data": gin.H{
							"id":    c.Param("id"),
							"email": "admin@example.com",
							"role":  "admin",
						},
					})
				})

				adminGroup.PUT("/users/:id", func(c *gin.Context) {
					c.JSON(200, gin.H{
						"success": true,
						"message": "user updated successfully",
					})
				})

				adminGroup.DELETE("/users/:id", func(c *gin.Context) {
					c.JSON(200, gin.H{
						"success": true,
						"message": "user deleted successfully",
					})
				})

				adminGroup.PUT("/users/:id/status", func(c *gin.Context) {
					var req struct {
						Status string `json:"status" binding:"required,oneof=active suspended banned"`
					}

					if err := c.ShouldBindJSON(&req); err != nil {
						c.JSON(400, gin.H{
							"success": false,
							"error":   "invalid request",
							"message": err.Error(),
						})
						return
					}

					c.JSON(200, gin.H{
						"success": true,
						"message": "user status updated successfully",
					})
				})

				// System statistics
				adminGroup.GET("/stats", func(c *gin.Context) {
					c.JSON(200, gin.H{
						"success": true,
						"data": gin.H{
							"total_users":    0,
							"active_users":   0,
							"total_requests": 0,
							"total_revenue":  0.0,
						},
					})
				})

				// API key management
				adminGroup.GET("/keys", func(c *gin.Context) {
					c.JSON(200, gin.H{
						"success": true,
						"data": gin.H{
							"keys":      []gin.H{},
							"total":     0,
							"page":      1,
							"page_size": 20,
						},
					})
				})

				adminGroup.PUT("/keys/:id/status", func(c *gin.Context) {
					var req struct {
						Status string `json:"status" binding:"required,oneof=active suspended revoked"`
					}

					if err := c.ShouldBindJSON(&req); err != nil {
						c.JSON(400, gin.H{
							"success": false,
							"error":   "invalid request",
							"message": err.Error(),
						})
						return
					}

					c.JSON(200, gin.H{
						"success": true,
						"message": "key status updated successfully",
					})
				})

				// Usage logs
				adminGroup.GET("/logs", func(c *gin.Context) {
					c.JSON(200, gin.H{
						"success": true,
						"data": gin.H{
							"logs":      []gin.H{},
							"total":     0,
							"page":      1,
							"page_size": 50,
						},
					})
				})
			}
		}
	}

	// 404 handler
	router.NoRoute(func(c *gin.Context) {
		c.JSON(404, gin.H{
			"success": false,
			"error":   "endpoint not found",
			"path":    c.Request.URL.Path,
		})
	})
}

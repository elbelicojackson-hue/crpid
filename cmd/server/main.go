package main

import (
	"context"
	"fmt"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-contrib/cors"
	"github.com/gin-gonic/gin"
	"github.com/joho/godotenv"
	"gorm.io/driver/sqlite"
	"gorm.io/gorm"
	"gorm.io/gorm/logger"

	"nexapi-pro/internal/api/routes"
	"nexapi-pro/internal/config"
	"nexapi-pro/internal/models"
)

func main() {
	// Load environment variables
	if err := godotenv.Load(); err != nil {
		log.Println("Warning: .env file not found, using environment variables")
	}

	// Initialize configuration
	cfg, err := config.LoadConfig()
	if err != nil {
		log.Printf("Config load warning: %v, using defaults", err)
		cfg = &config.Config{
			Server: config.ServerConfig{
				Port: getEnv("SERVER_PORT", "8080"),
				ENV:  getEnv("ENVIRONMENT", "development"),
			},
			JWT: config.JWTConfig{
				Secret:    getEnv("JWT_SECRET", "nexapi-dev-secret-change-in-production-2024"),
				ExpiresIn: 24 * time.Hour,
			},
			CORS: config.CORSConfig{
				AllowedOrigins: []string{"http://localhost:3000", "http://localhost:3001"},
			},
		}
	}

	// Set Gin mode
	if cfg.IsProduction() {
		gin.SetMode(gin.ReleaseMode)
	}

	// Initialize database (SQLite for dev)
	db, err := initDatabase(cfg)
	if err != nil {
		log.Fatalf("Database initialization failed: %v", err)
	}

	// Initialize router
	router := initRouter(cfg, db)

	// Start server
	srv := &http.Server{
		Addr:         ":" + cfg.Server.Port,
		Handler:      router,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	// Graceful shutdown
	serverErrors := make(chan error, 1)
	go func() {
		log.Printf("🚀 Server starting on port %s", cfg.Server.Port)
		log.Printf("📍 Environment: %s", cfg.Server.ENV)
		log.Printf("🔗 Health check: http://localhost:%s/health", cfg.Server.Port)
		serverErrors <- srv.ListenAndServe()
	}()

	shutdown := make(chan os.Signal, 1)
	signal.Notify(shutdown, os.Interrupt, syscall.SIGTERM)

	select {
	case err := <-serverErrors:
		log.Fatalf("Server error: %v", err)
	case sig := <-shutdown:
		log.Printf("🛑 Received signal: %v. Shutting down...", sig)
		ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
		defer cancel()
		if err := srv.Shutdown(ctx); err != nil {
			srv.Close()
			log.Fatalf("Server forced to shutdown: %v", err)
		}
		log.Println("✅ Server stopped gracefully")
	}
}

// initDatabase initializes SQLite database with auto-migration
func initDatabase(cfg *config.Config) (*gorm.DB, error) {
	gormLogger := logger.Default.LogMode(logger.Info)
	if cfg.IsProduction() {
		gormLogger = logger.Default.LogMode(logger.Error)
	}

	db, err := gorm.Open(sqlite.Open("nexapi.db"), &gorm.Config{
		Logger: gormLogger,
	})
	if err != nil {
		return nil, fmt.Errorf("failed to connect to database: %w", err)
	}

	// Auto-migrate models
	if err := db.AutoMigrate(
		&models.User{},
		&models.APIKey{},
		&models.BillingRecord{},
		&models.Model{},
	); err != nil {
		return nil, fmt.Errorf("failed to migrate models: %w", err)
	}

	log.Println("✅ Database connected and migrated (SQLite)")
	return db, nil
}

// initRouter initializes Gin router with middleware and routes
func initRouter(cfg *config.Config, db *gorm.DB) *gin.Engine {
	router := gin.New()
	router.Use(gin.Logger())
	router.Use(gin.Recovery())

	// CORS
	router.Use(cors.New(cors.Config{
		AllowOrigins:     cfg.CORS.AllowedOrigins,
		AllowMethods:     []string{"GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"},
		AllowHeaders:     []string{"Origin", "Content-Type", "Accept", "Authorization"},
		ExposeHeaders:    []string{"Content-Length"},
		AllowCredentials: true,
		MaxAge:           12 * time.Hour,
	}))

	// Security headers
	router.Use(func(c *gin.Context) {
		c.Header("X-Content-Type-Options", "nosniff")
		c.Header("X-Frame-Options", "DENY")
		c.Next()
	})

	// Setup all routes using the routes package
	routes.SetupRoutes(router, db, cfg)

	return router
}

func getEnv(key, fallback string) string {
	if value, exists := os.LookupEnv(key); exists {
		return value
	}
	return fallback
}

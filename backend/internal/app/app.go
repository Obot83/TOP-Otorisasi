package app

import (
	"database/sql"
	"fmt"
	"os"
	"strings"

	"top-authorization-backend/internal/config"
	"top-authorization-backend/internal/handlers"
	"top-authorization-backend/internal/middleware"
	"top-authorization-backend/internal/seed"

	"github.com/gin-gonic/gin"
)

// NewRouter initializes configuration, database connection, optional demo seeding, and the Gin router.
func NewRouter() (*gin.Engine, *sql.DB, *config.Config, error) {
	cfg := config.Load()
	db, err := config.ConnectDB(cfg)
	if err != nil {
		return nil, nil, nil, fmt.Errorf("failed to connect MySQL (%s): %w", cfg.DBName, err)
	}

	if !strings.EqualFold(os.Getenv("SKIP_SEED"), "true") {
		if err := seed.EnsureDemoData(db); err != nil {
			_ = db.Close()
			return nil, nil, nil, fmt.Errorf("failed to seed demo data: %w", err)
		}
		if err := seed.EnsureMonitoringExtras(db); err != nil {
			_ = db.Close()
			return nil, nil, nil, fmt.Errorf("failed to seed monitoring extras: %w", err)
		}
		if err := seed.EnsureExternalEmployees(db); err != nil {
			_ = db.Close()
			return nil, nil, nil, fmt.Errorf("failed to seed external employees: %w", err)
		}
	}

	r := gin.Default()
	r.Use(middleware.CORS(cfg.CORSAllowOrigins))

	authH := &handlers.AuthHandler{DB: db, JWTSecret: cfg.JWTSecret}
	dashH := &handlers.DashboardHandler{DB: db}
	authzH := &handlers.AuthorizationHandler{DB: db}
	monH := &handlers.MonitoringHandler{DB: db}
	intH := &handlers.IntegrationHandler{DB: db}
	admH := &handlers.AdminHandler{DB: db}

	v1 := r.Group("/api/v1")
	{
		v1.GET("/health", admH.Health)

		// Modul 1: Auth & Device Binding (Public)
		auth := v1.Group("/auth")
		{
			auth.POST("/bind-company", authH.BindCompany)
			auth.POST("/login", authH.Login)
			auth.POST("/otp/verify", authH.VerifyOTP)
			auth.POST("/otp/resend", authH.ResendOTP)
			auth.POST("/pin/setup", middleware.AuthRequired(cfg.JWTSecret, db, true), authH.SetupPIN)
			auth.POST("/switch-tenant", middleware.AuthRequired(cfg.JWTSecret, db, false), authH.SwitchTenant)
			auth.POST("/logout", middleware.AuthRequired(cfg.JWTSecret, db, true), authH.Logout)
		}

		// Machine-to-machine integration endpoints
		integ := v1.Group("/integrations")
		{
			integ.POST("/requests/ingest", intH.IngestRequest)
			integ.POST("/top-operator/web-decision-sync", intH.WebDecisionSync)
			integ.POST("/callback/ack", intH.CallbackAck)
		}

		// Protected App Endpoints (requires completed PIN setup)
		app := v1.Group("")
		app.Use(middleware.AuthRequired(cfg.JWTSecret, db, false))
		{
			app.GET("/dashboard/summary", dashH.Summary)

			// Modul 2 & 3: Authorization Queue & Execution
			app.GET("/authorization/requests", authzH.ListRequests)
			app.GET("/authorization/requests/:id", authzH.GetRequestDetail)
			app.GET("/authorization/requests/:id/attachments/:doc_id", authzH.GetAttachmentPreview)
			app.POST("/authorization/requests/:id/approve", authzH.ApproveRequest)
			app.POST("/authorization/requests/:id/reject", authzH.RejectRequest)

			// Modul 4: Executive Monitoring & CBS/SLA Triggers
			app.GET("/monitoring/overview", monH.Overview)
			app.GET("/monitoring/ao-leads", monH.AOLeads)
			app.GET("/monitoring/early-warning", monH.EarlyWarning)
			app.POST("/cbs/sync", monH.TriggerCBSSync)
			app.POST("/sla/evaluate", monH.EvaluateSLA)

			// Profile preferences
			app.PATCH("/profile/preferences", admH.UpdatePreferences)

			// Modul 5: Admin Console
			admin := app.Group("/admin")
			admin.Use(middleware.RequireAdmin())
			{
				admin.PUT("/source-systems", admH.UpdateSourceSystems)
				admin.GET("/transaction-types", admH.ListTransactionTypes)
				admin.PUT("/transaction-types/:code", admH.UpdateTransactionType)
				admin.GET("/branches", admH.ListBranches)
				admin.GET("/users", admH.ListUsers)
				admin.GET("/external-employees", admH.ListExternalEmployees)
				admin.POST("/users", admH.CreateUser)
				admin.PUT("/users/:id", admH.UpdateUser)
				admin.POST("/users/:id/reset-pin", admH.ResetUserPIN)
				admin.POST("/users/:id/unlock-device", admH.UnlockUserDevice)
				admin.GET("/outbox", admH.ListOutbox)
				admin.POST("/outbox/:id/retrigger", admH.RetriggerOutbox)
				admin.GET("/limit-tiers", admH.ListLimitTiers)
				admin.POST("/limit-tiers", admH.CreateLimitTier)
				admin.DELETE("/limit-tiers/:id", admH.DeleteLimitTier)
				admin.GET("/delegations", admH.ListDelegations)
				admin.POST("/delegations", admH.CreateDelegation)
				admin.DELETE("/delegations/:id", admH.DeleteDelegation)
				admin.POST("/emergency-override", admH.IssueEmergencyOverride)
				admin.GET("/audit-logs", admH.ListAuditLogs)
				admin.GET("/audit-logs/export", admH.ExportAuditLogsCSV)
			}
		}
	}

	return r, db, cfg, nil
}

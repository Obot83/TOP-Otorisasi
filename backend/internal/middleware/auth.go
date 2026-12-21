package middleware

import (
	"database/sql"
	"net/http"
	"strings"

	"top-authorization-backend/internal/response"
	"top-authorization-backend/internal/security"

	"github.com/gin-gonic/gin"
)

const CtxClaimsKey = "jwt_claims"

func CORS(allowOrigins string) gin.HandlerFunc {
	return func(c *gin.Context) {
		origin := c.GetHeader("Origin")
		if allowOrigins == "*" || origin == "" {
			c.Header("Access-Control-Allow-Origin", "*")
		} else {
			allowed := false
			for _, o := range strings.Split(allowOrigins, ",") {
				if strings.TrimSpace(o) == origin {
					allowed = true
					break
				}
			}
			if allowed {
				c.Header("Access-Control-Allow-Origin", origin)
			} else {
				c.Header("Access-Control-Allow-Origin", "*")
			}
		}
		c.Header("Access-Control-Allow-Methods", "GET, POST, PUT, PATCH, DELETE, OPTIONS")
		c.Header("Access-Control-Allow-Headers", "Origin, Content-Type, Accept, Authorization, X-Device-ID, X-Idempotency-Key, X-App-Version, X-Signature-HMAC-SHA256, X-Timestamp")
		c.Header("Access-Control-Expose-Headers", "Content-Disposition")
		if c.Request.Method == http.MethodOptions {
			c.AbortWithStatus(http.StatusNoContent)
			return
		}
		c.Next()
	}
}

func AuthRequired(jwtSecret string, db *sql.DB, allowPendingPinSetup bool) gin.HandlerFunc {
	return func(c *gin.Context) {
		authHeader := c.GetHeader("Authorization")
		if !strings.HasPrefix(authHeader, "Bearer ") {
			response.Error(c, http.StatusUnauthorized, "UNAUTHORIZED", "Token autentikasi tidak ditemukan.")
			c.Abort()
			return
		}
		tokenStr := strings.TrimSpace(strings.TrimPrefix(authHeader, "Bearer "))
		claims, err := security.ParseJWT(jwtSecret, tokenStr)
		if err != nil {
			response.Error(c, http.StatusUnauthorized, "TOKEN_EXPIRED", "Sesi habis atau token tidak valid.")
			c.Abort()
			return
		}

		// Check live lock & pin setup status in DB
		var isLocked, requiresPinSetup, isActive bool
		err = db.QueryRow(
			`SELECT is_locked, requires_pin_setup, is_active FROM users WHERE id = ?`,
			claims.UserID,
		).Scan(&isLocked, &requiresPinSetup, &isActive)
		if err != nil || !isActive {
			response.Error(c, http.StatusUnauthorized, "UNAUTHORIZED", "Akun tidak ditemukan atau nonaktif.")
			c.Abort()
			return
		}
		if isLocked {
			response.Error(c, http.StatusForbidden, "ACCOUNT_LOCKED_BRUTE_FORCE", "Akun & perangkat terkunci. Hubungi Administrator untuk membuka kunci.")
			c.Abort()
			return
		}
		if !allowPendingPinSetup && requiresPinSetup {
			response.Error(c, http.StatusForbidden, "PIN_SETUP_REQUIRED", "Wajib membuat Security PIN Transaksi 6-Digit terlebih dahulu.")
			c.Abort()
			return
		}

		claims.RequiresPinSetup = requiresPinSetup
		c.Set(CtxClaimsKey, claims)
		c.Next()
	}
}

func RequireAdmin() gin.HandlerFunc {
	return func(c *gin.Context) {
		claims := GetClaims(c)
		if claims == nil || claims.Role != "ADMIN" {
			response.Error(c, http.StatusForbidden, "FORBIDDEN", "Hanya Administrator yang dapat mengakses endpoint ini.")
			c.Abort()
			return
		}
		c.Next()
	}
}

func GetClaims(c *gin.Context) *security.Claims {
	val, exists := c.Get(CtxClaimsKey)
	if !exists {
		return nil
	}
	claims, _ := val.(*security.Claims)
	return claims
}

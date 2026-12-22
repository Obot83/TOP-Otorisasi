package handler

import (
	"encoding/json"
	"log"
	"net/http"
	"sync"

	"top-authorization-backend/internal/app"

	"github.com/gin-gonic/gin"
)

var (
	initOnce sync.Once
	router   *gin.Engine
	initErr  error
)

func ensureRouter() (*gin.Engine, error) {
	initOnce.Do(func() {
		if gin.Mode() == gin.DebugMode {
			gin.SetMode(gin.ReleaseMode)
		}
		var r *gin.Engine
		r, _, _, initErr = app.NewRouter()
		if initErr != nil {
			log.Printf("Vercel handler initialization failed: %v", initErr)
			return
		}
		router = r
	})
	return router, initErr
}

// Handler is the Vercel Serverless Function entrypoint for the TOP Authorization API.
func Handler(w http.ResponseWriter, r *http.Request) {
	engine, err := ensureRouter()
	if err != nil {
		w.Header().Set("Content-Type", "application/json")
		w.WriteHeader(http.StatusInternalServerError)
		_ = json.NewEncoder(w).Encode(map[string]string{
			"error": "backend initialization failed",
		})
		return
	}
	engine.ServeHTTP(w, r)
}

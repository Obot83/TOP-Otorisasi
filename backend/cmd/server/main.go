package main

import (
	"log"

	"top-authorization-backend/internal/app"
)

func main() {
	r, db, cfg, err := app.NewRouter()
	if err != nil {
		log.Fatal(err)
	}
	defer db.Close()

	log.Printf("TOP Authorization API Gateway listening on :%s", cfg.Port)
	if err := r.Run(":" + cfg.Port); err != nil {
		log.Fatal(err)
	}
}

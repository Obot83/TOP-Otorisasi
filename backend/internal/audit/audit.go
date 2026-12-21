package audit

import (
	"crypto/sha256"
	"database/sql"
	"encoding/hex"
	"fmt"
	"time"
)

type Entry struct {
	ClientID    string
	ActorNIP    string
	ActorName   string
	ActorRole   string
	ActionType  string
	ReferenceID string
	Amount      *float64
	IPAddress   string
	DeviceID    string
	Details     string
}

// Log appends an immutable audit record with SHA-256 hash chaining.
func Log(db *sql.DB, e Entry) error {
	var prevHash sql.NullString
	_ = db.QueryRow(
		`SELECT record_hash FROM audit_logs WHERE client_id = ? ORDER BY id DESC LIMIT 1`,
		e.ClientID,
	).Scan(&prevHash)

	prev := "GENESIS"
	if prevHash.Valid && prevHash.String != "" {
		prev = prevHash.String
	}
	amtStr := "0.00"
	if e.Amount != nil {
		amtStr = fmt.Sprintf("%.2f", *e.Amount)
	}
	ip := e.IPAddress
	if ip == "" {
		ip = "127.0.0.1"
	}
	raw := fmt.Sprintf("%s|%s|%s|%s|%s|%s|%s|%s|%s",
		prev, e.ClientID, e.ActorNIP, e.ActionType, e.ReferenceID, amtStr, ip, e.Details, time.Now().UTC().Format(time.RFC3339Nano),
	)
	sum := sha256.Sum256([]byte(raw))
	recordHash := hex.EncodeToString(sum[:])

	_, err := db.Exec(`
		INSERT INTO audit_logs
			(client_id, actor_nip, actor_name, actor_role, action_type, reference_id, amount, ip_address, device_id, details, prev_record_hash, record_hash)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
		e.ClientID, e.ActorNIP, e.ActorName, e.ActorRole, e.ActionType,
		nullableStr(e.ReferenceID), e.Amount, ip, nullableStr(e.DeviceID), e.Details,
		prev, recordHash,
	)
	return err
}

func nullableStr(s string) any {
	if s == "" {
		return nil
	}
	return s
}

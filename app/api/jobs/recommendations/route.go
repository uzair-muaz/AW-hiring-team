package route

import (
	"context"
	"encoding/json"
	"net/http"
	"strconv"
	"time"

	"hiring-agency/internal/auth"
	"hiring-agency/internal/db"
	"hiring-agency/internal/search"
)

const MaxDuration = 30

func GET(w http.ResponseWriter, r *http.Request) {
	sess, err := auth.SessionFromRequest(r)
	if err != nil {
		auth.WriteUnauthorized(w)
		return
	}

	limit := 12
	if v := r.URL.Query().Get("limit"); v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			limit = n
		}
	}

	ctx, cancel := context.WithTimeout(r.Context(), 25*time.Second)
	defer cancel()

	pool, err := db.Pool(ctx)
	if err != nil {
		http.Error(w, `{"error":"Database unavailable"}`, http.StatusServiceUnavailable)
		return
	}

	jobs, err := search.RunRecommendations(ctx, pool, sess.UserID, limit)
	if err != nil {
		http.Error(w, `{"error":"Recommendations failed"}`, http.StatusInternalServerError)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(map[string]any{"jobs": jobs})
}
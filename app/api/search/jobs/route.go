package route

import (
	"context"
	"encoding/json"
	"net/http"
	"strconv"
	"strings"
	"time"

	"hiring-agency/internal/auth"
	"hiring-agency/internal/db"
	"hiring-agency/internal/search"

	"github.com/jackc/pgx/v5/pgxpool"
)

const MaxDuration = 30

func GET(w http.ResponseWriter, r *http.Request) {
	sess, err := auth.SessionFromRequest(r)
	if err != nil {
		auth.WriteUnauthorized(w)
		return
	}

	q := r.URL.Query()
	params := search.Params{
		UserID:         sess.UserID,
		Query:          cleanQuery(q.Get("q")),
		Category:       clip(q.Get("category"), 120),
		WorkMode:       q.Get("workMode"),
		EmploymentType: q.Get("employmentType"),
		RemoteOnly:     q.Get("remoteOnly") == "true" || q.Get("remoteOnly") == "1",
		Shift:          clip(q.Get("shift"), 40),
		HiringThisWeek: q.Get("hiringThisWeek") == "true" || q.Get("hiringThisWeek") == "1",
		RadiusKm:       50,
		Limit:          20,
		Offset:         0,
	}

	if v := q.Get("limit"); v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			params.Limit = n
		}
	}
	if v := q.Get("offset"); v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			params.Offset = n
		}
	}
	if v := q.Get("radiusKm"); v != "" {
		if f, err := strconv.ParseFloat(v, 64); err == nil {
			params.RadiusKm = f
		}
	}
	// Settle the page size here, so "is there another page?" below compares against the size really used.
	if params.Limit <= 0 || params.Limit > 50 {
		params.Limit = 20
	}
	if params.Offset < 0 || params.Offset > 10000 {
		params.Offset = 0
	}
	lat, errLat := search.ParseFloatQuery(q.Get("lat"))
	lng, errLng := search.ParseFloatQuery(q.Get("lng"))
	if errLat != nil || errLng != nil {
		http.Error(w, `{"error":"Invalid lat/lng"}`, http.StatusBadRequest)
		return
	}
	params.Lat = lat
	params.Lng = lng

	ctx, cancel := context.WithTimeout(r.Context(), 25*time.Second)
	defer cancel()

	pool, err := db.Pool(ctx)
	if err != nil {
		http.Error(w, `{"error":"Database unavailable"}`, http.StatusServiceUnavailable)
		return
	}

	jobs, err := search.RunSearch(ctx, pool, params)
	if err != nil {
		if strings.Contains(err.Error(), "pg_trgm") {
			http.Error(w, `{"error":"Search extensions not installed. Run db setup."}`, http.StatusServiceUnavailable)
			return
		}
		http.Error(w, `{"error":"Search failed"}`, http.StatusInternalServerError)
		return
	}

	if strings.TrimSpace(params.Query) != "" || params.Category != "" || params.WorkMode != "" || params.RemoteOnly {
		go logSearchEvent(pool, sess.UserID, params, len(jobs))
	}

	w.Header().Set("Content-Type", "application/json")
	_ = json.NewEncoder(w).Encode(map[string]any{
		"jobs":    jobs,
		"hasMore": len(jobs) == params.Limit,
	})
}

// cleanQuery makes a typed search safe to hand to the database: no control characters (Postgres
// refuses a NUL byte), no LIKE wildcards (a lone "%" would match every role), at most 120 characters.
func cleanQuery(raw string) string {
	var b strings.Builder
	for _, r := range raw {
		switch {
		case r == '%' || r == '_' || r == '\\':
			b.WriteRune(' ')
		case r < 0x20 || r == 0x7f:
			b.WriteRune(' ')
		default:
			b.WriteRune(r)
		}
	}
	return clip(strings.Join(strings.Fields(b.String()), " "), 120)
}

func clip(value string, max int) string {
	value = strings.ToValidUTF8(strings.ReplaceAll(value, "\x00", ""), "")
	runes := []rune(value)
	if len(runes) > max {
		return string(runes[:max])
	}
	return value
}

func logSearchEvent(pool *pgxpool.Pool, userID string, params search.Params, count int) {
	bg, cancel := context.WithTimeout(context.Background(), 5*time.Second)
	defer cancel()
	filters := map[string]any{
		"category":       params.Category,
		"workMode":       params.WorkMode,
		"employmentType": params.EmploymentType,
		"remoteOnly":     params.RemoteOnly,
	}
	b, _ := json.Marshal(filters)
	_, _ = pool.Exec(bg,
		`INSERT INTO search_events (user_id, query, filters, result_count) VALUES ($1::uuid, $2, $3::jsonb, $4)`,
		userID, params.Query, string(b), count,
	)
}

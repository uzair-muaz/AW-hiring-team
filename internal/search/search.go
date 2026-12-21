package search

import (
	"context"
	"fmt"
	"math"
	"strconv"
	"strings"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

type Params struct {
	UserID         string
	Query          string
	Category       string
	WorkMode       string
	EmploymentType string
	RemoteOnly     bool
	Shift          string
	HiringThisWeek bool
	Lat            *float64
	Lng            *float64
	RadiusKm       float64
	Limit          int
	Offset         int
}

type JobRow struct {
	ID              string   `json:"id"`
	Slug            string   `json:"slug"`
	Title           string   `json:"title"`
	CompanyName     string   `json:"companyName"`
	Category        string   `json:"category"`
	City            *string  `json:"city"`
	Region          *string  `json:"region"`
	WorkMode        string   `json:"workMode"`
	EmploymentType  string   `json:"employmentType"`
	SalaryMin       *int32   `json:"salaryMin"`
	SalaryMax       *int32   `json:"salaryMax"`
	SalaryCurrency  *string  `json:"salaryCurrency"`
	PayUnit         string   `json:"payUnit"`
	Shift           *string  `json:"shift"`
	HoursPerWeek    *int32   `json:"hoursPerWeek"`
	Headcount       int32    `json:"headcount"`
	Neighborhood    *string  `json:"neighborhood"`
	SiteName        *string  `json:"siteName"`
	LicenseNote     *string  `json:"licenseNote"`
	HiringThisWeek  bool     `json:"hiringThisWeek"`
	ExperienceNone  bool     `json:"experienceNone"`
	PublishedAt     *string  `json:"publishedAt"`
	Score           float64  `json:"score"`
	DistanceKm      *float64 `json:"distanceKm"`
	Saved           bool     `json:"saved"`
	Applied         bool     `json:"applied"`
}

const searchSQL = `
WITH prefs AS (
  SELECT
    COALESCE(categories, '{}') AS categories,
    COALESCE(work_modes, '{}') AS work_modes,
    COALESCE(shifts, '{}') AS shifts
  FROM user_preferences
  WHERE user_id = $1::uuid
),
affinity AS (
  SELECT LOWER(j.category) AS cat, COUNT(*)::float AS w
  FROM job_views jv
  JOIN jobs j ON j.id = jv.job_id
  WHERE jv.user_id = $1::uuid AND jv.viewed_at > NOW() - INTERVAL '30 days'
  GROUP BY LOWER(j.category)
  UNION ALL
  SELECT LOWER(NULLIF(TRIM(se.filters->>'category'), '')) AS cat, COUNT(*)::float * 0.4 AS w
  FROM search_events se
  WHERE se.user_id = $1::uuid
    AND se.created_at > NOW() - INTERVAL '30 days'
    AND NULLIF(TRIM(se.filters->>'category'), '') IS NOT NULL
  GROUP BY LOWER(NULLIF(TRIM(se.filters->>'category'), ''))
),
category_boost AS (
  SELECT cat, SUM(w) AS boost FROM affinity GROUP BY cat
),
eligible AS (
  SELECT j.*
  FROM jobs j
  WHERE j.status = 'published'
    AND (j.application_deadline IS NULL OR j.application_deadline >= NOW())
    AND ($3 = '' OR LOWER(j.category) = LOWER($3))
    AND ($4 = '' OR j.work_mode::text = $4)
    AND ($5 = '' OR j.employment_type::text = $5)
    AND (NOT $6 OR j.work_mode = 'remote')
    AND ($12 = '' OR COALESCE(j.shift, '') = $12)
    AND (NOT $13 OR j.hiring_this_week)
),
lexical AS (
  SELECT e.id,
    CASE
      WHEN $2 = '' THEN 0::float8
      ELSE GREATEST(
        similarity(e.title, $2),
        similarity(e.company_name, $2),
        similarity(COALESCE(e.city, '') || ' ' || COALESCE(e.region, ''), $2)
      )
    END AS lex_score,
    ROW_NUMBER() OVER (ORDER BY
      CASE WHEN $2 = '' THEN 0 ELSE GREATEST(similarity(e.title, $2), similarity(e.company_name, $2)) END DESC,
      e.published_at DESC NULLS LAST
    ) AS lex_rank
  FROM eligible e
  WHERE $2 = ''
    OR similarity(e.title, $2) > 0.12
    OR similarity(e.company_name, $2) > 0.15
    OR e.title ILIKE '%' || $2 || '%'
    OR e.description ILIKE '%' || $2 || '%'
    OR e.city ILIKE '%' || $2 || '%'
    OR e.neighborhood ILIKE '%' || $2 || '%'
    OR e.site_name ILIKE '%' || $2 || '%'
    OR e.category ILIKE '%' || $2 || '%'
    OR EXISTS (
      SELECT 1 FROM unnest(e.tags) t WHERE t ILIKE '%' || $2 || '%'
    )
),
pref_match AS (
  SELECT e.id,
    (
      CASE WHEN e.category = ANY (SELECT unnest(categories) FROM prefs) THEN 1.0 ELSE 0.0 END +
      CASE WHEN e.work_mode::text = ANY (SELECT unnest(work_modes::text[]) FROM prefs) THEN 0.5 ELSE 0.0 END +
      CASE WHEN e.shift IS NOT NULL AND e.shift = ANY (SELECT unnest(shifts) FROM prefs) THEN 0.8 ELSE 0.0 END
    ) AS pref_score,
    ROW_NUMBER() OVER (ORDER BY e.published_at DESC NULLS LAST) AS pref_rank
  FROM eligible e
),
geo AS (
  SELECT e.id,
    CASE
      WHEN $7::float8 IS NULL OR $8::float8 IS NULL OR e.lat IS NULL OR e.lng IS NULL THEN NULL::float8
      ELSE (
        6371 * acos(
          LEAST(1.0, GREATEST(-1.0,
            cos(radians($7)) * cos(radians(e.lat)) * cos(radians(e.lng) - radians($8))
            + sin(radians($7)) * sin(radians(e.lat))
          ))
        )
      )
    END AS distance_km,
    CASE
      WHEN $7::float8 IS NULL OR $8::float8 IS NULL OR e.lat IS NULL OR e.lng IS NULL THEN 0::float8
      ELSE GREATEST(0, 1 - (
        (6371 * acos(
          LEAST(1.0, GREATEST(-1.0,
            cos(radians($7)) * cos(radians(e.lat)) * cos(radians(e.lng) - radians($8))
            + sin(radians($7)) * sin(radians(e.lat))
          ))
        )) / NULLIF($9, 0)
      ))
    END AS geo_score,
    ROW_NUMBER() OVER (
      ORDER BY
        CASE
          WHEN $7::float8 IS NULL OR $8::float8 IS NULL OR e.lat IS NULL OR e.lng IS NULL THEN 999999
          ELSE (
            6371 * acos(
              LEAST(1.0, GREATEST(-1.0,
                cos(radians($7)) * cos(radians(e.lat)) * cos(radians(e.lng) - radians($8))
                + sin(radians($7)) * sin(radians(e.lat))
              ))
            )
          )
        END ASC,
        e.published_at DESC NULLS LAST
    ) AS geo_rank
  FROM eligible e
  WHERE $7::float8 IS NULL OR $8::float8 IS NULL OR e.lat IS NULL OR e.lng IS NULL
    OR (
      6371 * acos(
        LEAST(1.0, GREATEST(-1.0,
          cos(radians($7)) * cos(radians(e.lat)) * cos(radians(e.lng) - radians($8))
          + sin(radians($7)) * sin(radians(e.lat))
        ))
      )
    ) <= $9
),
scored AS (
  SELECT e.id,
    (
      COALESCE(CASE WHEN $2 <> '' THEN 1.0 / (60 + l.lex_rank) ELSE 0 END, 0) * CASE WHEN $2 <> '' THEN 1.0 ELSE 0 END +
      COALESCE(1.0 / (60 + p.pref_rank), 0) * 0.55 +
      COALESCE(1.0 / (60 + g.geo_rank), 0) * CASE WHEN $7::float8 IS NOT NULL THEN 0.7 ELSE 0.2 END +
      COALESCE(l.lex_score, 0) * 0.35 +
      COALESCE(p.pref_score, 0) * 0.08 +
      COALESCE(g.geo_score, 0) * 0.1 +
      COALESCE(cb.boost, 0) * 0.05 +
      CASE WHEN e.published_at > NOW() - INTERVAL '7 days' THEN 0.05 ELSE 0 END
    ) AS final_score,
    g.distance_km
  FROM eligible e
  LEFT JOIN lexical l ON l.id = e.id
  LEFT JOIN pref_match p ON p.id = e.id
  LEFT JOIN geo g ON g.id = e.id
  LEFT JOIN category_boost cb ON LOWER(cb.cat) = LOWER(e.category)
  WHERE ($2 = '' OR l.id IS NOT NULL)
    AND ($7::float8 IS NULL OR g.id IS NOT NULL OR e.work_mode = 'remote')
)
SELECT
  j.id::text,
  j.slug,
  j.title,
  j.company_name,
  j.category,
  j.city,
  j.region,
  j.work_mode::text,
  j.employment_type::text,
  j.salary_min,
  j.salary_max,
  j.salary_currency,
  j.pay_unit,
  j.shift,
  j.hours_per_week,
  j.headcount,
  j.neighborhood,
  j.site_name,
  j.license_note,
  j.hiring_this_week,
  j.experience_none,
  to_char(j.published_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS published_at,
  s.final_score,
  s.distance_km,
  EXISTS (SELECT 1 FROM saved_jobs sj WHERE sj.user_id = $1::uuid AND sj.job_id = j.id) AS saved,
  EXISTS (SELECT 1 FROM applications a WHERE a.user_id = $1::uuid AND a.job_id = j.id AND a.status <> 'withdrawn') AS applied
FROM scored s
JOIN jobs j ON j.id = s.id
ORDER BY s.final_score DESC, j.published_at DESC NULLS LAST, j.id
LIMIT $10 OFFSET $11;
`

func RunSearch(ctx context.Context, pool *pgxpool.Pool, p Params) ([]JobRow, error) {
	if p.Limit <= 0 || p.Limit > 50 {
		p.Limit = 20
	}
	if p.Offset < 0 {
		p.Offset = 0
	}
	if p.RadiusKm <= 0 {
		p.RadiusKm = 50
	}

	category := strings.TrimSpace(p.Category)
	workMode := strings.TrimSpace(p.WorkMode)
	employment := strings.TrimSpace(p.EmploymentType)
	query := strings.TrimSpace(p.Query)

	var lat, lng any
	if p.Lat != nil && p.Lng != nil {
		lat = *p.Lat
		lng = *p.Lng
	}

	rows, err := pool.Query(ctx, searchSQL,
		p.UserID,
		query,
		category,
		workMode,
		employment,
		p.RemoteOnly,
		lat,
		lng,
		p.RadiusKm,
		p.Limit,
		p.Offset,
		strings.TrimSpace(p.Shift),
		p.HiringThisWeek,
	)
	if err != nil {
		return nil, fmt.Errorf("search query: %w", err)
	}
	defer rows.Close()

	return scanJobRows(rows)
}

const recommendSQL = `
WITH viewed AS (
  SELECT job_id FROM (
    SELECT job_id, ROW_NUMBER() OVER (ORDER BY viewed_at DESC) AS rn
    FROM job_views
    WHERE user_id = $1::uuid
  ) recent WHERE rn <= 10
),
view_tags AS (
  SELECT DISTINCT unnest(j.tags) AS tag
  FROM viewed v
  JOIN jobs j ON j.id = v.job_id
),
prefs AS (
  SELECT COALESCE(categories, '{}') AS categories
  FROM user_preferences
  WHERE user_id = $1::uuid
),
scored AS (
  SELECT j.*,
    (
      (SELECT COUNT(*) FROM unnest(j.tags) t WHERE t IN (SELECT tag FROM view_tags)) * 0.15 +
      CASE WHEN j.category = ANY (SELECT unnest(categories) FROM prefs) THEN 0.25 ELSE 0 END +
      CASE WHEN j.shift IS NOT NULL AND j.shift = ANY (
        SELECT unnest(COALESCE(shifts, '{}')) FROM user_preferences WHERE user_id = $1::uuid
      ) THEN 0.3 ELSE 0 END +
      CASE WHEN j.published_at > NOW() - INTERVAL '14 days' THEN 0.1 ELSE 0 END
    ) AS score
  FROM jobs j
  WHERE j.status = 'published'
    AND (j.application_deadline IS NULL OR j.application_deadline >= NOW())
    AND NOT EXISTS (
      SELECT 1 FROM applications a
      WHERE a.job_id = j.id AND a.user_id = $1::uuid AND a.status <> 'withdrawn'
    )
)
SELECT
  j.id::text,
  j.slug,
  j.title,
  j.company_name,
  j.category,
  j.city,
  j.region,
  j.work_mode::text,
  j.employment_type::text,
  j.salary_min,
  j.salary_max,
  j.salary_currency,
  j.pay_unit,
  j.shift,
  j.hours_per_week,
  j.headcount,
  j.neighborhood,
  j.site_name,
  j.license_note,
  j.hiring_this_week,
  j.experience_none,
  to_char(j.published_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS"Z"') AS published_at,
  j.score AS final_score,
  NULL::float8 AS distance_km,
  EXISTS (SELECT 1 FROM saved_jobs sj WHERE sj.user_id = $1::uuid AND sj.job_id = j.id) AS saved,
  EXISTS (SELECT 1 FROM applications a WHERE a.user_id = $1::uuid AND a.job_id = j.id AND a.status <> 'withdrawn') AS applied
FROM scored j
ORDER BY j.score DESC, j.published_at DESC NULLS LAST
LIMIT $2;
`

func RunRecommendations(ctx context.Context, pool *pgxpool.Pool, userID string, limit int) ([]JobRow, error) {
	if limit <= 0 || limit > 30 {
		limit = 12
	}
	rows, err := pool.Query(ctx, recommendSQL, userID, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	return scanJobRows(rows)
}

func scanJobRows(rows pgx.Rows) ([]JobRow, error) {
	out := make([]JobRow, 0, 16)
	for rows.Next() {
		var r JobRow
		var pub *string
		var dist *float64
		var salMin, salMax, hours *int32
		if err := rows.Scan(
			&r.ID, &r.Slug, &r.Title, &r.CompanyName, &r.Category,
			&r.City, &r.Region, &r.WorkMode, &r.EmploymentType,
			&salMin, &salMax, &r.SalaryCurrency, &r.PayUnit, &r.Shift, &hours, &r.Headcount,
			&r.Neighborhood, &r.SiteName, &r.LicenseNote, &r.HiringThisWeek, &r.ExperienceNone,
			&pub, &r.Score, &dist, &r.Saved, &r.Applied,
		); err != nil {
			return nil, err
		}
		r.SalaryMin = salMin
		r.SalaryMax = salMax
		r.HoursPerWeek = hours
		r.PublishedAt = pub
		if dist != nil && !math.IsNaN(*dist) {
			rounded := math.Round(*dist*10) / 10
			r.DistanceKm = &rounded
		}
		out = append(out, r)
	}
	return out, rows.Err()
}

func ParseFloatQuery(v string) (*float64, error) {
	v = strings.TrimSpace(v)
	if v == "" {
		return nil, nil
	}
	f, err := strconv.ParseFloat(v, 64)
	if err != nil {
		return nil, err
	}
	return &f, nil
}
package auth

import (
	"errors"
	"net/http"
	"os"
	"strings"

	"github.com/golang-jwt/jwt/v5"
)

const sessionCookie = "ha_session"

type Session struct {
	UserID string
	Email  string
	Role   string
}

func SessionFromRequest(r *http.Request) (*Session, error) {
	c, err := r.Cookie(sessionCookie)
	if err != nil {
		return nil, err
	}
	return ParseToken(c.Value)
}

func ParseToken(token string) (*Session, error) {
	secret := os.Getenv("AUTH_SECRET")
	if secret == "" || len(secret) < 32 {
		return nil, errors.New("auth not configured")
	}

	parsed, err := jwt.Parse(token, func(t *jwt.Token) (any, error) {
		if t.Method.Alg() != jwt.SigningMethodHS256.Alg() {
			return nil, errors.New("unexpected signing method")
		}
		return []byte(secret), nil
	}, jwt.WithValidMethods([]string{"HS256"}))
	if err != nil || !parsed.Valid {
		return nil, errors.New("invalid token")
	}

	claims, ok := parsed.Claims.(jwt.MapClaims)
	if !ok {
		return nil, errors.New("invalid claims")
	}

	sub, _ := claims["sub"].(string)
	email, _ := claims["email"].(string)
	role, _ := claims["role"].(string)
	if sub == "" || email == "" || (role != "user" && role != "admin") {
		return nil, errors.New("invalid session")
	}

	return &Session{UserID: sub, Email: email, Role: role}, nil
}

func WriteUnauthorized(w http.ResponseWriter) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(http.StatusUnauthorized)
	_, _ = w.Write([]byte(`{"error":"Unauthorized"}`))
}

func SessionFromCookieHeader(header string) (*Session, error) {
	if header == "" {
		return nil, errors.New("no cookie")
	}
	const prefix = sessionCookie + "="
	for _, part := range strings.Split(header, ";") {
		part = strings.TrimSpace(part)
		if strings.HasPrefix(part, prefix) {
			val := strings.TrimPrefix(part, prefix)
			return ParseToken(val)
		}
	}
	return nil, errors.New("no session cookie")
}
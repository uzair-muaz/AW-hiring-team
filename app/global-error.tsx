"use client";

import { useEffect } from "react";

/**
 * Last resort: an error in the root layout itself. This replaces the whole document, so it carries
 * its own markup and inline styles and depends on nothing else in the app.
 */
export default function GlobalError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100dvh", display: "grid", placeItems: "center", background: "#10100f", color: "#eeece6", fontFamily: "system-ui, -apple-system, 'Segoe UI', Arial, sans-serif" }}>
        <title>Something went wrong | AW-TEAM</title>
        <main style={{ maxWidth: 520, padding: 24 }}>
          <p style={{ margin: 0, fontSize: 12, fontWeight: 600, letterSpacing: "0.22em", textTransform: "uppercase", color: "#c6a96c" }}>AW-TEAM</p>
          <h1 style={{ margin: "24px 0 0", fontFamily: "Georgia, 'Times New Roman', serif", fontWeight: 400, fontSize: 40, lineHeight: 1.05 }}>Something went wrong on our side.</h1>
          <p style={{ margin: "20px 0 0", fontSize: 17, lineHeight: 1.6, color: "#aaa69e" }}>Please try again. If it keeps happening, come back in a few minutes.</p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, marginTop: 36 }}>
            <button
              type="button"
              onClick={() => retry()}
              style={{ height: 52, padding: "0 28px", border: 0, background: "#c6a96c", color: "#10100f", fontSize: 13, fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", cursor: "pointer" }}
            >
              Try again
            </button>
            {/* A full page load on purpose: it clears whatever state led to the error. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a
              href="/"
              style={{ display: "inline-flex", alignItems: "center", height: 50, padding: "0 28px", border: "1px solid rgba(238,236,230,0.35)", color: "#eeece6", fontSize: 13, fontWeight: 600, letterSpacing: "0.14em", textTransform: "uppercase", textDecoration: "none" }}
            >
              Home page
            </a>
          </div>
        </main>
      </body>
    </html>
  );
}

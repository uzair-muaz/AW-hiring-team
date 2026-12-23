# AW-TEAM image set

The pictures in `public/images/` were **generated with AI** on 23 December 2026 from [`PROMPT.md`](PROMPT.md). The people in them are not real, and nothing in them shows AW-TEAM's own candidates, clients or premises. The buildings around the Burj Khalifa in `dubai-dusk` are not an accurate view of the city. The stock photographs used before are in the git history.

[`PROMPT.md`](PROMPT.md) holds one long prompt that makes the whole set in an image model such as ChatGPT or Gemini, with the file name to save each picture under.

## How to replace an image

1. Make or commission the picture from its description in `PROMPT.md`, at or above the width in the table below.
2. Save it as `public/images/<id>.jpg`, keeping the file name.
3. Update the matching `alt` text in `lib/images.ts` so it describes the new picture.

## Assets

| id | Used in | Aspect on the page | Width for a sharp result | Current file |
| --- | --- | --- | --- | --- |
| `hero` | Hero: right of the headline on desktop, above it on phones | 4:5 | 2400px | 1122x1402 |
| `dubai-dusk` | Hero: small inset frame captioned Dubai, UAE. Also the sign-in and registration pages | 3:2 | 1200px | 1536x1024 |
| `about-portrait` | About AW-TEAM: tall portrait | 4:5 | 1600px | 1122x1402 |
| `about-kitchen` | About AW-TEAM: small frame overlapping the portrait | 3:2 | 1400px | 1536x1024 |
| `hotels` | Industries: Hospitality & Hotels (large card) | 3:2 | 1400px | 1536x1024 |
| `restaurants` | Industries: Restaurants & Food Services (large card) | 3:2 | 1400px | 1536x1024 |
| `housekeeping` | Industries: Housekeeping & Cleaning | 4:5 | 1400px | 1122x1402 |
| `logistics` | Industries: Logistics & Warehousing | 4:5 | 1400px | 1122x1402 |
| `construction` | Industries: Construction & General Labour | 4:5 | 1400px | 1122x1402 |
| `facilities` | Industries: Facilities & Support Services | 4:5 | 1400px | 1122x1402 |
| `employers` | For employers, on the landing page and the employers page | 3:2 | 1600px | 1536x1024 |
| `closing` | Final call to action: full width behind the closing statement | 3:2 | 2880px | 1536x1024 |

Every picture takes one light grade in `app/globals.css` (`.photo`, `.photo-grade`), except the closing one, which keeps its own colour.

## Rules

- No text, logos, flags or watermarks in any image.
- One look across the set: deep charcoal shadows, warm champagne highlights, restrained saturation, no blue cast.
- African professionals, shown with dignity and at work. No staged stock smiles.
- Stock or generated people stand in for a real shoot. Never present them as real candidates, clients or placements.

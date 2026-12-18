# AW-TEAM image set

The photographs in `public/images/` are **stand-ins**: public-domain (CC0) stock from StockSnap at 960px wide, used so the layout can be judged. They are low resolution and do not show East African subjects consistently, so they must be replaced before launch.

`prompts.json` holds the brief for the final set, ready to send to an image model such as Higgsfield.

## How to replace an image

1. Generate the asset from its `prompt` plus the `sharedLook` text, at or above `minWidth`.
2. Save it as `public/images/<id>.jpg`, keeping the file name.
3. Update the matching `alt` text in `lib/images.ts` so it describes the new picture.

## Assets

| id | Used in | Aspect | Minimum width | Current stand-in |
| --- | --- | --- | --- | --- |
| `hero` | Social share image only (the hero is now the animated map) | 16:9 | 2880px | [StockSnap](https://stocksnap.io/photo/86ELPGQYYG) |
| `hero-mobile` | Not used at present | 4:5 | 1440px | none yet |
| `mission` | Our mission | 4:5 | 1600px | [StockSnap](https://stocksnap.io/photo/WNOZYNJ0VM) |
| `construction` | Industries: Engineering & Technical | 1:1 | 1600px | [StockSnap](https://stocksnap.io/photo/construction-blueprint-BZ4FJO6KZE) |
| `hospitality` | Industries: Hospitality & Food Service | 3:4 | 1600px | [StockSnap](https://stocksnap.io/photo/restaurant-kitchen-0HCMIT272C) |
| `healthcare` | Industries: Healthcare & Hospital | 4:3 | 1600px | [StockSnap](https://stocksnap.io/photo/GSBJXWRSDV) |
| `logistics` | Industries: Logistics & Drivers | 4:3 | 1600px | [StockSnap](https://stocksnap.io/photo/NDCVBXJMDJ) |
| `trades` | Industries: Agriculture & Skilled Trade | 3:2 | 1600px | [StockSnap](https://stocksnap.io/photo/5OFPE51CY7) |
| `facilities` | Industries: General & Support Roles | 3:2 | 1600px | [StockSnap](https://stocksnap.io/photo/hands-pouring-H1SR2TNSL9) |
| `candidates` | Audience panel: Candidates | 4:5 | 1600px | [StockSnap](https://stocksnap.io/photo/T8VNJRQH7F) |
| `employers` | Audience panel: Employers | 4:5 | 1600px | [StockSnap](https://stocksnap.io/photo/SMJLMCZMTN) |
| `closing` | Final call to action | 21:9 | 2880px | [StockSnap](https://stocksnap.io/photo/T5V88OPON5) |

## Rules

- No text, logos, flags or watermarks in any image.
- One grade across the set: deep navy shadows, warm ivory highlights, restrained saturation.
- Generated people stand in for a future real shoot. Never present them as real candidates, clients or placements.

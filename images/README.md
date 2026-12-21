# AW-TEAM image set

The photographs in `public/images/` are **stand-ins**: free-licence stock from Pexels, chosen to match the art direction so the layout can be judged. They are not pictures of AW's own candidates, clients or premises, and none of them was generated. Replace them with AW's own photography before launch, or have the licences reviewed if any are kept.

`prompts.json` holds the brief for each picture. Use it as a shot list for a photographer or as prompts for an image model.

## How to replace an image

1. Make or commission the picture from its `prompt` plus the `sharedLook` text, at or above `minWidth`.
2. Save it as `public/images/<id>.jpg`, keeping the file name.
3. Update the matching `alt` text in `lib/images.ts` so it describes the new picture.

## Assets

| id | Used in | Aspect on the page | Minimum width | Current stand-in |
| --- | --- | --- | --- | --- |
| `hero` | Hero: full height, right of the headline on desktop, behind it on phones | 4:5 | 2400px | [Pexels 36505843](https://www.pexels.com/photo/36505843/), 1600x2000 |
| `dubai-dusk` | Hero: small inset frame captioned Dubai, UAE | 3:2 | 1200px | [Pexels 15533154](https://www.pexels.com/photo/15533154/), 1400x934 |
| `about-portrait` | About AW: tall portrait | 4:5 | 1600px | [Pexels 10682438](https://www.pexels.com/photo/10682438/), 1200x1812 |
| `about-kitchen` | About AW: small frame overlapping the portrait | 3:2 | 1400px | [Pexels 17942687](https://www.pexels.com/photo/17942687/), 1500x865 |
| `hotels` | Industries: Hospitality & Hotels | 4:5 | 1400px | [Pexels 14036250](https://www.pexels.com/photo/14036250/), 1400x837 |
| `restaurants` | Industries: Restaurants & Food Services | 4:5 | 1400px | [Pexels 3752747](https://www.pexels.com/photo/3752747/), 1400x934 |
| `housekeeping` | Industries: Housekeeping & Cleaning | 4:5 | 1400px | [Pexels 29006838](https://www.pexels.com/photo/29006838/), 1400x934 |
| `logistics` | Industries: Logistics & Warehousing | 4:5 | 1400px | [Pexels 8069548](https://www.pexels.com/photo/8069548/), 1400x968 |
| `construction` | Industries: Construction & General Labour | 4:5 | 1400px | [Pexels 19982408](https://www.pexels.com/photo/19982408/), 1400x934 |
| `facilities` | Industries: Facilities & Support Services | 4:5 | 1400px | [Pexels 8273515](https://www.pexels.com/photo/8273515/), 1200x1800 |
| `employers` | For employers | 4:5 | 1600px | [Pexels 40773128](https://www.pexels.com/photo/40773128/), 1600x1067 |
| `closing` | Final call to action: full width behind the closing statement | 3:2 | 2880px | [Pexels 2115367](https://www.pexels.com/photo/2115367/), 1900x1267 |

The six industry pictures are shown almost monochrome and pick up colour on hover. Every other picture takes the shared grade in `app/globals.css` (`.photo`, `.photo-grade`), except the closing sunset, which keeps its own colour.

## Rules

- No text, logos, flags or watermarks in any image.
- One look across the set: deep charcoal shadows, warm champagne highlights, restrained saturation, no blue cast.
- African professionals, shown with dignity and at work. No staged stock smiles.
- Stock or generated people stand in for a real shoot. Never present them as real candidates, clients or placements.

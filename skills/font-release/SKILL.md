---
name: font-release
description: 'Create an installable font from original lettering, register seller accounts and list commercial fonts. Use for "make a font", "sell my typeface", "создай шрифт", "выложи шрифт на продажу" or "заведи аккаунты для продажи шрифтов". Produces tested fonts, buyer archives and verified listing links.'
---

# Release a typeface

## Establish the brief

1. **Source** the agent MUST inspect current artwork and history. Distinguish a raster sample from vector paths and an embedded font subset.
2. **Rights** the agent MUST establish who made the lettering and whether the owner can distribute font software. A logo license alone proves little.
3. **Scope** the agent SHOULD record scripts, case, weights and use sizes. Separate display lettering from paragraph text.

## Build editable masters

1. **Geometry** measure baseline, cap height, stroke width and terminals. Draw control letters H, O, n and o before extending the alphabet.
2. **Outlines** the agent SHOULD expand strokes, unite overlaps and correct contour direction. Preserve counters and optical overshoot.
3. **Scripts** draw native forms for each script. Check Ж, Д, Я and й separately. For French include Œœ, Ææ, Çç and accented capitals.
4. **Spacing** tune side bearings before kerning. Compare AV, To, ТА and Го. Keep distinctive logo alternates in optional OpenType sets.
5. **Exports** the agent MUST put .notdef first and assign Unicode mappings. Give weights distinct style names under one family. Export desktop and web files from the same master.

## Test the delivered files

1. **Coverage** the agent MUST reopen each export. Compare the requested code points against the character map and reject missing glyph IDs or empty visible outlines.
2. **Shaping** compare composed and decomposed text with HarfBuzz. Test kerning on and off. Check vertical bounds and regular to bold switching.
3. **Proof** render real words in each weight. Inspect accents, tight pairs and punctuation at intended sizes. Try “L’été à Noël”, “Съешь ещё” and “AVATAR”.
4. **Install** when requested, install desktop files for the current user. Preserve existing versions and verify discovery in a fresh process.
5. **Package** the agent MUST inspect the final ZIP. Include only licensed exports, terms and usage notes. Keep editable sources and private proofs separate.

## Sell and verify

For account creation or publication the agent MUST read [Seller workflow](references/sellers.md).
The agent SHOULD return buyer links separately from private files and application status.

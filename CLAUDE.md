# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development

This is a **zero-dependency static site** — no build step, no package manager, no framework.

- **Run locally**: Open `index.html` directly in a browser, or use any static file server (e.g. `python3 -m http.server`)
- **Deploy**: Copy the entire directory to any static host (GitHub Pages, Netlify, Vercel, etc.)

There are no lint, test, or build commands.

## Architecture

Single-page app with tab-based section switching. All sections coexist in the DOM; `showSection(name)` in `index.html` toggles the `.hidden` class to switch between them.

**Files:**
- `index.html` — HTML shell, navigation, and `showSection()` routing logic
- `css/styles.css` — All styles, CSS custom properties for type colors, responsive breakpoints, and animations
- `js/api.js` — PokeAPI wrapper exposed as `window.PokeAPI`; all fetch calls go through here
- `js/search.js` — Global autocomplete search bar (below the nav, works from any tab)
- `js/favorites.js` — "My Pokemon" collection persisted to `localStorage`
- `js/random.js` — Random Pokémon viewer with stats and weaknesses
- `js/evolution.js` — Evolution chain browser
- `js/generation.js` — Browse by generation with pagination
- `js/colors.js` — Browse by color with pagination
- `js/guess.js` — Silhouette guessing game

## Key Patterns

**API module (`api.js`)**: IIFE pattern exposes only `window.PokeAPI`. All PokeAPI fetches are cached in a `Map()` for the session to prevent duplicate requests. Sprite URLs are computed directly without an API call via `spriteUrl(id)`.

**Section lazy-loading**: The Eras and Guess sections initialize only on first visit, tracked via `window._genLoaded` and `window._guessLoaded`.

**Pagination**: Generation and color sections batch 30 Pokémon at a time using an offset variable (`_genOffset`, `_colorBatchOffset`) and a "Load More" button.

**Cross-section navigation**: The Random section saves the current species to `_currentPokemonSpecies`; "See Evolution Chain" uses this to jump to the Evolution section. Evolution chain nodes link back to the Random section.

**Global search (`search.js`)**: Fetches the full name list (`getAllPokemon()`, one request, cached) on first focus, then filters locally — prefix matches ranked before substring matches, numeric queries match Pokédex numbers. Selecting a suggestion calls `window.loadPokemon()`, which renders the card in the Random section. Suggestion clicks use `mousedown` so they beat the input's blur event.

**Favorites (`favorites.js`)**: IIFE exposes `window.Favorites`. The collection is an array of `{ id, name }` persisted to `localStorage` under `pokemon-explorer-favorites` (reads/writes are wrapped in try/catch so the in-memory list still works if storage is unavailable). `createFavoriteButton(id, name)` returns a self-updating ☆/★ toggle (used inline on the Random card); the "My Pokemon" tab re-renders on every visit via `renderFavorites()`, and toggles live-update it when `window._favsActive` is set. A `#fav-count` badge in the nav button tracks the count.

**Web Speech API**: `createSpeakButton()` in `api.js` returns a reusable 🔊 button that uses `SpeechSynthesisUtterance` to pronounce Pokémon names.

**Weakness calculation**: `getWeaknessChart()` in `api.js` fetches each of the Pokémon's types and combines damage relations into a unified multiplier map (handles dual types correctly, including immunities).

**Evolution chains**: `flattenChain()` recursively parses the PokeAPI evolution chain tree into a flat array, handling both linear chains and branching evolutions like Eevee.

## CSS

Design tokens are CSS custom properties at the top of `styles.css`, including 18 type-color variables (`--type-fire`, `--type-water`, etc.). The retro aesthetic uses the "Press Start 2P" font (loaded from Google Fonts) and `image-rendering: pixelated` on sprites. Mobile breakpoint is `max-width: 600px`.

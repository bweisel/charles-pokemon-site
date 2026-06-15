# Pokémon Explorer

A retro-styled, browser-based Pokémon encyclopedia powered by [PokéAPI](https://pokeapi.co). No installs, no build step — just open and play.

## Features

| Section | What it does |
|---|---|
| ⭐ **Random** | Roll a random Pokémon; shows sprite, types, height/weight, flavor text, stats, and weaknesses |
| 🔄 **Evolutions** | Search any Pokémon (or pick a random one) to see its full evolution chain with triggers |
| 📅 **Eras** | Browse all Pokémon by generation (Gen 1–9 / Kanto–Paldea), paginated in batches of 30 |
| 🎨 **Colors** | Filter Pokémon by their official PokéAPI color classification |
| ❓ **Guess!** | "Who's That Pokémon?" silhouette quiz — pick the right name from four choices |
| ❤️ **Faves** | Your saved "My Pokemon" collection — tap the ☆ on any Pokémon to add it; persists across visits |

Plus a **global search bar** (below the nav, available from every tab) with live autocomplete — search by name or Pokédex number and jump straight to any Pokémon's full card.

## Running locally

```bash
# Option 1 — just open the file
open index.html

# Option 2 — local HTTP server (avoids any browser file:// quirks)
python3 -m http.server
# then visit http://localhost:8000
```

## Project structure

```
pokemon-site/
├── index.html          # App shell, navigation, section routing
├── css/
│   └── styles.css      # All styling (design tokens, type colors, animations)
└── js/
    ├── api.js          # PokeAPI client (caching, weakness calc, speech)
    ├── search.js       # Global autocomplete search bar
    ├── favorites.js    # "My Pokemon" collection (localStorage)
    ├── random.js       # Random Pokémon section logic
    ├── evolution.js    # Evolution chain section logic
    ├── generation.js   # Era/generation browser logic
    ├── colors.js       # Color browser logic
    └── guess.js        # Guessing game logic
```

## Adding a new section

1. Add a `<section id="section-yourname">` block in `index.html`
2. Add a `<button>` in `<nav>` with `onclick="showSection('yourname')"`
3. Create `js/yourname.js` and source it at the bottom of `index.html`
4. Call `window.PokeAPI.*` methods for any data fetching — they're automatically cached

## API notes

All data comes from the free, public [PokéAPI](https://pokeapi.co) — no key required. The `api.js` module caches every response in a session-scoped `Map` so repeated lookups (e.g. clicking the same Pokémon in the evolution chain) never fire a second network request. Sprite image URLs are constructed directly from the Pokémon ID and don't require an API call.

## Design

- Font: [Press Start 2P](https://fonts.google.com/specimen/Press+Start+2P) (loaded from Google Fonts)
- Sprites use `image-rendering: pixelated` to preserve the retro pixel look
- 18 Pokémon type colors are defined as CSS custom properties (`--type-fire`, `--type-water`, …) in `styles.css`
- Mobile breakpoint: `max-width: 600px`

## Deployment

Copy the entire directory to any static host:

```bash
# GitHub Pages, Netlify, Vercel, S3, etc.
# No build output directory — the repo root IS the deployable artifact
```

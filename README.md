<div align="center">

# Gusto.AI — The Chef's Global Cookbook

*Recipes with provenance, crafted with craft.*

An heirloom-quality, AI-powered cookbook. Tell it what's in your pantry and it composes authentic dishes from around the world, each annotated with the culture and history behind the plate.

**Live site:** [gusto-ai.vercel.app](https://gusto-ai.vercel.app)

</div>

---

## Features

- **Pantry-matched recipes** — pick or type ingredients and get authentic regional dishes ranked by how well they match.
- **Provenance for every dish** — origin, region, native-script name, culinary history and fun facts.
- **Dietary & cuisine preferences** — filter by diet restrictions and favourite cuisines.
- **Private Collection** — save favourites, stored in your browser.
- **Weekly Menu Planner** — arrange dishes across the week.
- **Chef Gusto** — an AI cooking assistant for questions about any recipe.
- **Graceful fallback** — a hand-crafted recipe library keeps the app working without an API connection.

## Design

A premium cookbook aesthetic: ivory paper, burgundy and gold accents, Playfair Display and Cormorant Garamond typography, gilded recipe cards and ornamental dividers.

## Tech Stack

React 19 · TypeScript · Vite · Tailwind CSS 4 · Motion · Express · Google Gemini (`@google/genai`)

## Run Locally

**Prerequisites:** Node.js

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and set `GEMINI_API_KEY` to your Gemini API key.
3. Start the app:
   ```bash
   npm run dev
   ```

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the dev server (Express + Vite) |
| `npm run build` | Build the client and bundle the server |
| `npm start` | Run the production build |
| `npm run lint` | Type-check with `tsc` |

## Author

Curated & developed by **Adhidev Suneesh**.

# Psalm 23:5 Coffee

**Live Site:** https://psalm-23-5-coffee.vercel.app/

Website for **Psalm 23:5 Coffee** — *Coffee. Community. Comfort.*

## Tech Stack

- Vite + React 18 + TypeScript
- Tailwind CSS 3 + shadcn/ui (Radix UI primitives)
- Lucide React icons

## Project Structure

```text
public/
  favicon.ico
  logo.png
  robots.txt
src/
  assets/images/        # Café photography
  components/
    layout/             # Navbar, Footer
    sections/           # Hero, About, Menu, Visit, Community
    ui/                 # Retained shadcn/ui primitives (badge, sheet, tabs)
  data/                 # Centralized site metadata & menu data
  lib/                  # Shared utilities (cn)
  pages/                # Route pages (Index, NotFound)
  App.tsx
  index.css
  main.tsx
```

## Scripts

```sh
npm run dev       # Start local development server
npm run lint      # Run ESLint
npm run build     # Build production bundle
npm run preview   # Preview production bundle
```

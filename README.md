# SkoolCard

**Turn any Skool group into beautiful 1084×576 discovery cards using Grok Imagine.**

Paste a Skool community URL (e.g. `skool.com/sauce`), optionally add your email, and instantly generate 4 premium card variations. Download the one you like.

Built for Skool creators who want their communities to look elite.

## Features

- One-click generation: just paste a URL and hit "Generate 4 Cards"
- Auto-extracts group name, description, and member count (Playwright-powered, reliable)
- 4 high-quality style variations generated in parallel with Grok Imagine (xAI)
- Clean Skool.com-inspired UI (warm off-white, blue/green accents)
- Silent lead capture (saves submitted URLs + optional emails to `leads.json` for retargeting)
- Admin panel at `/admin` to export leads as CSV (password protected)
- Fully responsive, beautiful 2×2 card grid for easy picking

## Live Demo

Coming soon.

## Getting Started

### Prerequisites

- Node.js 18+
- An [xAI API key](https://x.ai) with Grok Imagine access (`XAI_API_KEY`)

### Installation

```bash
git clone https://github.com/skoolnoob/skoolcard.git
cd skoolcard
npm install
```

### Environment Variables

Create a `.env.local` file in the root:

```env
XAI_API_KEY=xai-your-key-here
ADMIN_PASSWORD=your-secure-admin-password
```

- `XAI_API_KEY` — Required for image generation
- `ADMIN_PASSWORD` — Required to access the `/admin` leads dashboard

### Run Locally

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build for Production

```bash
npm run build
npm start
```

## How It Works

1. User pastes a Skool URL
2. Server uses Playwright to reliably scrape the group name/description/members
3. Lead is silently saved
4. Four parallel calls to xAI's image generation API create the cards
5. User picks their favorite and downloads the PNG (exactly 1084×576)

## Project Structure

```
app/
├── api/
│   ├── extract-skool/     # Playwright scraper
│   ├── generate-card/     # Grok Imagine wrapper
│   ├── save-lead/         # Lead capture
│   └── admin/...
├── admin/                 # Password-protected leads viewer + CSV export
├── layout.tsx
└── page.tsx               # Main simple UI
```

## Tech Stack

- Next.js 16 (App Router + Turbopack)
- TypeScript + Tailwind
- Playwright (server-side scraping)
- xAI Grok Imagine API
- shadcn/ui components

## Notes

- The current version uses `grok-imagine-image-quality` and falls back to other image models.
- If your xAI key does not yet have image generation access, the app will surface a clear error with your team ID.
- `leads.json` is gitignored and acts as a simple local database.

## License

MIT — do whatever you want with it.

## Author

Built by @skoolnoob (with heavy Grok assistance).

---

Made for creators who take their Skool communities seriously.

## CreatorControl — app directory

This Next.js project powers the CreatorControl dashboard, a YouTube automation cockpit for creator teams.

### Scripts

```bash
npm run dev    # start local dev server
npm run lint   # lint with ESLint
npm run build  # production build
npm run start  # serve production build
```

### Environment Variables

None are required at build time. Supply a read-only YouTube Data API key in the UI when syncing channel data.

### Stack

- Next.js App Router with React Server Components
- Tailwind CSS (via `@tailwindcss/postcss`)
- Edge-friendly API route for YouTube sync (`src/app/api/channel/route.ts`)

### Deployment

Optimized for Vercel. After running `npm run build`, deploy with the Vercel CLI:

```bash
vercel deploy --prod --yes --token $VERCEL_TOKEN --name agentic-4f7d4766
```

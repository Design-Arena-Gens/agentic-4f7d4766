# CreatorControl — YouTube Automation Cockpit

CreatorControl is a Next.js application that helps YouTube teams automate repetitive workflows, monitor channel health, and keep production sprints on track.

## Features

- Live channel sync via the YouTube Data API (read-only key required)
- Production pipeline planner with persistent storage
- Metadata generator for titles, descriptions, tags, and timeline markers
- Automation playbooks with ready-to-run snippets for popular integration platforms

## Running Locally

```bash
cd app
npm install
npm run dev
```

Visit `http://localhost:3000` to view the dashboard. Provide a valid YouTube Data API key and channel ID to activate live channel statistics.

## Production Build

```bash
npm run lint
npm run build
npm run start
```

The project is optimized for Vercel deployment (see `app` directory).

## Environment

- Node.js 18+
- Next.js 14 (App Router, Tailwind CSS)

## Notes

- Credentials entered in the UI are stored locally in the browser; they are not persisted on the server.
- API requests are proxied through `/api/channel` to avoid exposing credentials in client-side requests.

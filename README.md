<p align="center">
  <img src="public/images/logo.png" alt="Risky Prasetyo Portfolio Logo" width="96" />
</p>

# Risky Prasetyo — Portfolio

Personal portfolio website for **Risky Prasetyo**, built with Next.js. It showcases selected work, public GitHub repositories, experience, education, activities, and contact links.

## Features

- Responsive home page with hero, project, about, and gallery sections
- Home and Projects pages synced with the public GitHub API for [@Riskypr](https://github.com/Riskypr), sorted by the most recently pushed repositories (`pushed_at`)
- Interactive project detail modal with a dark browser-frame preview, summary, repository stats (last push date, primary stack, stars/forks), tech tags, and GitHub/Live Demo links
- Static featured-project data (`src/constants/projects.ts`) as a fallback on the home page
- Contact panel, social links, interactive dock navigation, and a flippable monochrome vinyl music player with synced `.lrc` lyrics
- GitHub data cached and revalidated every 5 minutes by Next.js

## Tech stack

- [Next.js](https://nextjs.org/) 16 with the App Router
- [React](https://react.dev/) 19 and TypeScript
- [Tailwind CSS](https://tailwindcss.com/) 4
- Framer Motion, Three.js, and Lucide React for interface effects and visuals

## Getting started

### Requirements

- Node.js
- npm

### Install and run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser. The development server reloads as you edit files.

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Create a production build |
| `npm run start` | Serve the production build |
| `npm run lint` | Run ESLint |

## Project structure

```text
app/                 App Router pages and global styles
src/components/      Page sections, layout, and interactive components
src/constants/       Portfolio content and navigation data
src/lib/             GitHub repository data loader and utilities
public/              Images, icons, and other static assets
```

The home page is assembled in `app/page.tsx`, while `app/projects/page.tsx` displays the public repository list. Portfolio content such as experience and gallery items lives in `src/constants/`.

## GitHub projects

The project list is fetched server-side from the public GitHub API for `Riskypr` (`sort=pushed&direction=desc`), so no API token or environment variable is required. The home page displays the 4 most recently pushed repositories, while the Projects page lists all public repositories. GitHub data is cached and revalidated every 5 minutes (`revalidate = 300`). If the API request fails, the home page falls back to the featured projects in `src/constants/projects.ts`.

## Deployment

This Next.js app can be deployed to [Vercel](https://vercel.com/) or another platform that supports Next.js. See the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for platform-specific instructions.

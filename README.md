# Satsang Vala portfolio

## Run locally
    npm install
    npm run dev        # http://localhost:5173

## Before you publish
1. Edit `src/data.js`: set `EMAIL`, and add dates or points to `experience` if you want them shown.
2. Put your resume at `public/resume.pdf` (the Resume buttons link to it).

## Deploy free
**Vercel:** push to GitHub, import the repo at vercel.com, keep the Vite defaults, click Deploy.
**GitHub Pages:** `npm run build`, then publish the `dist` folder (for example with the `gh-pages` package, or a GitHub Actions Pages workflow). The build uses relative paths, so a repo sub-path works.

# SkyWatch — One-Tap Overhead Flight Radar (PWA)

A lightweight, zero-dependency Progressive Web App that tells you **which plane is flying over your home right now** — including **Origin → Destination**, airline, aircraft model, altitude, speed, sky elevation angle, and a live interactive mini-radar.

## Run Locally
```bash
cd skywatch
node scripts/dev-server.js
```
Open **http://localhost:3456** in Chrome, Safari, or Edge.

## Install on iPhone & Android (Free HTTPS Hosting)
Because mobile browsers require HTTPS for GPS and "Add to Home Screen", deploy this folder to **Vercel** (free):
1. Push the `skywatch` folder to GitHub (or run `npx vercel` inside `skywatch`).
2. Vercel automatically serves `/public` and the `/api/overhead` & `/api/geocode` serverless functions over HTTPS.
3. Open your new `https://...vercel.app` link in **Chrome on iPhone** (`Share → Add to Home Screen`) or **Chrome on Android** (`Menu → Install App`).

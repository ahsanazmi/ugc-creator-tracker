# UGC Tracker

A planner-style client tracker for UGC creators in India.

**Promise:** Never lose a brand follow-up, a payment, or usage-rights money again.

## Features (MVP)
- **Today** — follow-ups due, payment pending, usage expiring, money earned
- **Brand Pitches** — pipeline with 3-day follow-up reminders
- **Deals** — videos, amount, delivery date, usage period, payment status
- **Usage Rights** — expiry alerts so brands pay again to keep using a video
- **Payments** — pending vs paid
- **Portfolio** — creator profile card to share with brands
- **Templates** — pitch, follow-up, usage renewal, and payment-reminder messages

Data is saved in the browser (localStorage) in this MVP.

## Run locally
Open `index.html` in a browser, or serve the folder with any static server.

## Deploy
Static site — deploy the folder on Vercel with no build command and output directory `.`.

## Tech stack
- React 18 + TypeScript
- Vite build tool
- Framer Motion for animations
- Lucide icons

## Develop
```bash
npm install
npm run dev
npm run build
```

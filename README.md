# International Picnic Paris

> **"Sit together. Share your food. Share your stories."**  
> **Wednesday, 16 December 2026 · 5:00 PM – 8:00 PM (Europe/Paris) · Eiffel Tower, Paris**  
> Free entry · Bring food or snacks from your country · Organized by Sumanth Ammiti

A production-ready Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion, and React Three Fiber website for **International Picnic Paris**.

---

## Features

- **Interactive 3D Eiffel Tower Hero**: Built with React Three Fiber (`Three.js` + `@react-three/drei`), featuring a golden lattice tower, sweeping beacon, floating particles, and mouse / phone-tilt parallax (`prefers-reduced-motion` aware).
- **Live Countdown**: Real-time countdown to **16 December 2026, 5:00 PM Europe/Paris**.
- **Community & Interactive Flip Cards**: 3D flip cards for *Bring food*, *Meet the world*, *Real conversations*, and *Everyone welcome*.
- **Photo Gallery & Lightbox**: Verified royalty-free photography of Paris & food sharing with keyboard-accessible fullscreen lightbox (`Esc`, `←`, `→`).
- **Event Details & Google Maps**: Embedded Eiffel Tower map, *Get directions* link, and *What to bring* checklist.
- **3-Step Registration & Verification**:
  1. Validated with **Zod** on client & server, protected by **Cloudflare Turnstile**, and checked for duplicate emails/WhatsApp numbers. Saves a row to **Google Sheets** (`Email Verified = No`, `WhatsApp Verified = No`) and emails a 6-digit code via **Resend** (hashed and stored in **Upstash Redis** for 10 minutes, max 5 attempts).
  2. `POST /api/verify` checks the 6-digit code and updates the row to `Email Verified = Yes`.
  3. Shows a pre-filled WhatsApp (`wa.me`) confirmation button (`"Hi, I'm [name], confirming my registration for the International Picnic on 16 Dec"`), followed by a **"You're in!"** pass and `.ics` **Add to calendar** download.
- **WhatsApp Community & QR Code**: Direct join button and scannable QR code generated with `qrcode`.
- **Read-Only Admin Dashboard (`/admin`)**: Password-protected via `ADMIN_PASSWORD` (HMAC-signed HttpOnly cookie) displaying registration counts, verification stats, and the live Google Sheet table.
- **GDPR Privacy Page (`/privacy`)**: Data minimization notice and data deletion on request.

---

## Setup Guides

### 1. Google Sheets (Service Account)

1. Go to [Google Cloud Console](https://console.cloud.google.com/) and create (or select) a project.
2. Enable the **Google Sheets API** under **APIs & Services → Library**.
3. Go to **APIs & Services → Credentials → Create Credentials → Service Account**, give it a name (e.g. `picnic-sheets-writer`), and click **Done**.
4. Open the created Service Account → **Keys → Add Key → Create new key → JSON** and download the JSON key file.
5. From the JSON file:
   - Copy `client_email` into `GOOGLE_SERVICE_ACCOUNT_EMAIL`.
   - Copy `private_key` into `GOOGLE_PRIVATE_KEY` (keep quotes around it and keep `\n` escapes intact).
6. Create a new Google Sheet in Google Drive. Copy its spreadsheet ID from the URL (`https://docs.google.com/spreadsheets/d/<GOOGLE_SHEET_ID>/edit`) into `GOOGLE_SHEET_ID`.
7. Click **Share** on the Google Sheet and grant **Editor** access to `GOOGLE_SERVICE_ACCOUNT_EMAIL`.
8. The app automatically writes the header row on the first submission:
   `Timestamp`, `Name`, `Email`, `WhatsApp`, `Country`, `Guests`, `Food/Snack`, `Dietary notes`, `Email Verified`, `WhatsApp Verified`.

### 2. Resend (Verification Emails)

1. Sign up or log in at [Resend](https://resend.com/).
2. Create an API key under **API Keys** and copy it to `RESEND_API_KEY`.
3. For production, verify your sending domain in Resend under **Domains** and optionally set `RESEND_FROM_EMAIL="International Picnic Paris <hello@yourdomain.com>"`. (Without a custom domain, Resend's `onboarding@resend.dev` only delivers to your own Resend account email.)

### 3. Upstash Redis (6-Digit OTP Storage)

1. Sign up or log in at [Upstash Console](https://console.upstash.com/).
2. Click **Create Database**, choose a region close to your Vercel region (e.g., `eu-west-1` or `eu-central-1` for Paris).
3. Under **REST API**, copy **UPSTASH_REDIS_REST_URL** and **UPSTASH_REDIS_REST_TOKEN** into your environment variables.

### 4. Cloudflare Turnstile (Anti-Spam)

1. Log in to the [Cloudflare Dashboard](https://dash.cloudflare.com/) and open **Turnstile**.
2. Click **Add Widget**, add your domain (plus `localhost` for local testing), and select **Managed** widget mode.
3. Copy the **Site Key** to `TURNSTILE_SITE_KEY` and the **Secret Key** to `TURNSTILE_SECRET_KEY`.

---

## Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your credentials (note: in local `development` mode, if external keys are omitted, an in-memory fallback lets you test registration, verification, and `/admin` locally—check your terminal for the 6-digit code):
   ```bash
   cp .env.example .env.local
   ```
3. Start the dev server:
   ```bash
   npm run dev
   ```
4. Open [http://localhost:3000](http://localhost:3000).

---

## Pushing to GitHub

1. Initialize or verify git status (make sure `.env.local` is never tracked):
   ```bash
   git status
   ```
2. Commit your changes:
   ```bash
   git add .
   git commit -m "Initial commit: International Picnic Paris website"
   ```
3. Create a new repository on GitHub, add the remote, and push:
   ```bash
   git remote add origin https://github.com/<your-username>/international-picnic-paris.git
   git branch -M main
   git push -u origin main
   ```

---

## Deploying to Vercel

1. Go to [Vercel](https://vercel.com/new) and import your GitHub repository.
2. Under **Environment Variables**, add all variables from `.env.example`:
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL`
   - `GOOGLE_PRIVATE_KEY`
   - `GOOGLE_SHEET_ID`
   - `RESEND_API_KEY`
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   - `TURNSTILE_SITE_KEY`
   - `TURNSTILE_SECRET_KEY`
   - `ADMIN_PASSWORD`
   - `NEXT_PUBLIC_SITE_URL` (set to your production URL, e.g. `https://international-picnic-paris.vercel.app`)
3. Click **Deploy**.
4. Once deployed, add your Vercel production domain to your **Cloudflare Turnstile** widget hostnames so the challenge renders in production.

# Odyssey

**About:**
Compare living costs, monthly runway, and 15-day arrival weather for any city in the world. Built with Next.js, Open-Meteo, Frankfurter, Resend, and Supabase with zero signup.

---

## Why I Built This
Planning a remote stay or relocation means jumping between cost-of-living sites, weather apps, and visa notes. **Odyssey** brings the essentials into one place with zero signup, extending **The Outpost** (https://the-outpost-blush.vercel.app/) and **WeatherMood** (https://eternal9294f.github.io/WeatherMood/).

## What It Does
* **Search Any City:** Pick your **Home City** and search **24 curated nomad hubs** or **any city in the world**.
* **Home vs. Target Comparison:** See how much cheaper or more expensive your target city is compared to home.
* **3-Tier Budgets & Runway:** Compare **Backpacker**, **Balanced**, and **Comfort** monthly estimates (Housing, Workspace, Food, Transit & SIM) in **USD**, **INR**, or **EUR** against your monthly budget.
* **15-Day Arrival Weather:** Check live weather today or up to `+15 days` ahead alongside your Home City's weather, with packing and activity tips.
* **Email Trip Summary (Optional):** Enter your name, email, and timeframe (`2 weeks`, `1 month`, `Later`) to receive a clean trip summary in your inbox.

## APIs Used
* **Open-Meteo Geocoding & Forecast:** Global city search, coordinates, live weather, and 16-day forecasts (free, no key).
* **Frankfurter:** Live USD, INR, and EUR exchange rates (free, no key).
* **Resend:** Sends optional trip summary emails (`RESEND_API_KEY`).
* **Supabase:** Stores optional trip plan leads in `trip_plans` (`SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`).

## What I Would Improve Next
* Verify a custom domain in Resend so emails deliver to any user's inbox.
* Add deeper city-level cost crowdsourcing as usage grows.

## Run Locally
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

---

Built by **Aditya Naagar (@eternal9294f)**.

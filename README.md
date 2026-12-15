# Odyssey

**GitHub About Description (174 chars):**
`Compare living costs, monthly runway, and 15-day arrival weather for any city in the world. Built with Next.js, Open-Meteo, Frankfurter, Resend, and Supabase with zero signup.`

---

## What Odyssey Is & Why It Matters to Me
**Odyssey** is a zero-signup global relocation, monthly budget, and arrival-weather explorer built by **Aditya Naagar (@eternal9294f)**.

It extends two of my earlier projects, **The Outpost** (nomad hub directory) and **WeatherMood** (sensory weather utility), into a practical tool for anyone asking: *"If I move or work from this city next month, how much will it cost compared to home, and what will the weather feel like when I land?"* It also serves as the utility stepping stone toward **TRAVELLED**, my next-stage creator-grounded trip planner.

---

## Special Features
* **Any City in the World:** Search 24 curated nomad hubs or any global city via Open-Meteo Geocoding.
* **Home vs. Target City Comparison:** Pick where you are from and see how much cheaper or more expensive your target city is.
* **Monthly Budget Runway & 3 Lifestyles:** Compare **Backpacker**, **Balanced**, and **Comfort** monthly estimates (Housing, Workspace, Food, Transit & SIM) in **USD**, **INR**, or **EUR**.
* **15-Day Arrival Weather Tracker:** Check live weather today or up to `+15 days` ahead alongside your Home City's weather, with practical packing and activity tips.
* **Rotating Japanese Quotes:** Gently cycles through positive Japanese proverbs in the corner as you explore.
* **Optional Email Trip Summary:** Enter your name, email, and timeframe (`2 weeks`, `1 month`, `Later`) to receive a clean trip summary with a warm sign-off, without any password or login wall.

---

## How We Use APIs
1. **Open-Meteo Geocoding API** (`src/lib/geocoding.ts`): Free, no-key API that resolves any searched city to coordinates, country, and population.
2. **Open-Meteo Forecast API** (`src/lib/weather.ts`): Free, no-key API that fetches live weather and 16-day forecasts, mapped to WeatherMood's 8 felt-mood states with a seasonal fallback.
3. **Frankfurter API** (`src/lib/currency.ts`): Free, no-key API that fetches live USD-to-INR and USD-to-EUR exchange rates with static fallback rates.
4. **Resend** (`src/app/api/send-plan/route.ts`): Sends the optional trip summary email using `RESEND_API_KEY`.
5. **Supabase** (`src/app/api/send-plan/route.ts`): Stores optional trip plan leads in `trip_plans` using `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.

---

## What I Did This Time & What I Would Improve Next
* **Done in v1:** Zero-signup global search, Home vs. Target comparison, 3-tier budgets, live currency conversion, 15-day weather comparison, and optional email + Supabase lead capture.
* **Next Improvements:** Verify a custom domain in Resend so emails deliver to any user's inbox, and add deeper city-level cost crowdsourcing as the user base grows.

---

## Related Projects
* **The Outpost:** [Live App](https://the-outpost-blush.vercel.app/) | [GitHub](https://github.com/Eternal9294f/TheOutpost)
* **WeatherMood:** [Live App](https://eternal9294f.github.io/WeatherMood/) | [GitHub](https://github.com/Eternal9294f/WeatherMood)
* **Shinri, Kagura Insights & Urban Log:** [GitHub Profile](https://github.com/Eternal9294f)
* **Google Merchandise Store (GA4) RCA:** [GitHub](https://github.com/Eternal9294f/google-merchandise-ga4-friction-rca)
* **Spotify Listening Behaviour RCA:** [GitHub](https://github.com/Eternal9294f/Spotify-analytics)
* **TRAVELLED (Next Stage):** [Figma](https://www.figma.com/)

---

## Run Locally
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

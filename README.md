<h1 align="center">ODYSSEY</h1>

<p align="center">
  A zero-signup global relocation and monthly budget explorer for remote workers and travelers.<br>
  Compare living costs against your home city, check your monthly runway, and preview 15-day arrival weather for any city in the world.
</p>

---

## Built On

| Project | Role | Live App |
| :--- | :--- | :--- |
| **The Outpost** | Nomad hub directory & Wi-Fi benchmarks | https://the-outpost-blush.vercel.app/ |
| **WeatherMood** | Sensory weather mood translation | https://eternal9294f.github.io/WeatherMood/ |

---

## What It Does
* **Global City Search:** Pick your **Home City** and search **24 curated nomad hubs** or **any city in the world**.
* **Home vs. Target Comparison:** See how much cheaper or more expensive your target city is compared to home.
* **3-Tier Budgets & Runway:** Compare **Backpacker**, **Balanced**, and **Comfort** monthly estimates (Housing, Workspace, Food, Transit & SIM) in **USD**, **INR**, or **EUR**.
* **15-Day Arrival Weather:** Check live weather today or up to `+15 days` ahead alongside your Home City's weather, with packing and activity tips.
* **Email Trip Summary (Optional):** Enter your name, email, and timeframe (`2 weeks`, `1 month`, `Later`) to receive a clean trip summary in your inbox.

---

## How It Works
1. **Set Your Baseline:** Enter **Your Home City** and **Monthly Budget** (via slider or number input).
2. **Explore Any City:** Search any city globally or filter the 24 curated hubs to see instant budget fit (green if under budget, orange if over).
3. **Compare & Save:** Open a city to inspect its 3-tier monthly breakdown, compare 15-day arrival weather against home, or email yourself the trip summary.

---

## APIs Used

| Service | Purpose | Auth |
| :--- | :--- | :--- |
| **Open-Meteo Geocoding** | Global city search & coordinates | No key required |
| **Open-Meteo Forecast** | Live weather & 16-day arrival forecast | No key required |
| **Frankfurter** | Live USD / INR / EUR exchange rates | No key required |
| **Resend** | Optional trip summary emails | `RESEND_API_KEY` |
| **Supabase** | Optional lead storage (`trip_plans`) | `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` |

---

<p align="center">Built by <strong>Aditya Naagar (@eternal9294f)</strong></p>

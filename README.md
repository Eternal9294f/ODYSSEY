<h1 align="center">ODYSSEY</h1>

<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=18&pause=1000&color=9B1C1C&center=true&vCenter=true&width=680&lines=Search+any+city+in+the+world+and+compare+living+costs;Check+3-tier+monthly+budgets+and+15-day+arrival+weather;Send+your+trip+summary+straight+to+your+inbox.+Zero+signup." alt="ODYSSEY Animated Intro" />
</p>

<p align="center">
  Search any city in the world, compare your living costs versus theirs, and choose a place to go.<br>
  Get the details of what you have created straight in your email inbox, with zero signup.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/React-20232A?style=flat-square&logo=react&logoColor=61DAFB" alt="React" />
  <img src="https://img.shields.io/badge/Open--Meteo_API-2563EB?style=flat-square&logo=icloud&logoColor=white" alt="Open-Meteo API" />
  <img src="https://img.shields.io/badge/Frankfurter_API-16A34A?style=flat-square&logo=cashapp&logoColor=white" alt="Frankfurter API" />
  <img src="https://img.shields.io/badge/Resend-18181B?style=flat-square&logo=maildotru&logoColor=white" alt="Resend" />
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=flat-square&logo=supabase&logoColor=white" alt="Supabase" />
</p>

<p align="center">
  <img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%" alt="Animated Divider" />
</p>

### What ODYSSEY Is Capable Of

`Global Search` `Home vs. Target` `3-Tier Budgets` `15-Day Weather` `Nomad Logistics` `Email Summary`

* **Global City Search:** Browse 24 curated nomad hubs or search any city in the world.
* **Home vs. Target Comparison:** Pick your Home City and immediately see how much cheaper or more expensive your target city is compared to home.
* **Monthly Budget Runway & 3 Lifestyles:** Compare **Backpacker**, **Balanced**, and **Comfort** monthly estimates (Housing, Workspace, Food, Transit & SIM) in **USD**, **INR**, or **EUR** using live exchange rates.
* **15-Day Arrival Weather Comparison:** Check live weather today or up to `+15 days` ahead for both your Home City and Target City, with packing and activity tips.
* **Nomad Logistics & Outbound Links:** View verified Wi-Fi speeds, IST time-zone offset, Indian-passport visa notes, hangout/workspace picks, shareable links, and pre-filled stay, eSIM, and flight searches.
* **Email Trip Summary:** Enter your name, email, and timeframe (`2 weeks`, `1 month`, `Later`) to receive a clean trip summary in your inbox.

<p align="center">
  <img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%" alt="Animated Divider" />
</p>

### How It Works

`Step 1: Set Home Baseline` `Step 2: Search & Compare` `Step 3: Send Summary`

1. **Set Your Baseline:** Enter **Your Home City** and **Monthly Budget** (via slider or number input) so ODYSSEY knows what you are comparing against.
2. **Explore & Compare:** Search any city globally or filter the 24 curated hubs to see instant budget fit (green if under budget, orange if over), inspect the 3-tier monthly breakdown, and check 15-day arrival weather alongside home.
3. **Save to Your Inbox:** Enter your name, email, and travel timeframe (`2 weeks`, `1 month`, `Later`) to email yourself a clean trip summary without creating an account.

<p align="center">
  <img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%" alt="Animated Divider" />
</p>

### How the APIs Work (In Plain English)

`Open-Meteo` `Frankfurter` `Resend` `Supabase`

* **Finding Cities & Checking Weather (Open-Meteo Geocoding & Forecast):** When you type a city name, ODYSSEY asks Open-Meteo to find its coordinates and pull live weather plus a 16-day arrival forecast. No API key is needed, so city search and weather work right away.
* **Converting Currencies Live (Frankfurter):** When you switch between **USD**, **INR**, and **EUR**, ODYSSEY checks Frankfurter for live exchange rates so monthly budgets convert automatically, with safe fallback rates if offline.
* **Sending Your Trip Summary (Resend & Supabase, Optional):** If you email yourself a trip summary, Resend delivers it via `RESEND_API_KEY`, while Supabase optionally saves the trip plan record in `trip_plans` via `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.

<p align="center">
  <img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%" alt="Animated Divider" />
</p>



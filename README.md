<h1 align="center">ODYSSEY</h1>

<p align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=600&size=18&pause=1000&color=9B1C1C&center=true&vCenter=true&width=680&lines=Search+any+city+and+compare+living+costs+vs.+home;3-tier+monthly+budgets+and+15-day+arrival+weather;Send+your+trip+summary+straight+to+your+inbox.+Zero+signup." alt="ODYSSEY Animated Intro" />
</p>

<p align="center">
  Search any city in the world, compare your living costs versus theirs, and choose a place to go.<br>
  Get the details of what you have created straight in your email inbox, with zero signup.<br>
  <strong>Live Demo:</strong> <a href="https://odyssey-one-beta.vercel.app/">https://odyssey-one-beta.vercel.app/</a>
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

### Why This Matters

I built **ODYSSEY** because checking real monthly living costs, Wi-Fi, weather, and home-vs-target trade-offs across borders takes too much tab-hopping before you even know if a place fits. Having this in one clean, zero-signup flow helps me compare real numbers against my home baseline and move one step closer to my long-term goal of becoming a digital nomad.

### What ODYSSEY Is Capable Of

`Global Search` `Home vs. Target` `3-Tier Budgets` `15-Day Weather` `Nomad Logistics` `Email Summary`

* **Global City Search:** Browse 24 curated nomad hubs or search any city in the world.
* **Home vs. Target Comparison:** Pick your Home City and immediately see how much cheaper or more expensive your target city is.
* **Monthly Budget Runway & 3 Lifestyles:** Compare **Backpacker**, **Balanced**, and **Comfort** monthly estimates (Housing, Workspace, Food, Transit & SIM) in **USD**, **INR**, or **EUR** using live exchange rates.
* **15-Day Arrival Weather Comparison:** Check live weather today or up to `+15 days` ahead for both your Home City and Target City, with packing and activity tips.
* **Nomad Logistics & Outbound Links:** View verified Wi-Fi speeds, IST time-zone offset, Indian-passport visa notes, hangout/workspace picks, shareable links, and pre-filled stay, eSIM, and flight searches.
* **Email Trip Summary:** Enter your name, email, and timeframe (`2 weeks`, `1 month`, `Later`) to receive a clean trip summary in your inbox.

<p align="center">
  <img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%" alt="Animated Divider" />
</p>

### How It Works

`Step 1: Set Baseline` `Step 2: Search & Compare` `Step 3: Send Summary`

1. **Set Your Home Baseline:** Pick your Home City and enter your monthly budget so ODYSSEY has a clear starting point to compare against.
2. **Search Any City & Compare:** Browse the 24 curated hubs or search any city worldwide to check budget fit, compare **Backpacker**, **Balanced**, and **Comfort** monthly costs, and preview 15-day arrival weather alongside your home city.
3. **Send Your Trip Summary:** Enter your name, email, and travel timeframe (`2 weeks`, `1 month`, `Later`) to get a clean summary sent straight to your inbox without creating an account.

<p align="center">
  <img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%" alt="Animated Divider" />
</p>

### How the APIs Work

`Open-Meteo` `Frankfurter` `Resend` `Supabase`

* **City Search & 15-Day Weather (Open-Meteo):** Whenever you search a city or check arrival weather, ODYSSEY asks Open-Meteo for the city's coordinates and pulls current weather plus a 16-day forecast with no API key required.
* **Currency Conversion (Frankfurter):** When you switch between **USD**, **INR**, and **EUR**, ODYSSEY fetches exchange rates from Frankfurter so monthly budgets update automatically, with safe fallback rates if offline.
* **Inbox Delivery & Optional Storage (Resend & Supabase):** When you email yourself a trip summary, Resend sends the email using `RESEND_API_KEY`, and Supabase can optionally store trip plan entries in `trip_plans` using `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`.

<p align="center">
  <img src="https://user-images.githubusercontent.com/73097560/115834477-dbab4500-a447-11eb-908a-139a6edaec5c.gif" width="100%" alt="Animated Divider" />
</p>

### Extensions & Roadmap to TRAVELLED

`WeatherMood` `The Outpost` `ODYSSEY` `TRAVELLED`

* [**WeatherMood**](https://eternal9294f.github.io/WeatherMood/): Started with translating weather data into sensory felt-mood states.
* [**The Outpost**](https://the-outpost-blush.vercel.app/): Expanded into nomad hubs with living cost context, Wi-Fi benchmarks, and hub details.
* **ODYSSEY:** Extends that foundation into a zero-signup global budget, comparison, arrival weather, and trip summary explorer.
* **TRAVELLED:** A creator-grounded travel platform for planning and experiencing trips tailored to how people travel, built one step closer from here.

---

### Local Setup

```bash
git clone [https://github.com/Eternal9294f/odyssey.git](https://github.com/Eternal9294f/odyssey.git)
cd odyssey
npm install
npm run dev

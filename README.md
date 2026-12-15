# Odyssey

Odyssey is a zero-signup global relocation, monthly budget, and arrival-weather explorer built by **Aditya Naagar (@eternal9294f)**.

## Features
* **Any City in the World:** Search 24 curated nomad hubs or any global city via Open-Meteo Geocoding.
* **Home vs. Target City Comparison:** Compare monthly living costs against your home city.
* **3-Tier Monthly Budgets & Runway:** View **Backpacker**, **Balanced**, and **Comfort** estimates across Housing, Workspace, Food, and Transit/SIM in **USD**, **INR**, or **EUR**.
* **15-Day Arrival Weather Tracker:** Check live weather mood today or up to +15 days ahead, with practical packing and activity tips.

## APIs Used (All Free, No API Key Required)
1. **Open-Meteo Geocoding API** (`src/lib/geocoding.ts`): Resolves any searched city to coordinates, country, and population.
2. **Open-Meteo Forecast API** (`src/lib/weather.ts`): Fetches current weather and 16-day daily forecasts, mapped to WeatherMood's 8 felt-mood states with a seasonal fallback.
3. **Frankfurter API** (`src/lib/currency.ts`): Fetches live USD-to-INR and USD-to-EUR exchange rates with static fallback rates.

## Run Locally
```bash
npm install
npm run dev
```
Open `http://localhost:3000`.

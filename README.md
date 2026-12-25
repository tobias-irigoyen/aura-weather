<div align="center">

<img src="public/android-chrome-192x192.png" alt="AuraWeather logo" width="120" />

# AuraWeather

**Search any city to see its current weather and 7-day forecast, and keep your favorites close at hand.**

![Vue](https://img.shields.io/badge/Vue-3-20232A?style=for-the-badge&logo=vuedotjs&logoColor=4FC08D)
![TypeScript](https://img.shields.io/badge/TypeScript-6-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?style=for-the-badge&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-0F172A?style=for-the-badge&logo=tailwindcss&logoColor=38BDF8)

[Features](#-features) · [Getting started](#-getting-started) · [How it uses the API](#-how-it-uses-the-api) · [Project structure](#-project-structure)

</div>

---

## ✨ Features

- 🔎 **Search by city** to see its temperature and conditions, with different icons for day and night.
- ⌨️ **Find it as you type:** suggestions show the region and country, so you can tell Paris, France from Paris, Texas.
- 🗣️ **Use it in English or Spanish:** pick the language in the menu. City names, dates and numbers change too.
- 🌐 **Search in your language:** "Londres" finds London, in English, Spanish or your browser's language.
- 📅 **Plan the week** with a 7-day forecast: highs, lows and chance of rain.
- 💨 **Check the details:** humidity, wind speed and pressure.
- 💙 **Save your favorite cities** and see their current weather in one place.
- 🕘 **Go back to past searches:** the last 16 cities, grouped by date.
- 🌍 **Start with popular cities:** Paris, Dubai, Kyoto and London on the home page.

Favorites and searches are saved in your browser, so there is no account to create.

## 🚀 Getting started

You need [Node.js](https://nodejs.org) 22.12 or later. No API key is required.

```bash
git clone https://github.com/tobias-irigoyen/weather-checker
cd weather-checker
npm install
npm run dev
```

Then open the address shown in the terminal, usually `http://localhost:5173`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the development server |
| `npm run build` | Checks the types and builds the site into `dist` |
| `npm run preview` | Serves the built site locally |

## 📡 How it uses the API

All the data comes from [Open-Meteo](https://open-meteo.com). Its forecast works with coordinates, not names, so a new city needs several requests: first to find it and then to get its weather. The app keeps those requests to a minimum:

- **Each city is located only once.** Its coordinates are saved in the browser for future visits.
- **Cities are searched in up to three languages at once,** because the API only matches names in the language it is asked for.
- **Suggestions wait until you pause typing** before asking the API, and repeated searches are not requested again.
- **Weather is reused for 10 minutes.** Opening the details of a city you just searched needs no new request.
- **Lists use a single weather request.** Favorites, history and popular cities each load all their temperatures together.
- **Temporary failures get a second try.** If the network or the server fails, the app retries once before showing an error.

This logic lives in [`src/services/getWeather.ts`](src/services/getWeather.ts) and [`src/services/apiClient.ts`](src/services/apiClient.ts).

## 📁 Project structure

```text
src/
├── assets/       Icons and images
├── components/   Weather cards, search, modal, header and footer
├── composables/  Language, city names, dates and numbers
├── i18n/         Language settings and texts in English and Spanish
├── router/       Page routes
├── services/     Open-Meteo client and request cache
├── stores/       Favorites and recent searches
├── utils/        Weather codes and URL formatting
└── views/        Home, Detail, Favorites and History
```

**Also used:** [Pinia](https://pinia.vuejs.org) for saved data, [Vue Router](https://router.vuejs.org) for navigation, [Vue I18n](https://vue-i18n.intlify.dev) for translations, and [Lucide](https://lucide.dev) and [PrimeIcons](https://primevue.org/icons) for icons.

## 📄 License

The code is available under the [GNU General Public License v2.0](LICENSE).

---

<div align="center">

Made with 🤍 by [Tobías Irigoyen](https://tobiasirigoyen.dev)

</div>

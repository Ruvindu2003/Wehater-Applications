# Weather Analytics Application

Secure weather dashboard that pulls OpenWeatherMap data, calculates a custom comfort index, ranks cities, and exposes the results through an Auth0-protected API and React UI.

---

## 1. Setup Instructions

### Backend (`Backend/`)
- `npm install`
- Copy `.env.example` to `.env` and populate:
  - `OPENWEATHER_API_KEY` – your OpenWeatherMap API key
  - `AUTH0_AUDIENCE` – Auth0 API identifier (e.g. `https://weather-api`)
  - `AUTH0_ISSUER_BASE_URL` – Auth0 domain URL (e.g. `https://dev-xxxx.us.auth0.com/`)
  - `PORT` (optional, defaults to 5000)
- Populate `cities.json` with at least 10 cities (already seeded with sample IDs).
- `npm run dev`

### Frontend (`Wether-App/`)
- `npm install`
- Copy `.env.example` to `.env` and add your Auth0 SPA credentials:
  - `VITE_AUTH0_DOMAIN`
  - `VITE_AUTH0_CLIENT_ID`
  - `VITE_AUTH0_AUDIENCE` (must match backend `AUTH0_AUDIENCE`)
- `npm run dev`

### Auth0 Configuration
1. Create a Regular Web Application (SPA) and a corresponding API in Auth0.
2. Enable the API for the SPA (authorized applications list) and set `https://weather-api` as the identifier.
3. Allowed Callback URLs: `http://localhost:5173`
4. Allowed Logout URLs: `http://localhost:5173`
5. Allowed Web Origins: `http://localhost:5173`
6. Disable public signups under **Authentication → Database → Settings**.
7. Create the test user `careers@fidenz.com` with password `Pass#fidenz` in the database connection and verify their email.
8. Enable MFA (e.g. Email) for the tenant or targeted connection.

> The backend rejects requests without a valid Auth0 JWT. The frontend refuses to load weather data unless a bearer token for the configured audience can be obtained.

---

## 2. Comfort Index Formula

The Comfort Index Score (0–100) blends three factors calculated server-side.

| Metric | Weight | Rationale |
| --- | --- | --- |
| **Temperature** | 50 % | Human comfort is most sensitive to temperature. The curve favors an outdoor-friendly 22 °C (295.15 K) and penalizes deviations at 3 points per Kelvin (±10 °C still yields ≥70). |
| **Humidity** | 30 % | Sticky or excessively dry air reduces comfort. We treat 50 % relative humidity as ideal and deduct 2 points per percentage point away from that midpoint. |
| **Cloudiness** | 20 % | Sunny conditions generally feel more pleasant, so we invert cloud cover (0–100 %). |

Formulas:

- `tempScore = clamp(0, 100, 100 - |tempK - 295.15| * 3)`
- `humidityScore = clamp(0, 100, 100 - |humidity - 50| * 2)`
- `cloudScore = 100 - cloudiness`
- `comfortIndex = round(tempScore * 0.5 + humidityScore * 0.3 + cloudScore * 0.2)`

### Trade-offs Considered
- **Simplicity vs realism:** We prioritised a readable linear blend. More complex models (e.g. heat index, dew point) were skipped to keep the scoring transparent and auditable.
- **Global applicability:** Ideal ranges were chosen to represent temperate outdoor comfort. This disadvantages regions where hotter/cooler climates are normal; the README documents it as a known limitation.
- **Cloud weighting:** Cloud cover influences perceived comfort but less than temp/humidity, hence 20 % weight. Wind speed was considered but omitted to avoid diluting the three core metrics.

### Known Limitations
- Dew point and wind chill are not modelled; extreme climates may receive scores that do not match local expectations.
- City list is static; the caching layer assumes the list changes rarely.
- MFA enforcement resides in Auth0; the backend expects JWTs but does not verify MFA claim explicitly.

---

## 3. Caching Design

| Layer | TTL | Implementation | Notes |
| --- | --- | --- | --- |
| **Raw weather responses** | 5 minutes | `node-cache` inside `weatherService` keyed by city ID | Prevents repeated OpenWeatherMap calls; provides source metadata (`api`/`cache`). |
| **Processed ranking** | 5 minutes | `node-cache` in `weatherRoutes` keyed by `weather_list_processed` | Serves identical dashboards quickly. Invalidated automatically after TTL. |

A debug endpoint `GET /api/cache/status` (JWT protected) returns keys and hit/miss statistics for both caches.

---

## 4. Application Overview

- **Backend:** Express 5, protected via Auth0 JWT middleware, OpenWeatherMap integration, comfort index calculation, caching, and cache status endpoint.
- **Frontend:** React + Vite SPA with Auth0 React SDK, responsive Tailwind UI, dashboard with ranking, refresh, and secure logout. Requires valid audience-bound tokens to call the API.

---

## 5. Running Tests / Further Work
- Unit tests for the comfort index are a suggested enhancement (not included).
- Bonus features such as dark mode, filtering, and graphs can be layered onto the existing component structure.

# ER Wait Finder

### Sesi Gbenu, Leslie Ekeh

**Live site:** https://quebecemergencyroom.vercel.app/

## Description

When people are in need of care, they experience a delay of care due to overcapacity of the Emergency Rooms. With the ER Wait Finder, we display hospitals in Quebec with real time wait times, color coding them according to capacity.

The app is for patients, families, caregivers, hospital staff, and health planners. 
It uses the public [Urgences Quebec API](https://sante.handled.tools/api), which publishes open data from Quebec's Ministry of Health and Social Services (MSSS), refreshed every 15 minutes.

**Pages:** Home (map, hospital list, selected hospital, saved hospitals), About, Help.

**Not medical advice.** This site shows crowding only. Call 911 in an emergency.

## Target Browsers

- Desktop: the latest versions of **Google Chrome, Mozilla Firefox, and Microsoft Edge** (the tested targets).
- Mobile (iOS Safari, Android Chrome): the pages load and are usable, but the layout is not optimized for small screens and has not been fully tested.

## Developer Manual

See the [Developer Manual](#developer-manual-1) below, also saved as [docs/developer-manual.md](docs/developer-manual.md).

---

# Developer Manual

*This section is for future developers taking over the project. It is assumed one has a basic understanding of web development and how to deploy websites. *

## System Overview

- **Front end:** HTML, CSS and JavaScript in `public/`. It uses two libraries, loaded from a CDN: **Leaflet** (the map) and **Chart.js** (the 24-hour occupancy graph).
- **Back end:** a Node.js and Express server in `index.js`. The front end never calls outside services directly. Every request goes through our own `/api/...` routes.
- **Database:** Supabase (Postgres). One table, `saved_hospitals`.
- **External API:** Urgences Quebec (`https://sante.handled.tools/api`): `/now`, `/facilities`, `/cliniques`, and `/facility/{id}/history`. No key is needed.
- **Hosting:** Vercel, configured by `vercel.json`.

### Project structure

```
index.js        Express server and all API routes
vercel.json     Vercel deployment configuration
package.json    Dependencies and the start script
.env            Local secrets (not committed)
public/
  home.html, home.js, style.css     Home page (map, list, selected hospital, saved list)
  about.html,                      About page
  help.html                        Help page
  style.css                        Shared styles
docs/
  developer-manual.md              Copy of this manual
```

## 1. How to Install

1. Install [Node.js](https://nodejs.org) 18 or newer (the server uses the built-in `fetch`).
2. Clone the repository and open the project folder:
   ```
   git clone https://github.com/sesigbenu/caemergencyroom.git
   cd caemergencyroom
   ```
3. Install dependencies:
   ```
   npm install
   ```
4. Create a free project at [supabase.com](https://supabase.com). In the **SQL Editor**, run:
   ```sql
   create table if not exists saved_hospitals (
     id bigint generated always as identity primary key,
     hospital_id text unique not null,
     hospital_name text not null,
     occ_pct integer,
     created_at timestamptz default now()
   );
   alter table saved_hospitals disable row level security;
   ```
5. Create a file named `.env` in the project root, using your own values from the Supabase **Project Settings** (the project URL and the publishable key):
   ```
   SUPABASE_URL=https://YOUR-PROJECT-ID.supabase.co
   SUPABASE_KEY=your-publishable-key
   ```
   Use no quotes, no spaces around `=`, and no `/rest/v1/` on the URL. Never commit this file (it is listed in `.gitignore`).

## 2. How to Run the Application

```
npm start
```

This starts the server with `nodemon` (it restarts when files change). Open **http://localhost:3000**. You should see `App is available on port: 3000` in the terminal.

- If the server restarts after you edit `.env`, stop it with Ctrl+C and run `npm start` again.
- On Windows PowerShell, if `npm` is blocked by the execution policy, run `Set-ExecutionPolicy -Scope CurrentUser -ExecutionPolicy RemoteSigned`, or use Command Prompt instead.

**Deploying to Vercel:** import the GitHub repo as a new Vercel project, add `SUPABASE_URL` and `SUPABASE_KEY` under **Settings > Environment Variables**, and deploy. Vercel does not read `.env`, so these variables are required or the server crashes on startup with `supabaseUrl is required`. After changing variables, redeploy.

## 3. How to Run Tests

There are no automated tests yet. To check the app manually:

1. Run `npm start` and open http://localhost:3000.
2. Confirm the map shows colored dots and the hospital list loads.
3. Click a hospital and confirm its details and the graph appear.
4. Click **Save this hospital**, refresh, and confirm it is still listed under saved hospitals. (Work in Progress, button does not work.)
5. Test each API route in a tool such as Insomnia (see the next section).

## 4. Server API

All routes are served by `index.js`.

| Method | Endpoint | What it does |
|---|---|---|
| GET | `/` | Serves the home page (`public/home.html`). |
| GET | `/api/hospitals` | **External data.** Fetches live ER readings (`/now`) and hospital locations (`/facilities`) from the Urgences Quebec API, matches them by hospital `id`, and returns `{ updatedAt, rows }`. Each row has occupancy (`occPct`), `waiting`, `docWaitMin`, `regionCode`, `lat`, `lng` and more. Returns 502 if the external API fails. |
| GET | `/api/history/:id` | **External data.** Returns the last 7 days of hourly history (`occ_pct`, `waiting`, `present`, `ts`) for one hospital. `:id` must be digits only (400 otherwise). Returns 502 if the external API fails. |
| GET | `/api/clinics` | **External data.** Returns walk-in clinics from the Urgences Quebec `/cliniques` endpoint, reduced to `{ name, rts, rtsName }`. Returns 502 if the external API fails. |
| GET | `/api/saved` | **Database read.** Returns all rows from the Supabase `saved_hospitals` table, newest first. |
| POST | `/api/saved` | **Database write.** Body: `{ "hospital_id": "...", "hospital_name": "...", "occ_pct": 50 }`. Saves a hospital (upsert on `hospital_id`, so saving twice does not create a duplicate). Returns 400 if `hospital_id` or `hospital_name` is missing. |

## 5. Known Bugs and Limitations

- Some small facilities report 0% occupancy (or no functional stretchers), so the "least crowded" list can be dominated by 0% results.
- The "Use My Location" button on the Home page is not implemented yet and does nothing, was removed for the meantime.
- The walk-in clinics box on the Home page is not connected yet. The `/api/clinics` route works but the front end does not call it.
- Doctor-wait fields (`docWaitMin`) are only present when the ministry's source page is fresh, so they can be missing (shown as "N/A").
- Saved Hospitals Button not working, so was removed for the meantime.
- There is no way to remove a saved hospital.
- The layout is built for desktop and is not optimized for phones.
- The app depends on the Urgences Quebec API being available. If it is down, the Home page cannot load hospital data.

## 6. Roadmap

- Implement "Use My Location" so the list shows the nearest ERs, least crowded first.
- Connect the walk-in clinics box to `/api/clinics`, showing clinics in the selected hospital's region.
- Hide locations with no stretchers from the "least crowded" list.
- Add a `DELETE /api/saved/:id` route and an "Unsave" button.
- Add user accounts so saved lists are personal.
- Cache the latest readings in Supabase so the app still works if the external API is down.
- Make the layout responsive for mobile.
- Add automated tests for the API routes.

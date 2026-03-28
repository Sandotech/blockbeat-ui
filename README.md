# BlockBeat UI

BlockBeat UI is a React + TypeScript frontend for tracking crypto market activity in real time. It combines REST-backed market views with a SignalR live feed, session-scoped price alerts, and light/dark theme support.

## Features

- Live dashboard with streaming market quotes
- Searchable market table with pagination
- Asset detail pages with live price updates
- Price alerts tied to a browser-specific session key
- Refreshed light theme plus dark mode toggle

## Tech stack

- React 19
- TypeScript
- Vite
- Tailwind CSS v4
- React Router
- Microsoft SignalR client

## Requirements

- Node.js 20+ recommended
- A running BlockBeat API backend

By default, the app talks to `http://localhost:5078`.

## Getting started

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

Lint the project:

```bash
npm run lint
```

## Environment

You can override the backend base URL with:

```bash
VITE_API_BASE_URL=http://localhost:5078
```

The UI uses this base URL for both REST requests and the SignalR hub connection. The live hub endpoint is resolved from the backend URL at `/crypto-hub`.

## Application areas

### Pulse

The home page shows the live dashboard. When the streaming connection is unavailable, it falls back to the latest REST snapshot until the hub reconnects.

### Market

The market view supports search and paging through ranked assets from the backend API.

### Asset detail

Each asset page loads a full REST snapshot, then subscribes to live updates for that specific instrument.

### Alerts

Alerts are created, listed, and removed through the alerts API. They are associated with a locally stored session identifier so each browser can manage its own notifications.

## Local persistence

The app stores a small amount of UI state in `localStorage`:

- `blockbeat-theme` for the theme preference
- `blockbeat_owner_key` for the local alert session identifier

## Available scripts

- `npm run dev` - start the Vite dev server
- `npm run build` - type-check and create a production build
- `npm run lint` - run ESLint
- `npm run preview` - preview the production build locally

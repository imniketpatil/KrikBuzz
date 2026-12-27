# Krikbuzz Live frontend

React and Vite foundation for the Krikbuzz Live match centre. It uses JavaScript, Tailwind CSS, React Router, Axios, TanStack Query, Zustand, Lucide React, and Recharts.

## Requirements

- Node.js 20.19+ (or 22.12+)
- npm

## Install and run

```sh
npm install
Copy-Item .env.example .env.local # PowerShell
npm run dev
```

On macOS/Linux, use `cp .env.example .env.local`. Vite prints the local URL when the dev server starts.

Set `VITE_API_BASE_URL` in `.env.local` to the backend API base URL. The default is `http://localhost:8080/api`.

### Firebase Cloud Messaging

To enable web push, create a Firebase Web App and add these values to `.env.local`:

```env
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=
VITE_FIREBASE_VAPID_KEY=
```

The Firebase web configuration and VAPID key are public client configuration. Never add Firebase Admin service-account credentials to this frontend. The notification settings section is on the authenticated home screen. Permission is requested only when the user clicks **Enable notifications**. The service worker is registered on that action; production hosting must serve it from the app origin over HTTPS (localhost is supported for development). Configure the Firebase project’s Web Push certificate and allowed domains in Firebase Console before testing delivery.

## Available commands

- `npm run dev` — start the development server
- `npm run build` — create a production build in `dist/`
- `npm run preview` — serve the production build locally
- `npm run lint` — run Oxlint

## Project structure

```text
src/
  assets/       Static assets
  components/   Reusable UI components
  hooks/        Shared React hooks
  layouts/      Shared page layouts
  pages/        Route-level screens
  routes/       React Router configuration
  services/     API client and shared query client
  store/        Zustand state stores
  utils/        Shared helpers
  App.jsx
  main.jsx
```

`main.jsx` provides the shared TanStack Query client and browser router. `services/apiClient.js` centralizes Axios configuration, and `store/useUiStore.js` is a small Zustand example used by the placeholder home page.

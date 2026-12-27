# DevFlow dashboard

[![CI](https://github.com/PranavTerkar/p_ui/actions/workflows/ci.yml/badge.svg)](https://github.com/PranavTerkar/p_ui/actions/workflows/ci.yml)

The website and dashboard for DevFlow, which delivers webhooks reliably: signed,
retried when an endpoint is down, and with a record of every attempt.

The API and the delivery worker, with the architecture, are in
[p_backend](https://github.com/PranavTerkar/p_backend).

![An event with its deliveries: one endpoint answered 500 at first and got it on the second attempt](docs/images/events.jpg)

## What you can do in it

- See every event, where it was delivered, and what each attempt returned
- Send an event to an endpoint again
- Add endpoints, choose their event types, and send them a test event
- Rotate an endpoint's signing secret. The old one keeps working for 24 hours
- Create and revoke API keys

![The endpoints page](docs/images/endpoints.jpg)

## Run it

Start the backend first, as described in
[its README](https://github.com/PranavTerkar/p_backend#run-it). Then:

```bash
npm install
npm run dev
```

Open http://localhost:5173. Vite passes `/api` and `/v1` on to the backend at
http://localhost:3000.

`npm run lint` and `npm run build` are the checks that run on every pull request.

## Built with

React 19, TypeScript, React Router 7, Tailwind CSS 3 and Vite 8.

- `src/App.tsx`: routes and the login session
- `src/components`: pages and their parts
- `src/lib/api.ts`: every call to the backend

## Deployment

Vercel deploys `main` to https://p-ui-wine.vercel.app. The backend isn't hosted
yet, so logging in only works when you run both on your own machine.

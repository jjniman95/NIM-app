# NIMA — Nearby Instant Meet App

Tagline: **Meet. Chat. Connect.**

A React + TypeScript + Tailwind CSS rewrite of the NIMA nearby-first temporary messaging application.

## Features

- **Splash & Onboarding**: Privacy-first and consent-first introduction flow.
- **Profile Creation & Management**: Front-camera photo capture / gallery upload, nickname, bio, age slider, gender, interests, Ghost Mode visibility toggle, and Connect Beyond NIMA contact handles.
- **Nearby Radar**: Real-time animated canvas radar displaying nearby Pulses with proximity indicators and Say Hi request sheets.
- **Hi Requests & Merging**: Incoming Hi dialogs (`Silent 5 min`, `Decline`, `Ghost Accept`, `Accept`), request history list, and animated Pulses Merging transition.
- **Temporary Merge Conversations**: Real-time 10-minute inactivity countdown timer, `Disconnect Merge` confirmation, `About Pulse` & `Social Involvement` consent-based sharing cards, and Pulse Plus preview sheets.

## Development

```bash
npm install
npm run dev
```

Runs on `http://0.0.0.0:3000`.

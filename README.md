# InteractUp — Take the Stage

A reimagined website for **InteractUp**, built for Round 1 of the InteractUp Nexus National Hackathon 2026.

**Live:** https://r0hit-yadav.github.io/Nexus-Hackathon-26/

InteractUp is a public speaking and leadership community, so this site is designed as a stage. Visitors don't just read about speaking: they speak. The hero is a 3D voice-reactive orb, and the page includes a working 30-second speaker booth that listens live and coaches you.

## Features

| Feature | What it does |
| --- | --- |
| Voice-reactive 3D orb | 18,000-particle WebGL sphere (custom GLSL noise shader). It follows the cursor and pulses with your microphone. |
| Persona switcher | "I'm a Student / College / Brand / Founder" rewrites the hero, CTAs and program filter for each audience. Shareable with `?for=college`. |
| 30-second speaker booth | Prompt decks (impromptu, persuade, story, interview), 3-2-1 countdown, radial live waveform, live transcript (Web Speech API, en-IN), filler-word highlighting, words-per-minute, stage score, playback, and a downloadable 1080×1080 score card. Audio never leaves the browser. |
| 13 ecosystems explorer | Filterable cards with tilt and spotlight, each opening a detail drawer with format, audience and the right join action. |
| Find Your Circle quiz | Three questions, weighted scoring, top three matches. |
| Growth ladder | Listener → Speaker → Competitor → Project Lead → Mentor. |
| Colleges | Campus chapter benefits, University Immersion Program details and a live cohort cost estimator (₹3,000 / student / day) that writes a WhatsApp proposal request. |
| Brands & partners | Partnership brief builder: pick services and cities, get a ready brief sent to InteractUp on WhatsApp. |
| Founders | Blueprint Syndicate, Start-Up Group, Mind Nutrients, pitch-deck submission. |
| Certificate check | Validates `IU-CERT-YYYY-NNNN` IDs and routes confirmation to the team. |
| Command palette | `Ctrl/⌘ K` or `/` to jump to any section, program or link. |

## Stack

- Vite 5, vanilla JavaScript (ES modules), hand-written CSS
- Three.js with a custom ShaderMaterial for the orb (lazy-loaded so the first paint ships ~14 KB of JS)
- Web Audio API (AnalyserNode), MediaRecorder, Web Speech API, Canvas 2D
- Hosted on GitHub Pages

Accessible by default: semantic landmarks, keyboard support, focus states, `aria-live` regions, `prefers-reduced-motion` support, and a responsive layout from 360 px up.

## Run locally

```bash
npm install
npm run dev      # http://localhost:5173/Nexus-Hackathon-26/
npm run build
npm run deploy   # builds and publishes dist/ to the gh-pages branch
```

## Content and sources

Every fact on the site (programs, numbers, immersion pricing, contact links) comes from the public [interactup.in](https://interactup.in/) site, audited on 24 Dec 2026. No event dates, partners or testimonials were invented.

## AI disclosure

This project was built with Claude (Anthropic) as an AI coding assistant, used for research on the existing site, code generation, and drafting documentation. Concept, design direction, review and final decisions are my own.

---

Concept redesign by Rohit Yadav. Not the official InteractUp website.

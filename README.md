# Sai Tejaswar Reddy Dalli — Portfolio

A modern, single-page portfolio for an AI/ML Engineer, featuring a built-in **chat assistant** that answers visitors' questions about Sai's experience, projects, and skills.

Built with **React 19 + Vite + Tailwind CSS v4 + Framer Motion** in a neo-brutalist style. The assistant runs **entirely in the browser** — no API key, no backend, no cost, and it can't go down.

---

## Quick start

```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # type-check + production build to /dist
npm run preview      # preview the production build
```

That's it — there's nothing to configure. The chat works out of the box because it's client-side.

---

## Deploy to Vercel (recommended)

The project is a fully static Vite site, so any static host works.

1. Push this folder to a GitHub repo.
2. Import it at <https://vercel.com/new> (framework auto-detects as **Vite**).
3. Deploy. Done — no environment variables needed.

Netlify, Cloudflare Pages, or GitHub Pages work the same way.

---

## Customize

Everything is data-driven — you rarely need to touch the components.

| What | Where |
| --- | --- |
| Your name, role, tagline, contact info, LinkedIn URL | `src/data/resume.ts` → `profile` |
| Headline stats | `src/data/resume.ts` → `stats` |
| Experience, projects, skills, education, certifications | `src/data/resume.ts` |
| What the chat assistant can answer | `src/data/assistant.ts` |
| Colors & fonts (theme tokens) | `src/index.css` → `@theme` |
| Resume PDF (the "Resume" button links here) | `public/Sai-Tejaswar-Reddy-Dalli-Resume.pdf` |

---

## How the chat works

- No network calls. When a visitor sends a message, `src/data/assistant.ts` scores it
  against a set of intents (RAG/LLMs, fraud detection, each company, projects, MLOps,
  education, contact, and so on) and returns the best-fit answer, written in Sai's voice
  and grounded in the resume data.
- The reply is revealed word-by-word in `ChatWidget.tsx` so it still feels like a live
  assistant, but it's instant and always available.
- To add or edit answers, edit the `INTENTS` array (and `FALLBACK`) in
  `src/data/assistant.ts`.

## Project structure

```
src/
  components/         # Nav, Hero, Marquee, About, Experience, Projects, Skills, Education, Contact, ChatWidget…
  data/
    resume.ts         # all editable content
    assistant.ts      # client-side chat assistant (intents + answers)
  index.css           # Tailwind v4 theme + base styles
vite.config.ts        # Vite + Tailwind
vercel.json           # deploy config (static)
```

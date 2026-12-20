# Planify AI

Planify AI is a smart study and productivity platform that combines AI tutoring, document-grounded answers, and personalized planning into one experience.

## What this product does
- Builds personalized study plans from goals and routines
- Helps users review notes, documents, and learning materials
- Supports AI tutoring and structured scheduling
- Provides a strong foundation for future Android and desktop packaging

## Current stack
- Next.js 14
- React 18
- Tailwind CSS
- Framer Motion
- AI-powered planner and tutor endpoints

## Run locally
```bash
npm install
npm run dev
```

Copy `.env.example` to `.env.local` and set `MONGODB_URI` and `GEMINI_API_KEY` to enable persistent data and the default AI provider.

## Deploy to Vercel
1. Import the repository into Vercel and set the **Root Directory** to the folder containing this `package.json`.
2. Add `MONGODB_URI`, `MONGODB_DB` (`planify`), and `GEMINI_API_KEY` in the Vercel project's Environment Variables.
3. If you use login/signup, also set `NEXT_PUBLIC_API_URL` to the URL of the separate auth API that implements `/users/login` and `/users/register`.
4. Deploy with the default Next.js framework settings and `npm run build`.

Planner, note, and uploaded-document data is stored in MongoDB so it persists across Vercel function instances. Do not use a local Ollama URL in Vercel; use Gemini or a publicly reachable hosted provider.

## Production readiness checklist
- [x] Production build path configured
- [x] Stronger app metadata and marketing copy
- [x] Legal placeholder pages for privacy and terms
- [ ] Add real analytics and error monitoring
- [ ] Add app-store packaging for Android and Windows

## Deployment options
- Vercel / Netlify for web launch
- Google Cloud Run for scalable production hosting
- Capacitor for Android Play Store packaging
- Tauri for Windows desktop distribution

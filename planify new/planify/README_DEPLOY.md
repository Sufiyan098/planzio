# Planify Deployment Guide

## Deploy to Vercel

1. Import the project repository into Vercel.
2. Set **Root Directory** to the folder containing `package.json` (the `planify` folder if the repository contains this project in a subfolder).
3. Keep the Next.js framework preset, install command (`npm install` / `npm ci`) and build command (`npm run build`).
4. Add these environment variables in **Project Settings → Environment Variables** (`.env` files are gitignored and are NOT deployed):
   - `GEMINI_API_KEY` — recommended for AI on Vercel. A local Ollama cannot be reached from Vercel functions. The key must be valid (Google AI Studio).
   - `OLLAMA_API_URL` — alternative to Gemini: a publicly reachable Ollama URL (for example an ngrok tunnel), never `localhost` on Vercel.
   - `OLLAMA_MODEL` — optional, defaults to `granite4.1:3b`.
   - `MONGODB_URI` — optional MongoDB Atlas connection string. Without it the app writes to `/tmp`, which works but resets on redeploy or cold start.
   - `MONGODB_DB` — optional, defaults to `planify`.
   - `JWT_SECRET` and `CORS_ORIGIN` — set `CORS_ORIGIN` to your Vercel domain.
5. Deploy, then check the build logs if anything fails.

Notes:
- The planner always works: if the LLM is unreachable it serves the built-in 2-year Python + AI roadmap.
- Chat needs a reachable model (Gemini key or public Ollama URL).
- File storage on Vercel is ephemeral unless MongoDB is configured.

## Google Cloud Platform (GCP)

The following sections cover the existing GCP deployment.

## 1. Containerization
The project includes a production-ready `Dockerfile`. To build the image locally:
```bash
docker build -t panzio-ai .
```

## 2. Push to Artifact Registry
1. Create a repository in Artifact Registry:
   ```bash
   gcloud artifacts repositories create panzio-repo --repository-format=docker --location=us-central1
   ```
2. Tag and push your image:
   ```bash
   docker tag panzio-ai us-central1-docker.pkg.dev/[PROJECT_ID]/panzio-repo/panzio-ai:v1
   docker push us-central1-docker.pkg.dev/[PROJECT_ID]/panzio-repo/panzio-ai:v1
   ```

## 3. Deploy to Cloud Run (Recommended for simplicity)
```bash
gcloud run deploy panzio-ai \
  --image us-central1-docker.pkg.dev/[PROJECT_ID]/panzio-repo/panzio-ai:v1 \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars="MONGODB_URI=[YOUR_URI],GEMINI_API_KEY=[YOUR_KEY]"
```

## 4. Deploy to GKE (For full scalability)
Use the provided `Dockerfile` and create a Kubernetes deployment using the `us-central1-docker.pkg.dev` image path.

## 5. Environment Variables Needed
- `MONGODB_URI`: Your MongoDB Atlas or local connection string.
- `GEMINI_API_KEY`: Get this from Google AI Studio.
- `JWT_SECRET`: A random string for auth.
- `OLLAMA_API_URL`: (Optional) If you run a separate pod for Ollama.

---
**Good luck with the competition!**

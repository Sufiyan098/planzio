# Google Cloud Deployment Guide - Planify

This guide will help you deploy the Planify Next.js application to Google Cloud Platform.

## Prerequisites

1. **Google Cloud Account** - [Create one here](https://console.cloud.google.com)
2. **Google Cloud CLI** - [Install gcloud CLI](https://cloud.google.com/sdk/docs/install)
3. **Docker** - [Install Docker](https://www.docker.com/products/docker-desktop)
4. **Project Repository** - Your code should be in a git repository

## Deployment Options

### Option 1: Google Cloud Run (Recommended - Easiest)

**Advantages:**
- Fully managed, serverless container platform
- Pay only for what you use
- Auto-scaling built-in
- Simple deployment process

#### Steps:

1. **Login to Google Cloud**
   ```bash
   gcloud auth login
   ```

2. **Set your project**
   ```bash
   gcloud config set project YOUR_PROJECT_ID
   ```

3. **Configure Docker authentication**
   ```bash
   gcloud auth configure-docker
   ```

4. **Build the Docker image**
   ```bash
   docker build -t planify:latest .
   ```

5. **Tag the image for Google Cloud**
   ```bash
   docker tag planify:latest gcr.io/YOUR_PROJECT_ID/planify:latest
   ```

6. **Push to Google Container Registry**
   ```bash
   docker push gcr.io/YOUR_PROJECT_ID/planify:latest
   ```

7. **Deploy to Cloud Run**
   ```bash
   gcloud run deploy planify \
     --image gcr.io/YOUR_PROJECT_ID/planify:latest \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated \
     --port 3000 \
     --set-env-vars NODE_ENV=production
   ```

### Option 2: Google App Engine

**Advantages:**
- Full control over environment
- Good for always-on services
- Automatic SSL certificates

#### Steps:

1. **Login to Google Cloud**
   ```bash
   gcloud auth login
   ```

2. **Set your project**
   ```bash
   gcloud config set project YOUR_PROJECT_ID
   ```

3. **Deploy directly from source**
   ```bash
   gcloud app deploy
   ```

4. **View your application**
   ```bash
   gcloud app browse
   ```

### Option 3: Compute Engine (Manual setup)

**Advantages:**
- Complete control over infrastructure
- Can use custom VM configurations

[Refer to Google Cloud documentation for detailed steps]

## Environment Variables

Create a `.env.production` file with necessary environment variables:

```bash
NODE_ENV=production
NEXT_TELEMETRY_DISABLED=1
# Add any other required env vars here
```

To set environment variables in Cloud Run:

```bash
gcloud run deploy planify \
  --set-env-vars KEY1=VALUE1,KEY2=VALUE2 \
  ...other flags...
```

## Monitoring and Logs

### View Cloud Run Logs
```bash
gcloud run logs read planify --limit 50
```

### View Cloud Run Service Status
```bash
gcloud run services describe planify
```

## Troubleshooting

### Port Issues
- The Dockerfile exposes port 3000
- Cloud Run automatically maps this to port 80 for HTTP
- Next.js will serve on the container port 3000

### Build Failures
- Check Docker is installed: `docker --version`
- Check gcloud CLI: `gcloud --version`
- Ensure you're in the correct project directory

### Deployment Failures
- Verify all environment variables are set
- Check Google Cloud quotas and limits
- Review logs: `gcloud run logs read planify`

## Custom Domain Setup

1. **Add custom domain to Cloud Run**
   ```bash
   gcloud run domain-mappings create \
     --service=planify \
     --domain=yourdomain.com
   ```

2. **Update DNS records** - Point your domain to the Cloud Run service
   - Refer to Google Cloud documentation for your DNS provider

## Cost Estimation

For Cloud Run:
- **Compute**: $0.00002400 per CPU-second
- **Memory**: $0.0000025 per GB-second
- **First 2M requests per month are free**

## Updating Your Deployment

1. **Push new code**
   ```bash
   git push origin main
   ```

2. **Rebuild Docker image**
   ```bash
   docker build -t planify:latest .
   docker tag planify:latest gcr.io/YOUR_PROJECT_ID/planify:latest
   docker push gcr.io/YOUR_PROJECT_ID/planify:latest
   ```

3. **Redeploy to Cloud Run**
   ```bash
   gcloud run deploy planify \
     --image gcr.io/YOUR_PROJECT_ID/planify:latest \
     --platform managed \
     --region us-central1
   ```

## Quick Deploy Script

Create a `deploy.sh` file:

```bash
#!/bin/bash
set -e

PROJECT_ID="YOUR_PROJECT_ID"
IMAGE_NAME="planify"
REGION="us-central1"

echo "Building Docker image..."
docker build -t $IMAGE_NAME:latest .

echo "Tagging image..."
docker tag $IMAGE_NAME:latest gcr.io/$PROJECT_ID/$IMAGE_NAME:latest

echo "Pushing to Google Container Registry..."
docker push gcr.io/$PROJECT_ID/$IMAGE_NAME:latest

echo "Deploying to Cloud Run..."
gcloud run deploy $IMAGE_NAME \
  --image gcr.io/$PROJECT_ID/$IMAGE_NAME:latest \
  --platform managed \
  --region $REGION \
  --allow-unauthenticated \
  --port 3000

echo "Deployment complete!"
gcloud run services describe $IMAGE_NAME --region $REGION
```

Run with: `bash deploy.sh`

## Support Resources

- [Google Cloud Run Documentation](https://cloud.google.com/run/docs)
- [Next.js Deployment Guide](https://nextjs.org/docs/deployment)
- [Docker Documentation](https://docs.docker.com/)

---

**Note**: Replace `YOUR_PROJECT_ID` with your actual Google Cloud Project ID

# Hydra Deployment Guide for IBM Cloud

Complete guide for deploying the Hydra Command Center on IBM Cloud infrastructure.

## Prerequisites

- IBM Cloud account with active subscription
- IBM Cloud CLI installed
- Docker installed (for containerization)
- Node.js 18+ installed
- Git repository access

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    IBM CLOUD INFRASTRUCTURE                  │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         IBM Cloud Code Engine                         │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │  Hydra Command Center (Next.js)                │  │  │
│  │  │  - Auto-scaling (1-10 instances)               │  │  │
│  │  │  - HTTPS enabled                                │  │  │
│  │  │  - Custom domain support                        │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                    │
│                          ▼                                    │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         IBM Cloud Log Analysis                        │  │
│  │  - Real-time log streaming                           │  │
│  │  - JSON log parsing                                  │  │
│  │  - Alert configuration                               │  │
│  │  - 30-day retention                                  │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                    │
│                          ▼                                    │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         IBM Cloud Object Storage                      │  │
│  │  - Modernization reports                             │  │
│  │  - Parity logs archive                               │  │
│  │  - Backup storage                                    │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Step 1: IBM Cloud CLI Setup

### Install IBM Cloud CLI

```bash
# macOS
curl -fsSL https://clis.cloud.ibm.com/install/osx | sh

# Linux
curl -fsSL https://clis.cloud.ibm.com/install/linux | sh

# Windows (PowerShell)
iex(New-Object Net.WebClient).DownloadString('https://clis.cloud.ibm.com/install/powershell')
```

### Login and Configure

```bash
# Login to IBM Cloud
ibmcloud login

# Target your resource group
ibmcloud target -g hydra-resources

# Install Code Engine plugin
ibmcloud plugin install code-engine

# Install Container Registry plugin
ibmcloud plugin install container-registry
```

## Step 2: Container Registry Setup

### Create Registry Namespace

```bash
# Create namespace
ibmcloud cr namespace-add hydra

# Login to registry
ibmcloud cr login

# Verify namespace
ibmcloud cr namespace-list
```

### Build and Push Docker Image

Create `Dockerfile` in `hydra/frontend/`:

```dockerfile
# Dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
RUN apk add --no-cache libc6-compat
WORKDIR /app

COPY package.json package-lock.json* ./
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NEXT_TELEMETRY_DISABLED 1

RUN npm run build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV production
ENV NEXT_TELEMETRY_DISABLED 1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

USER nextjs

EXPOSE 3000

ENV PORT 3000
ENV HOSTNAME "0.0.0.0"

CMD ["node", "server.js"]
```

Update `next.config.js`:

```javascript
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  experimental: {
    serverActions: true,
  },
}

module.exports = nextConfig
```

Build and push:

```bash
cd hydra/frontend

# Build Docker image
docker build -t us.icr.io/hydra/command-center:latest .

# Push to IBM Container Registry
docker push us.icr.io/hydra/command-center:latest

# Verify image
ibmcloud cr image-list
```

## Step 3: Code Engine Deployment

### Create Code Engine Project

```bash
# Create project
ibmcloud ce project create --name hydra-project

# Select project
ibmcloud ce project select --name hydra-project
```

### Deploy Application

```bash
# Deploy from container registry
ibmcloud ce application create \
  --name hydra-command-center \
  --image us.icr.io/hydra/command-center:latest \
  --registry-secret icr-secret \
  --port 3000 \
  --min-scale 1 \
  --max-scale 10 \
  --cpu 1 \
  --memory 2G \
  --env LOG_ANALYSIS_ENDPOINT=https://logs.us-south.logging.cloud.ibm.com \
  --env OBJECT_STORAGE_BUCKET=hydra-reports

# Get application URL
ibmcloud ce application get --name hydra-command-center
```

### Configure Auto-scaling

```bash
# Update scaling configuration
ibmcloud ce application update \
  --name hydra-command-center \
  --min-scale 1 \
  --max-scale 10 \
  --scale-down-delay 300 \
  --concurrency 100 \
  --concurrency-target 80
```

## Step 4: Log Analysis Setup

### Create Log Analysis Instance

```bash
# Create instance
ibmcloud resource service-instance-create \
  hydra-logs \
  logdna \
  7-day \
  us-south

# Get service key
ibmcloud resource service-key-create \
  hydra-logs-key \
  Manager \
  --instance-name hydra-logs

# Get ingestion key
ibmcloud resource service-key hydra-logs-key
```

### Configure Log Streaming

Add to your application:

```javascript
// lib/ibm-log-analysis.js
const LogDNA = require('@logdna/logger');

const logger = LogDNA.createLogger(process.env.LOGDNA_INGESTION_KEY, {
  app: 'hydra-command-center',
  env: process.env.NODE_ENV,
  hostname: process.env.HOSTNAME,
  index_meta: true
});

export function logParityCheck(report) {
  logger.log(report, {
    level: report.parity_status === 'MATCH' ? 'info' : 'warn',
    meta: {
      function: report.function,
      parity: report.parity_status,
      performance_delta: report.performance_delta
    }
  });
}

export function logError(error, context) {
  logger.error(error.message, {
    meta: {
      stack: error.stack,
      context
    }
  });
}
```

Update Code Engine app with ingestion key:

```bash
ibmcloud ce application update \
  --name hydra-command-center \
  --env LOGDNA_INGESTION_KEY=<your-ingestion-key>
```

## Step 5: Object Storage Setup

### Create Object Storage Instance

```bash
# Create instance
ibmcloud resource service-instance-create \
  hydra-storage \
  cloud-object-storage \
  standard \
  global

# Create service credentials
ibmcloud resource service-key-create \
  hydra-storage-key \
  Writer \
  --instance-name hydra-storage \
  --parameters '{"HMAC":true}'

# Get credentials
ibmcloud resource service-key hydra-storage-key
```

### Create Bucket

```bash
# Install COS plugin
ibmcloud plugin install cloud-object-storage

# Create bucket
ibmcloud cos bucket-create \
  --bucket hydra-reports \
  --ibm-service-instance-id <instance-id> \
  --region us-south
```

### Configure Storage Access

```javascript
// lib/ibm-object-storage.js
const AWS = require('ibm-cos-sdk');

const cos = new AWS.S3({
  endpoint: process.env.COS_ENDPOINT,
  apiKeyId: process.env.COS_API_KEY,
  serviceInstanceId: process.env.COS_INSTANCE_ID
});

export async function uploadReport(reportName, reportData) {
  const params = {
    Bucket: 'hydra-reports',
    Key: `reports/${reportName}`,
    Body: JSON.stringify(reportData, null, 2),
    ContentType: 'application/json'
  };

  try {
    await cos.putObject(params).promise();
    return {
      success: true,
      url: `https://hydra-reports.s3.us-south.cloud-object-storage.appdomain.cloud/reports/${reportName}`
    };
  } catch (error) {
    console.error('Upload failed:', error);
    return { success: false, error: error.message };
  }
}

export async function listReports() {
  const params = {
    Bucket: 'hydra-reports',
    Prefix: 'reports/'
  };

  try {
    const data = await cos.listObjectsV2(params).promise();
    return data.Contents.map(item => ({
      name: item.Key.replace('reports/', ''),
      size: item.Size,
      lastModified: item.LastModified
    }));
  } catch (error) {
    console.error('List failed:', error);
    return [];
  }
}
```

## Step 6: Custom Domain Configuration

### Add Custom Domain

```bash
# Create domain mapping
ibmcloud ce application update \
  --name hydra-command-center \
  --domain hydra.yourdomain.com

# Get CNAME target
ibmcloud ce application get --name hydra-command-center --output json | jq -r '.status.url'
```

### Configure DNS

Add CNAME record in your DNS provider:

```
Type: CNAME
Name: hydra
Value: <code-engine-url>
TTL: 3600
```

### Enable HTTPS

```bash
# Code Engine automatically provisions SSL certificates
# Verify HTTPS is enabled
curl -I https://hydra.yourdomain.com
```

## Step 7: Monitoring Setup

### Create Monitoring Instance

```bash
# Create monitoring instance
ibmcloud resource service-instance-create \
  hydra-monitoring \
  sysdig-monitor \
  graduated-tier \
  us-south

# Get access key
ibmcloud resource service-key-create \
  hydra-monitoring-key \
  Manager \
  --instance-name hydra-monitoring
```

### Configure Alerts

Create alert policy in IBM Cloud Monitoring:

```yaml
# alert-policy.yaml
name: "Hydra Parity Drift Alert"
description: "Alert when parity drift is detected"
severity: high
condition:
  metric: custom.parity_drift_count
  operator: ">"
  threshold: 0
  duration: 60
notification:
  channels:
    - email
    - slack
```

## Step 8: CI/CD Pipeline

### GitHub Actions Workflow

Create `.github/workflows/deploy.yml`:

```yaml
name: Deploy to IBM Cloud

on:
  push:
    branches: [ main ]

jobs:
  deploy:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Install IBM Cloud CLI
      run: |
        curl -fsSL https://clis.cloud.ibm.com/install/linux | sh
        ibmcloud plugin install code-engine
        ibmcloud plugin install container-registry
    
    - name: Login to IBM Cloud
      run: |
        ibmcloud login --apikey ${{ secrets.IBM_CLOUD_API_KEY }} -r us-south
        ibmcloud cr login
    
    - name: Build and Push Docker Image
      run: |
        cd frontend
        docker build -t us.icr.io/hydra/command-center:${{ github.sha }} .
        docker push us.icr.io/hydra/command-center:${{ github.sha }}
    
    - name: Deploy to Code Engine
      run: |
        ibmcloud ce project select --name hydra-project
        ibmcloud ce application update \
          --name hydra-command-center \
          --image us.icr.io/hydra/command-center:${{ github.sha }}
    
    - name: Run Health Check
      run: |
        URL=$(ibmcloud ce application get --name hydra-command-center --output json | jq -r '.status.url')
        curl -f $URL/api/health || exit 1
```

## Step 9: Security Configuration

### Enable IAM Authentication

```bash
# Create service ID
ibmcloud iam service-id-create hydra-service \
  --description "Service ID for Hydra application"

# Create API key
ibmcloud iam service-api-key-create hydra-api-key \
  hydra-service \
  --description "API key for Hydra"

# Assign access policies
ibmcloud iam service-policy-create hydra-service \
  --roles Writer \
  --service-name cloud-object-storage \
  --service-instance <instance-id>
```

### Configure Secrets

```bash
# Create secrets in Code Engine
ibmcloud ce secret create \
  --name hydra-secrets \
  --from-literal LOGDNA_KEY=<key> \
  --from-literal COS_API_KEY=<key> \
  --from-literal COS_INSTANCE_ID=<id>

# Update application to use secrets
ibmcloud ce application update \
  --name hydra-command-center \
  --env-from-secret hydra-secrets
```

## Step 10: Verification

### Health Check Endpoint

Create `app/api/health/route.ts`:

```typescript
export async function GET() {
  return Response.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    version: process.env.APP_VERSION || '1.0.0',
    services: {
      database: 'connected',
      logging: 'active',
      storage: 'available'
    }
  });
}
```

### Test Deployment

```bash
# Get application URL
URL=$(ibmcloud ce application get --name hydra-command-center --output json | jq -r '.status.url')

# Test health endpoint
curl $URL/api/health

# Test main page
curl -I $URL

# Check logs
ibmcloud ce application logs --name hydra-command-center
```

## Maintenance

### Update Application

```bash
# Build new version
docker build -t us.icr.io/hydra/command-center:v2.0.0 .
docker push us.icr.io/hydra/command-center:v2.0.0

# Update with zero downtime
ibmcloud ce application update \
  --name hydra-command-center \
  --image us.icr.io/hydra/command-center:v2.0.0
```

### Monitor Performance

```bash
# View application metrics
ibmcloud ce application get --name hydra-command-center

# View logs
ibmcloud ce application logs --name hydra-command-center --follow

# View events
ibmcloud ce application events --name hydra-command-center
```

### Backup and Recovery

```bash
# Backup configuration
ibmcloud ce application get --name hydra-command-center --output json > backup.json

# Restore from backup
ibmcloud ce application create --from-file backup.json
```

## Cost Optimization

### Estimated Monthly Costs

| Service | Configuration | Estimated Cost |
|---------|--------------|----------------|
| Code Engine | 1-10 instances, 2GB RAM | $50-200/month |
| Log Analysis | 7-day retention | $30/month |
| Object Storage | 100GB storage | $2.30/month |
| Monitoring | Standard tier | $35/month |
| **Total** | | **$117-267/month** |

### Cost Reduction Tips

1. Use appropriate scaling limits
2. Enable auto-scaling down during off-hours
3. Set log retention to minimum required
4. Use lifecycle policies for object storage
5. Monitor and optimize resource usage

## Troubleshooting

### Common Issues

**Issue**: Application won't start
```bash
# Check logs
ibmcloud ce application logs --name hydra-command-center --tail 100

# Check events
ibmcloud ce application events --name hydra-command-center
```

**Issue**: High memory usage
```bash
# Increase memory allocation
ibmcloud ce application update \
  --name hydra-command-center \
  --memory 4G
```

**Issue**: Slow response times
```bash
# Increase CPU allocation
ibmcloud ce application update \
  --name hydra-command-center \
  --cpu 2
```

## Support

- IBM Cloud Documentation: https://cloud.ibm.com/docs
- Code Engine Docs: https://cloud.ibm.com/docs/codeengine
- Support Tickets: https://cloud.ibm.com/unifiedsupport

---

**Deployment Guide Version**: 1.0  
**Last Updated**: 2026-05-02  
**IBM Bob Dev Day Hackathon 2026**
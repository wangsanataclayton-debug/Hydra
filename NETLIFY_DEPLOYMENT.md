# Hydra Command Center - Netlify Deployment Guide

Complete guide for deploying the Hydra Command Center on Netlify with full functionality.

## Overview

The Hydra Command Center is a Next.js application that provides:
- **Real-time Parity Monitoring Dashboard**
- **Interactive Modernization Machine** (Test your code live!)
- **Shadow Router API** (Runs in serverless functions)
- **Complete Modernization Analytics**

## Quick Deploy to Netlify

### Option 1: Deploy from GitHub (Recommended)

1. **Push to GitHub**
   ```bash
   cd hydra
   git init
   git add .
   git commit -m "Initial commit - Hydra Command Center"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/hydra.git
   git push -u origin main
   ```

2. **Connect to Netlify**
   - Go to [https://app.netlify.com](https://app.netlify.com)
   - Click "Add new site" → "Import an existing project"
   - Choose "GitHub" and select your repository
   - Configure build settings:
     - **Base directory**: `frontend`
     - **Build command**: `npm run build`
     - **Publish directory**: `.next`
   - Click "Deploy site"

3. **Wait for Deployment**
   - Netlify will automatically install dependencies and build
   - Your site will be live at `https://YOUR_SITE.netlify.app`

### Option 2: Deploy with Netlify CLI

1. **Install Netlify CLI**
   ```bash
   npm install -g netlify-cli
   ```

2. **Login to Netlify**
   ```bash
   netlify login
   ```

3. **Deploy**
   ```bash
   cd hydra/frontend
   netlify deploy --prod
   ```

4. **Follow Prompts**
   - Create & configure new site: Yes
   - Team: Select your team
   - Site name: hydra-command-center (or your choice)
   - Publish directory: .next

## Configuration

### Environment Variables

No environment variables are required for basic functionality. The Shadow Router runs entirely in the browser and serverless functions.

### Custom Domain (Optional)

1. Go to your Netlify site dashboard
2. Click "Domain settings"
3. Click "Add custom domain"
4. Follow DNS configuration instructions

## Features Available After Deployment

### 1. Dashboard (Home Page)
**URL**: `https://your-site.netlify.app/`

Features:
- Real-time parity monitoring
- Live metrics dashboard
- System health status
- Performance analytics
- Bobcoin budget tracking

### 2. Modernization Machine (Interactive Tool)
**URL**: `https://your-site.netlify.app/modernize`

Features:
- **Code Editors**: Enter legacy and modern code
- **Test Inputs**: Define JSON test cases
- **Live Execution**: Run parity verification in real-time
- **Detailed Results**: See hash comparisons and performance metrics
- **100% Browser-Based**: No backend required!

### 3. API Endpoint
**URL**: `https://your-site.netlify.app/api/modernize`

The Shadow Router API runs as a Netlify serverless function.

**Example Usage**:
```javascript
const response = await fetch('https://your-site.netlify.app/api/modernize', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    legacyCode: `
      function processInput(input) {
        let sum = 0;
        for (let i = 0; i < input.length; i++) {
          sum += input[i];
        }
        return sum;
      }
    `,
    modernCode: `
      function processInput(input) {
        return input.reduce((sum, val) => sum + val, 0);
      }
    `,
    testInputs: [
      [1, 2, 3],
      [10, 20, 30],
      [100]
    ]
  })
});

const result = await response.json();
console.log(result);
```

## How to Use the Modernization Machine

### Step 1: Access the Tool
Navigate to `https://your-site.netlify.app/modernize`

### Step 2: Enter Your Code

**Legacy Code** (left editor):
```javascript
// Your old, monolithic code
function processInput(input) {
  let result = 0;
  for (let i = 0; i < input.length; i++) {
    result += input[i];
  }
  return result;
}
```

**Modern Code** (right editor):
```javascript
// Your refactored, modern code
function processInput(input) {
  return input.reduce((sum, val) => sum + val, 0);
}
```

### Step 3: Add Test Inputs
```
[1, 2, 3, 4, 5]
[10, 20, 30]
[100]
```

### Step 4: Run the Test
Click "Run Modernization Test" and watch the Shadow Router:
1. Execute both implementations in parallel
2. Compare outputs using SHA-256 hashing
3. Measure performance differences
4. Display detailed results

### Step 5: Review Results
- **100% Parity**: Your code is ready for deployment!
- **Drift Detected**: Review the differences and adjust

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    NETLIFY DEPLOYMENT                        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         Next.js Frontend (Static + SSR)               │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │  Dashboard (/)                                  │  │  │
│  │  │  - Real-time monitoring                         │  │  │
│  │  │  - Metrics visualization                        │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │  Modernization Machine (/modernize)            │  │  │
│  │  │  - Interactive code editors                     │  │  │
│  │  │  - Live parity verification                     │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
│                          │                                    │
│                          ▼                                    │
│  ┌──────────────────────────────────────────────────────┐  │
│  │         Netlify Serverless Functions                  │  │
│  │  ┌────────────────────────────────────────────────┐  │  │
│  │  │  /api/modernize                                 │  │  │
│  │  │  - Shadow Router execution                      │  │  │
│  │  │  - Parity verification                          │  │  │
│  │  │  - Performance metrics                          │  │  │
│  │  └────────────────────────────────────────────────┘  │  │
│  └──────────────────────────────────────────────────────┘  │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

## Performance

### Build Time
- Initial build: ~2-3 minutes
- Subsequent builds: ~1-2 minutes (with caching)

### Runtime Performance
- Dashboard load: <1 second
- API response: <500ms
- Code execution: <100ms per test

### Limits
- **Netlify Free Tier**:
  - 100GB bandwidth/month
  - 300 build minutes/month
  - Unlimited sites
  - Serverless functions: 125k requests/month

## Troubleshooting

### Build Fails

**Error**: "Module not found"
```bash
# Solution: Ensure all dependencies are in package.json
cd frontend
npm install
git add package-lock.json
git commit -m "Update dependencies"
git push
```

**Error**: "Build exceeded time limit"
```bash
# Solution: Optimize build
# Add to next.config.js:
module.exports = {
  output: 'standalone',
  swcMinify: true
}
```

### Function Timeout

**Error**: "Function execution timed out"
```javascript
// Solution: Reduce test iterations or optimize code
// The default timeout is 10 seconds
```

### CORS Issues

If calling the API from another domain:
```javascript
// Add to app/api/modernize/route.ts
export async function OPTIONS() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type'
    }
  });
}
```

## Monitoring

### Netlify Analytics
- Enable in site settings
- Track page views, unique visitors
- Monitor function invocations

### Custom Logging
```javascript
// In your API route
console.log('Parity check:', result);
// View logs in Netlify Functions tab
```

## Updating the Site

### Method 1: Git Push
```bash
# Make changes
git add .
git commit -m "Update feature"
git push

# Netlify auto-deploys
```

### Method 2: Manual Deploy
```bash
cd frontend
npm run build
netlify deploy --prod
```

## Security

### Best Practices
1. **Code Execution**: Runs in isolated context
2. **Input Validation**: All inputs are validated
3. **Rate Limiting**: Netlify provides DDoS protection
4. **HTTPS**: Automatic SSL certificates

### Recommendations
- Don't execute untrusted code
- Validate all user inputs
- Monitor function usage
- Set up alerts for anomalies

## Cost Estimate

### Free Tier (Sufficient for Demo)
- **Cost**: $0/month
- **Bandwidth**: 100GB
- **Build minutes**: 300
- **Functions**: 125k requests

### Pro Tier (Production)
- **Cost**: $19/month
- **Bandwidth**: 400GB
- **Build minutes**: 1000
- **Functions**: 2M requests
- **Custom domains**: Unlimited

## Support

### Resources
- Netlify Docs: https://docs.netlify.com
- Next.js Docs: https://nextjs.org/docs
- Hydra GitHub: https://github.com/YOUR_USERNAME/hydra

### Common Issues
1. **Build fails**: Check build logs in Netlify dashboard
2. **Function errors**: View function logs
3. **Performance issues**: Enable caching and optimization

## Example Deployment

### Live Demo
Once deployed, your site will have:

**Homepage** (`/`):
- Beautiful dashboard with live metrics
- Real-time parity monitoring
- System health indicators
- Performance analytics

**Modernization Tool** (`/modernize`):
- Interactive code editors
- Test input configuration
- Live parity verification
- Detailed results with hash comparison
- Performance metrics

**API** (`/api/modernize`):
- RESTful endpoint
- JSON request/response
- Serverless execution
- Automatic scaling

## Next Steps

1. **Deploy**: Follow the quick deploy steps above
2. **Test**: Visit `/modernize` and try the tool
3. **Share**: Share your deployment URL
4. **Monitor**: Check Netlify analytics
5. **Iterate**: Make improvements and redeploy

---

**Deployment Status**: Ready for Production ✓  
**Estimated Deploy Time**: 3-5 minutes  
**Cost**: Free (Netlify Free Tier)

*Made with Bob | IBM Bob Dev Day Hackathon 2026*
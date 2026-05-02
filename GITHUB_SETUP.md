# GitHub Setup Guide for Hydra Project

Follow these steps to push your Hydra project to GitHub and deploy on Netlify.

## Step 1: Create GitHub Repository

1. Go to [https://github.com/new](https://github.com/new)
2. Repository name: `hydra-command-center` (or your choice)
3. Description: `Hydra: Deterministic Modernization Framework - Zero-downtime legacy code transformation`
4. Choose: **Public** (required for Netlify free tier)
5. **DO NOT** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

## Step 2: Initialize Git (Run in Terminal)

Open your terminal in the `hydra` directory and run these commands:

```bash
# Navigate to hydra directory
cd hydra

# Initialize git repository
git init

# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Hydra Command Center with interactive modernization machine"

# Rename branch to main
git branch -M main

# Add your GitHub repository as remote
# Replace YOUR_USERNAME with your actual GitHub username
git remote add origin https://github.com/YOUR_USERNAME/hydra-command-center.git

# Push to GitHub
git push -u origin main
```

## Step 3: Verify Upload

Go to your GitHub repository URL:
`https://github.com/YOUR_USERNAME/hydra-command-center`

You should see all your files including:
- `frontend/` directory
- `backend/` directory
- `legacy-demo/` directory
- `docs/` directory
- `README.md`
- `NETLIFY_DEPLOYMENT.md`
- And all other files

## Step 4: Deploy to Netlify

### Option A: Netlify Dashboard (Easiest)

1. Go to [https://app.netlify.com](https://app.netlify.com)
2. Click "Add new site" → "Import an existing project"
3. Click "GitHub" and authorize Netlify
4. Select your `hydra-command-center` repository
5. Configure build settings:
   - **Base directory**: `frontend`
   - **Build command**: `npm run build`
   - **Publish directory**: `.next`
6. Click "Deploy site"
7. Wait 3-5 minutes for deployment
8. Your site will be live at `https://YOUR_SITE.netlify.app`

### Option B: Netlify CLI

```bash
# Install Netlify CLI globally
npm install -g netlify-cli

# Login to Netlify
netlify login

# Navigate to frontend directory
cd frontend

# Deploy
netlify deploy --prod

# Follow the prompts:
# - Create & configure new site: Yes
# - Team: Select your team
# - Site name: hydra-command-center
# - Publish directory: .next
```

## Step 5: Test Your Deployment

Once deployed, test these URLs:

1. **Dashboard**: `https://YOUR_SITE.netlify.app/`
   - Should show the Hydra Command Center dashboard
   - Click "Use Hydra Machine" button

2. **Modernization Tool**: `https://YOUR_SITE.netlify.app/modernize`
   - Should show dual code editors
   - Try the example code
   - Click "Run Modernization Test"
   - Should see results with 100% parity

3. **API Endpoint**: `https://YOUR_SITE.netlify.app/api/modernize`
   - Test with curl or Postman
   - Should return JSON response

## Step 6: Update Repository URL in Docs

After creating your repository, update the README.md with your actual GitHub URL:

```bash
# Edit README.md and replace:
# https://github.com/your-org/hydra.git
# with your actual URL:
# https://github.com/YOUR_USERNAME/hydra-command-center.git

git add README.md
git commit -m "Update repository URL"
git push
```

## Troubleshooting

### Issue: "Permission denied (publickey)"

**Solution**: Set up SSH key or use HTTPS with personal access token

```bash
# Use HTTPS instead
git remote set-url origin https://github.com/YOUR_USERNAME/hydra-command-center.git

# Or set up SSH key:
# Follow: https://docs.github.com/en/authentication/connecting-to-github-with-ssh
```

### Issue: "Repository not found"

**Solution**: Make sure you created the repository on GitHub first and the URL is correct

```bash
# Check remote URL
git remote -v

# Update if needed
git remote set-url origin https://github.com/YOUR_USERNAME/hydra-command-center.git
```

### Issue: Netlify build fails

**Solution**: Check build logs in Netlify dashboard

Common fixes:
1. Ensure `frontend/package.json` exists
2. Check Node version (should be 18+)
3. Verify build command is `npm run build`
4. Confirm publish directory is `.next`

### Issue: "Module not found" during build

**Solution**: Netlify will install dependencies automatically. If it fails:

```bash
# Locally test the build
cd frontend
npm install
npm run build

# If successful, commit package-lock.json
git add package-lock.json
git commit -m "Add package-lock.json"
git push
```

## Quick Reference Commands

### Update and Push Changes

```bash
# After making changes
git add .
git commit -m "Description of changes"
git push
```

### View Git Status

```bash
git status
```

### View Commit History

```bash
git log --oneline
```

### Create a New Branch

```bash
git checkout -b feature-name
git push -u origin feature-name
```

## What Gets Deployed

When you push to GitHub and Netlify deploys, users will get:

1. **Homepage** (`/`):
   - Real-time dashboard
   - Metrics visualization
   - "Use Hydra Machine" button
   - System health monitoring

2. **Modernization Tool** (`/modernize`):
   - Interactive code editors
   - Test input configuration
   - Live parity verification
   - Detailed results display

3. **API** (`/api/modernize`):
   - Shadow Router endpoint
   - Serverless function
   - JSON request/response

## Repository Structure

Your GitHub repository will contain:

```
hydra-command-center/
├── .gitignore                    # Git ignore rules
├── README.md                     # Project overview
├── SETUP.md                      # Installation guide
├── FIXES.md                      # Technical fixes
├── NETLIFY_DEPLOYMENT.md         # Netlify deployment guide
├── GITHUB_SETUP.md              # This file
├── backend/                      # Shadow Router implementations
│   ├── shadow_router.py
│   └── shadow_router_js.js
├── frontend/                     # Next.js application
│   ├── app/
│   │   ├── page.tsx             # Dashboard
│   │   ├── modernize/
│   │   │   └── page.tsx         # Modernization tool
│   │   ├── api/
│   │   │   └── modernize/
│   │   │       └── route.ts     # API endpoint
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── package.json
│   ├── tsconfig.json
│   ├── next.config.js
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── netlify.toml             # Netlify configuration
│   └── next-env.d.ts
├── legacy-demo/                  # Demo application
│   ├── legacy_app.js
│   ├── demo_modernization.js
│   ├── test_legacy.js
│   └── package.json
├── docs/                         # Documentation
│   ├── IBM_Bob_Report_Hydra.md
│   ├── IBM_CLOUD_DEPLOYMENT.md
│   ├── HYDRA_MASTER_DIRECTIVE.md
│   ├── IBM_BOB_MASTER_PROMPT.md
│   └── WATSONX_AI_ANALYSIS_PROMPT.md
├── test-all.js                   # Test suite
└── install.bat                   # Windows installer
```

## Next Steps After Deployment

1. **Share Your URL**: Share `https://YOUR_SITE.netlify.app` with others
2. **Test the Tool**: Try the modernization machine at `/modernize`
3. **Monitor Usage**: Check Netlify analytics
4. **Iterate**: Make improvements and push updates
5. **Document**: Add your deployment URL to README.md

## Support

- **GitHub Issues**: Create issues in your repository
- **Netlify Support**: https://answers.netlify.com
- **Next.js Docs**: https://nextjs.org/docs

---

**Ready to Deploy!**

Just follow the steps above and your Hydra Command Center will be live in minutes!

*Made with Bob | IBM Bob Dev Day Hackathon 2026*
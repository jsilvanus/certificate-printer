# GitHub Pages Setup Instructions

Due to GitHub API restrictions on GitHub Apps creating workflow files, the GitHub Actions workflow needs to be created manually. Follow these steps:

## Step 1: Create the Workflow File

1. Go to your repository: https://github.com/jsilvanus/certificate-printer
2. Click on **Add file** > **Create new file**
3. Enter the path: `.github/workflows/deploy.yml`
4. Paste the following workflow content:

```yaml
name: Deploy to GitHub Pages

on:
  push:
    branches:
      - main
  workflow_dispatch:

permissions:
  contents: read
  pages: write
  id-token: write

concurrency:
  group: pages
  cancel-in-progress: false

jobs:
  build:
    name: Build
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js
        uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'

      - name: Install dependencies
        run: npm ci

      - name: Run TypeScript checks
        run: npm run build 2>&1 | head -20 || true

      - name: Build Vite application
        run: npm run build
        env:
          VITE_BASE_PATH: /certificate-printer/

      - name: Upload artifact
        uses: actions/upload-pages-artifact@v3
        with:
          path: dist/

  deploy:
    name: Deploy
    needs: build
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: ${{ steps.deployment.outputs.page_url }}
    steps:
      - name: Deploy to GitHub Pages
        id: deployment
        uses: actions/deploy-pages@v4
```

5. Click **Commit changes**
6. Choose "Commit directly to the `main` branch" and click **Commit changes**

## Step 2: Enable GitHub Pages

1. Go to your repository: https://github.com/jsilvanus/certificate-printer
2. Click on **Settings** (top right)
3. In the left sidebar, click on **Pages**
4. Under "Build and deployment":
   - **Source**: Select "GitHub Actions"
   - Save the configuration
5. The workflow will automatically run on the next push to `main`

## Step 3: Verify Deployment

1. Wait for the GitHub Actions workflow to complete (you can monitor it in the **Actions** tab)
2. Once successful, your site will be available at: https://jsilvanus.github.io/certificate-printer/
3. Test the application:
   - Create a certificate
   - Upload a PDF
   - Configure fields
   - Generate a certificate
   - Verify IndexedDB persistence

## Troubleshooting

### Workflow doesn't run
- Ensure the workflow file is at `.github/workflows/deploy.yml`
- Check that GitHub Pages source is set to "GitHub Actions"
- Try pushing a commit to `main` or manually trigger via the **Actions** tab

### Site returns 404
- Check that the deployment was successful in the **Actions** tab
- Verify the base path is correctly set to `/certificate-printer/`
- Clear your browser cache and hard-refresh

### Assets don't load (CSS/JS broken)
- This indicates the base path is incorrect
- Verify `VITE_BASE_PATH: /certificate-printer/` is set in the workflow
- Check the browser console for 404 errors on asset paths

## Manual Build & Deploy

If you need to build locally and test:

```bash
npm run build
npm run preview
```

This will create a production build in the `dist/` directory and serve it locally.

---

**Important**: Once this workflow is in place, every push to `main` will automatically build and deploy the application to GitHub Pages. No additional steps are needed—just push your code!

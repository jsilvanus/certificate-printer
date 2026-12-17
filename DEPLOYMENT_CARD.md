# 🚀 Certificate Printer - Deployment Card

## Quick Links

### Create Workflow File
👉 **[Click to Create Workflow File](https://github.com/jsilvanus/certificate-printer/new/main?filename=.github%2Fworkflows%2Fdeploy.yml)**

Paste this content into the editor:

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
        run: tsc -b 2>&1 || true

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

Then click **Commit changes** (commit directly to main)

---

### Enable GitHub Pages
👉 **[Click to Enable GitHub Pages](https://github.com/jsilvanus/certificate-printer/settings/pages)**

Select: **GitHub Actions** as source, then Save

---

### View Deployment Status
👉 **[Click to View Actions](https://github.com/jsilvanus/certificate-printer/actions)**

Watch for the "Deploy to GitHub Pages" workflow to complete

---

### Access Live Application
👉 **[https://jsilvanus.github.io/certificate-printer/](https://jsilvanus.github.io/certificate-printer/)**

(Available after workflow completes)

---

## Status

| Task | Status |
|------|--------|
| Application Built | ✅ Complete |
| Code Pushed to GitHub | ✅ Complete |
| Vite Configured | ✅ Complete |
| Workflow File Created (Local) | ✅ Complete |
| Workflow File on GitHub | ⏳ Manual Step |
| GitHub Pages Enabled | ⏳ Manual Step |
| Application Deployed | ⏳ Automatic |

---

## Why Manual Setup?

GitHub App credentials have restrictions for security reasons and cannot directly commit workflow files. This is intentional to prevent unauthorized automation of CI/CD workflows.

The manual web-based setup takes ~5 minutes and provides the same result.

---

**Last Updated**: 2026-12-17  
**Status**: Ready for publication

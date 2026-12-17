# Getting Started with Certificate Printer

Welcome! This guide will help you get the Certificate Printer application up and running.

## Prerequisites

Before you begin, ensure you have:
- **Node.js** 18 or later ([download](https://nodejs.org/))
- **npm** (comes with Node.js)
- **Git** (optional, for version control)
- A modern web browser (Chrome 90+, Firefox 88+, Safari 14+, Edge 90+)

## Quick Start (3 minutes)

### 1. Install Dependencies

```bash
cd certificate-printer
npm install
```

This downloads and installs all required packages (React, Vite, PDF libraries, etc.).

### 2. Start Development Server

```bash
npm run dev
```

You'll see output like:
```
  VITE v8.4.4  ready in 123 ms

  ➜  Local:   http://localhost:5173/
  ➜  press h + enter to show help
```

### 3. Open in Browser

Open your browser and navigate to `http://localhost:5173/`

You should see the Certificate Printer application with:
- A "Certificates" tab in the header
- A list of certificates (empty at first)
- A "Create Certificate" button

## First Test: Create a Certificate

1. Click **+ Create Certificate**
2. Enter a name: "Test Certificate"
3. Add an optional description
4. **Upload a PDF file** (you can use any PDF)
5. Click **Create Certificate**
6. The certificate should appear in your list

**Congratulations!** You've successfully created your first certificate. The PDF is now stored locally in your browser's IndexedDB.

## Stop the Development Server

Press `Ctrl+C` in your terminal to stop the dev server.

## Build for Production

To create an optimized production build:

```bash
npm run build
```

Output files will be in the `dist/` directory. These are what gets deployed to GitHub Pages.

## Project Structure Overview

```
certificate-printer/
├── src/                    # Application source code
│   ├── components/        # Reusable UI components
│   ├── pages/             # Page-level components
│   ├── hooks/             # Custom React hooks
│   ├── db/                # Database layer (IndexedDB)
│   ├── App.tsx            # Main app component
│   └── main.tsx           # Entry point
├── public/                # Static files (images, etc.)
├── dist/                  # Build output (after npm run build)
├── package.json           # Project metadata and dependencies
├── vite.config.ts         # Vite configuration
├── tsconfig.json          # TypeScript configuration
├── README.md              # Main documentation
├── DEVELOPMENT.md         # Developer guide
├── PRIVACY.md             # Privacy & security info
└── GETTING_STARTED.md     # This file
```

## Common Tasks

### Lint Your Code

Check for code style issues:

```bash
npm run lint
```

### Type Check

Verify TypeScript types are correct:

```bash
npm run build
```

(The build command includes type checking)

### Preview Production Build

Build and preview locally before deployment:

```bash
npm run build
npm run preview
```

Then open the URL shown in your terminal.

## Understanding the Application

### Milestone 1 (Current)

✅ **What works**:
- Create new certificate templates
- Upload PDF files (single or multiple)
- List and view certificates
- Delete certificates
- Persistent storage in IndexedDB

🔄 **What's coming next** (Milestones 2-5):
- Visual PDF editor with field configuration
- PDF generation with text insertion
- Form filling and certificate download
- Font support and import/export
- GitHub Pages deployment

### How It Works

1. **Upload PDFs**: Your PDF files are stored locally in browser storage (IndexedDB)
2. **Create Certificate**: Metadata (name, PDF files) are saved to IndexedDB
3. **Reload Page**: Certificates automatically reload from IndexedDB
4. **No Server**: Everything stays on your computer—no uploads, no cloud

## Troubleshooting

### "Cannot find module" error

```bash
npm install
```

Make sure you've installed all dependencies.

### Port 5173 is in use

The dev server can't start because another process is using that port:

**Option 1**: Stop the other process and try again

**Option 2**: Use a different port:
```bash
npm run dev -- --port 3000
```

### Browser shows blank page

1. Open **Developer Tools** (F12)
2. Check the **Console** tab for errors
3. Try refreshing the page
4. Clear browser cache and reload

### PDFs not loading

1. Try a different PDF file (some PDFs may have compatibility issues)
2. Check the browser console for error messages
3. Verify the PDF file isn't corrupted

## Development Workflow

### During Development

```bash
npm run dev
```

- Code changes automatically reload in browser (hot module reloading)
- See errors in terminal and browser console
- Fix errors and they'll automatically reload

### Before Committing

```bash
npm run lint
npm run build
```

- Fix any lint warnings
- Verify build succeeds
- Run manual tests

### Committing Code

```bash
git add .
git commit -m "Brief description of changes"
```

[See DEVELOPMENT.md for detailed commit guidelines]

## Accessing Developer Tools

### Browser Console (JavaScript Errors)

Press **F12** or **Ctrl+Shift+I** (Windows/Linux) / **Cmd+Option+I** (Mac)

Go to **Console** tab to see:
- JavaScript errors
- Application logs
- Network requests

### Storage/Database Inspection

In Developer Tools:
1. Go to **Storage** or **Application** tab
2. Expand **IndexedDB**
3. Click **CertificateDB**
4. View stored certificates and PDFs

### Network Inspection

In Developer Tools:
1. Go to **Network** tab
2. Reload page
3. See all network requests
4. Verify no sensitive data is transmitted

## Next Steps

### Learn More

- Read [README.md](./README.md) for feature overview
- Read [DEVELOPMENT.md](./DEVELOPMENT.md) for architecture details
- Read [PRIVACY.md](./PRIVACY.md) for privacy & security info

### Try the Existing Features

1. Create a test certificate with a PDF
2. Navigate to it in the certificate list
3. Delete it
4. Reload the page and verify it's gone
5. Inspect IndexedDB to see how data is stored

### Prepare for Next Milestone

The next phase (Milestone 2) will add:
- Visual certificate editor
- Ability to define field positions
- Page rotation controls
- Field configuration UI

## Getting Help

### Questions About the Code

1. Check [DEVELOPMENT.md](./DEVELOPMENT.md) for architecture
2. Look at component JSDoc comments
3. Review similar components for patterns

### Reporting Bugs

1. Describe what you were doing
2. What did you expect to happen?
3. What actually happened?
4. Any error messages in console?
5. File a GitHub issue with this info

### Performance Issues

1. Check Network tab in DevTools (too many requests?)
2. Check Console tab (errors?)
3. Check Performance tab for slow operations
4. Try with a smaller PDF file first

## Development Environment

### Recommended Tools

- **Editor**: VS Code
  - Extension: ESLint
  - Extension: TypeScript Vue Plugin
  - Extension: Prettier

- **Terminal**: Any shell (PowerShell, Bash, Zsh)

- **Git**: Git command line or GitHub Desktop

### VS Code Settings

Create `.vscode/settings.json`:
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "typescript.tsdk": "node_modules/typescript/lib"
}
```

## Important Reminders

✅ **This is a 100% frontend application**
- No backend server
- No database server
- No cloud storage
- Everything runs in your browser

✅ **Your data stays on your computer**
- PDFs never leave your browser
- No external API calls
- IndexedDB is local storage
- Clear browser data to delete everything

✅ **Open source**
- Code is public on GitHub
- MIT License (or your chosen license)
- Community contributions welcome

---

**You're all set!** Start by running `npm run dev` and trying out the application.

If you have questions, check [DEVELOPMENT.md](./DEVELOPMENT.md) or the README.

Happy coding! 🎉

# Certificate Printer

A fully frontend-based React application for creating PDF certificate templates, configuring variable fields, and generating personalized certificates. All PDF processing and user data remain on your computer—no backend services, no cloud uploads, and complete privacy.

## Features (Milestone 1 ✅ Complete)

✅ **Certificate Management**
- Create new certificate templates
- Upload multiple PDF files in a single template
- Store certificate data and original PDFs in IndexedDB
- View, edit, and delete certificates
- Persistent storage between browser sessions

✅ **PDF Handling**
- Display PDF previews using PDF.js
- Support for multi-page PDFs
- Local storage of original PDF files
- Fast loading from IndexedDB

## Features (Milestone 2 ✅ Complete)

✅ **Certificate Editor**
- Visual PDF editor with page navigation
- Zoom and rotation controls
- Draw rectangular fields directly on PDF pages
- Field property editing panel:
  - Configure field labels and input types (text, date, number, multiline)
  - Set position and dimensions in PDF coordinates
  - Customize fonts (family, size, color)
  - Control text alignment (horizontal and vertical)
  - Toggle multiline support
- Multi-page support with per-page field listing
- Real-time field visualization with selection highlighting
- Save/persist field configurations to IndexedDB
- Delete individual fields or entire certificates

## Features (Milestone 3 ✅ Complete)

✅ **Certificate Generation**
- Automatic form generation from configured fields
- Form validation with required field checks
- Support for text, date, number, and multiline input types
- Form-based certificate generation workflow
- Configurable page rotation options:
  - No rotation
  - Rotate page 2 only
  - Rotate even pages (2, 4, 6...)
  - Rotate odd pages (1, 3, 5...)
- **PDF Quality Preservation**:
  - Uses pdf-lib for direct PDF manipulation (no rasterization)
  - Preserves vector graphics and embedded images
  - Maintains original page dimensions
  - Keeps original text selectable where possible
  - Only adds variable text overlays and applies requested rotations
- Finnish character support (Ä, Ö, Å, ä, ö, å)
- Text overflow handling with word wrapping
- PDF preview with page navigation
- Download/save PDF to computer
- Print functionality
- Generate another certificate from same template

## Planned Features (Upcoming Milestones)

**Milestone 4 — Reliability**
- Import/export certificate templates as ZIP archives
- Comprehensive error handling
- Storage quota management
- UI refinements

**Milestone 5 — Publishing** ✅ In Progress
- GitHub Pages deployment
- Automated CI/CD with GitHub Actions
- Production URL configuration

## Technology Stack

- **Frontend Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **PDF Handling**: 
  - `pdf-lib` for PDF manipulation and text insertion
  - `pdf.js` for PDF viewing and previews
- **Data Storage**: 
  - `dexie.js` as IndexedDB abstraction
  - IndexedDB for persistent local storage
- **Styling**: CSS modules and CSS
- **Hosting**: GitHub Pages (static site)

## Getting Started

### Prerequisites

- Node.js 18+ and npm
- Git (for version control)

### Installation

```bash
# Clone or navigate to the repository
cd certificate-printer

# Install dependencies
npm install

# Start development server
npm run dev
```

The application will be available at `http://localhost:5173` (or the port shown in your terminal).

### Build for Production

```bash
npm run build
```

The optimized production build will be in the `dist/` directory.

## Privacy & Security

🔒 **Privacy Guarantees**
- ✅ All PDF files remain on your computer
- ✅ No data is transmitted to any server
- ✅ No backend API required
- ✅ No user accounts or cloud storage
- ✅ No analytics or telemetry
- ✅ Works completely offline after initial load

**Local Storage Details**
- PDFs and certificate metadata stored in IndexedDB
- Generated certificate values remain in browser memory
- Nothing is saved to IndexedDB except when you explicitly save
- Clear browser data to delete all stored certificates

## Project Structure

```
certificate-printer/
├── src/
│   ├── components/        # Reusable UI components
│   │   ├── PDFUpload.tsx   # PDF file upload component
│   │   └── PDFViewer.tsx   # PDF preview viewer
│   ├── pages/             # Page components
│   │   ├── CertificateList.tsx      # List existing certificates
│   │   └── CreateCertificate.tsx    # Create new certificate
│   ├── hooks/             # Custom React hooks
│   │   └── useCertificates.ts       # Certificate data management
│   ├── db/                # Database layer
│   │   └── database.ts    # Dexie IndexedDB setup
│   ├── App.tsx            # Main application component
│   ├── main.tsx           # Application entry point
│   └── index.css          # Global styles
├── public/                # Static assets
├── package.json           # Dependencies and scripts
├── tsconfig.json          # TypeScript configuration
├── vite.config.ts         # Vite build configuration
└── README.md              # This file
```

## Available Scripts

### Development

```bash
npm run dev
```

Starts the Vite development server with hot module reloading.

### Building

```bash
npm run build
```

Builds the production-optimized application. Output goes to `dist/`.

### Type Checking

```bash
npm run tsc
```

Runs TypeScript compiler to check for type errors.

### Preview

```bash
npm run preview
```

Locally preview the production build before deployment.

## Development Workflow

### Adding New Components

1. Create component files in `src/components/` with `.tsx` extension
2. Create corresponding `.css` files for styling
3. Export components using named exports
4. Import and use in pages or other components

### Adding Data Storage

1. Update schema in `src/db/database.ts`
2. Extend the `useCertificates` hook for new operations
3. Update TypeScript interfaces as needed

### Styling

- Use CSS modules or inline CSS
- Follow the existing naming conventions
- Keep component styles in separate `.css` files
- Maintain consistent spacing and colors

## Deployment

### GitHub Pages Setup & Deployment

The application is configured for automatic deployment to GitHub Pages on every push to the `main` branch.

#### Automatic Workflow (Recommended)

A GitHub Actions workflow (`.github/workflows/deploy.yml`) has been created to:
1. Install dependencies using the lockfile
2. Run TypeScript type checks
3. Build the production application with `npm run build`
4. Deploy the `dist/` directory to GitHub Pages
5. Publish the application at `https://jsilvanus.github.io/certificate-printer/`

**To enable the workflow:**

1. Go to your repository on GitHub (https://github.com/jsilvanus/certificate-printer)
2. Navigate to **Settings** → **Pages**
3. Under "Build and deployment":
   - **Source**: Select "GitHub Actions"
   - Save the configuration
4. The workflow will automatically run on the next push to `main`

#### Manual Deployment Alternative

If you need to deploy manually:

```bash
npm run build
npm run preview
```

Then use GitHub's deployment UI or the `gh` CLI to upload the `dist/` directory.

#### Configuration

The Vite application is configured with a dynamic base path for GitHub Pages:
- **Local development**: `/` (root)
- **GitHub Pages**: `/certificate-printer/` (repository name)

This is handled automatically via the `VITE_BASE_PATH` environment variable in the GitHub Actions workflow.

### Verification After Deployment

After GitHub Pages is enabled:
1. Visit `https://jsilvanus.github.io/certificate-printer/`
2. Verify that the application loads correctly
3. Test certificate creation and PDF generation
4. Verify IndexedDB persistence works at the GitHub Pages origin
5. Confirm no network requests are made to external services (privacy check)

### Local Testing Before Deployment

```bash
npm run build
npm run preview
```

This creates a production build and serves it locally to verify everything works.

## Browser Support

- Chrome/Chromium 90+
- Firefox 88+
- Safari 14+
- Edge 90+

Requires support for:
- ES2020+ JavaScript features
- IndexedDB API
- Canvas API
- Blob API

## Limitations & Known Issues

### PDF.js Rendering
- PDF.js is used for previewing only
- Generated PDFs use `pdf-lib`, which does not render via Canvas

### Font Support
- Fonts must be embedded in the PDF or bundled with the application
- System fonts are not reliably available across machines
- Noto Sans will be bundled for Finnish character support

### PDF Compatibility
- Some encrypted PDFs may not be supported
- Complex PDF structures with custom font subsets may have issues
- Digital signatures are not modified but preserved

## Contributing

This is a personal project. Code contributions follow these guidelines:

- Keep components focused and modular
- Add TypeScript types for all props and state
- Document non-obvious logic with comments
- Test changes before committing
- Use descriptive commit messages

## Support & Feedback

For issues, feature requests, or questions:
- Create an issue on GitHub
- Include detailed steps to reproduce any bugs
- Describe the expected vs. actual behavior

## Roadmap

- **Milestone 1 (Complete)**: Basic PDF upload, rendering, and storage
- **Milestone 2 (In Progress)**: Visual certificate editor with field configuration
- **Milestone 3**: PDF generation and form filling
- **Milestone 4**: Polish, fonts, import/export
- **Milestone 5**: GitHub Pages publishing

---

**Current Status**: Milestone 3 ✅ Complete. Milestone 5 (GitHub Pages deployment) in progress.

## GitHub Pages URL

Once deployed, the application will be available at:

**🌐 https://jsilvanus.github.io/certificate-printer/**

The GitHub Actions workflow will automatically build and deploy on every push to `main`.



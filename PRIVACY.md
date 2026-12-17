# Privacy & Security — Certificate Printer

## Privacy Guarantee

Certificate Printer is designed with **privacy-first** principles. All processing happens exclusively in your browser.

### What We Don't Do
- ❌ No backend servers
- ❌ No cloud storage
- ❌ No API calls for PDF processing
- ❌ No user accounts or authentication
- ❌ No data transmission to external services
- ❌ No analytics or telemetry
- ❌ No cookies or tracking

### What Stays on Your Computer
- ✅ Your PDF files
- ✅ Your certificate configurations
- ✅ Your form field definitions
- ✅ Your generated certificates
- ✅ All entered data and personal information

## Technical Implementation

### Local Storage

Certificate Printer uses **IndexedDB** (browser's local database) to store:

1. **Certificate Metadata**
   - Name, description
   - Creation and modification dates
   - Page configurations
   - Field definitions

2. **Original PDF Files**
   - Stored as `ArrayBuffer` objects
   - Full original PDF content preserved
   - No compression or modification

3. **Page Configurations**
   - Rotation settings
   - Page order and dimensions
   - Metadata about each page

**IndexedDB Storage Location**:
- Windows: `%LocalAppData%\Google\Chrome\User Data\Default\Local Storage\leveldb\`
- macOS: `~/Library/Application Support/Google/Chrome/Default/Local Storage/leveldb/`
- Linux: `~/.config/google-chrome/Default/Local Storage/leveldb/`

### Session Data

Generated certificate values are stored **only in memory**:
- Form field inputs kept in React state
- Never persisted unless explicitly saved
- Automatically cleared when you leave the page
- Not accessible by external scripts

### Content Security Policy

When deployed to GitHub Pages, CSP headers restrict:
- Scripts can only load from same origin
- Stylesheets from same origin only
- No external API calls
- No iframe embedding

## Security Considerations

### Browser Security

Your browser provides security layers:

1. **Same-Origin Policy**: JavaScript cannot access data from other origins
2. **IndexedDB Isolation**: Each domain has separate IndexedDB storage
3. **JavaScript Sandbox**: Browser restricts what scripts can do
4. **Process Isolation**: Each tab/window is isolated

### File Upload Safety

When you upload a PDF:
1. File is read by JavaScript (never sent anywhere)
2. Converted to `ArrayBuffer` in memory
3. Stored in IndexedDB on your device
4. Browser handles virus scanning (if enabled)

### Generated PDFs

Generated PDFs:
- Are created entirely in your browser
- Use `pdf-lib` to manipulate original PDF
- Never leave your computer without explicit save/download
- Can be verified by opening in any PDF reader

## Clearing Data

### Delete Individual Certificates

In the application UI:
1. Go to "Certificates" page
2. Click "Delete" button on any certificate
3. Confirm deletion
4. Certificate and its PDFs are removed

### Delete All Data

**Method 1: Through the Application**
- Future versions will include "Clear all data" option

**Method 2: Through Browser**
1. Open Developer Tools (F12)
2. Go to **Storage** → **IndexedDB**
3. Right-click **CertificateDB**
4. Select **Delete Database**

**Method 3: Clear Browser Storage**
1. Settings → Privacy and Security
2. Clear browsing data
3. Select "Cookies and other site data"
4. Select "Cached images and files" (optional)
5. Click "Clear data"

**Note**: This clears data for the entire website/domain. Use Method 2 for more selective deletion.

### Exporting Before Deletion

Before clearing data, export your certificates:
- Application will provide export feature (Milestone 4)
- Exported files include all PDFs and configurations
- Stored as ZIP archive for portability

## Storage Limits

Different browsers have different storage limits for IndexedDB:

| Browser | Default Limit | Mobile |
| --- | --- | --- |
| Chrome | 50% of available disk | 50MB |
| Firefox | 10% of available disk | 10MB |
| Safari | 50MB | 50MB |
| Edge | 50% of available disk | 50MB |

**Certificate Printer** will:
- Monitor storage usage
- Warn before quota is exceeded
- Provide cleanup options
- Handle quota errors gracefully

## Third-Party Dependencies

### Open Source Libraries Used

1. **React** (MIT License)
   - Framework for UI
   - No tracking or external calls

2. **Vite** (MIT License)
   - Build tool
   - Development only, not in production

3. **TypeScript** (Apache 2.0 License)
   - Type checking
   - Development only

4. **PDF.js** (Apache 2.0 License)
   - PDF viewing and rendering
   - Mozilla project
   - No external communication

5. **pdf-lib** (MIT License)
   - PDF manipulation
   - Community-maintained library

6. **Dexie.js** (Apache 2.0 License)
   - IndexedDB abstraction
   - No external calls

7. **Noto Sans** (OFL License)
   - Font for Finnish characters
   - Bundled locally

### No External Communication

None of these libraries make external API calls or transmit data.

## Network Activity

### During Normal Use
- No network requests after initial page load
- Application works offline
- No WebSockets or long-lived connections

### Initial Load Only
- CSS and JavaScript files from GitHub/CDN
- Noto Sans font (if needed)
- PDF.js worker script from CDN

**Note**: After initial load, delete cache to prevent CDN requests on subsequent loads.

## Certificate Authority & Hosting

### GitHub Pages
- Application hosted on GitHub's servers
- GitHub's privacy policy applies to hosting
- Application code is open source
- No server-side processing of your data

### HTTPS/TLS
- All communication with GitHub is encrypted
- Certificate issued by Let's Encrypt
- Protects data in transit (not needed here)

## Future Security Considerations

### Planned Features

1. **Local Encryption** (Optional)
   - User-defined password for IndexedDB
   - Encrypt PDFs at rest
   - Decrypt on load

2. **Data Export Encryption**
   - Encrypt exported ZIP files
   - Password protection for export files

3. **Audit Log**
   - Track data access
   - Log all operations locally
   - Export access history

### Never Planned

- Cloud backup (contradicts privacy goal)
- User accounts (unnecessary)
- API endpoints for data
- Telemetry or analytics

## Compliance

### GDPR
✅ No personal data collection
✅ No data transmission
✅ User has full control over their data
✅ Right to data deletion (clear browser data)

### CCPA
✅ No data sharing with third parties
✅ No sale of personal information
✅ Users control their own data storage

### HIPAA
⚠️ Not HIPAA-compliant by default
- Application doesn't enforce encryption
- Could be used for health data if secured externally
- Recommend encrypting IndexedDB for sensitive use

## Verification

### Inspect the Code
- Application is open source
- Review all code on GitHub
- Build from source for extra assurance
- Check for unexpected external calls

### Network Monitoring
1. Open DevTools (F12)
2. Go to **Network** tab
3. Reload page
4. Review all network requests
5. No requests should send sensitive data

### Storage Inspection
1. Open DevTools (F12)
2. Go to **Storage** → **IndexedDB**
3. Expand **CertificateDB**
4. View your data stored locally
5. No data transmitted anywhere

## Responsible Disclosure

Found a security issue? Please report responsibly:

1. Do not publicly disclose the vulnerability
2. Contact the maintainer privately
3. Provide detailed reproduction steps
4. Allow time for a fix before disclosure

[Security contact information will be provided]

## Questions?

For privacy-related questions:
- Review this document
- Check the source code
- File a GitHub issue
- Contact the maintainer

---

**Last Updated**: December 2026
**Status**: Milestone 1 — Privacy implementation verified

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

A Thai-language static website with WCAG 2.1 AA compliant features including login and UV index display. The project consists of multiple HTML, CSS, and JavaScript files with accessibility and responsive design as primary concerns. All content is in Thai language (th-TH).

## Development Commands

### Local Testing
```bash
# Start a local server
python -m http.server 8000

# Then open in browser:
# http://localhost:8000/index.html    (home page)
# http://localhost:8000/login.html    (login page)
```

### Deployment
Deployment is automatic via GitHub Actions when pushing to the main branch. The CI/CD pipeline currently only deploys `index.html` to EC2 via SSH/SCP.

## CI/CD Pipeline

The GitHub Actions workflow (`.github/workflows/ci.yml`) runs on every push to main:
- **Test job**: Validates HTML structure by checking for `<html>`, `<head>`, and `<body>` tags in `index.html`
- **Deploy job**: Deploys `index.html` to EC2 using SSH and SCP actions

### Required GitHub Secrets
- `EC2_HOST`: EC2 instance hostname/IP
- `EC2_USER`: SSH username for EC2
- `EC2_SSH_KEY`: Private SSH key for authentication
- `DEPLOY_PATH`: Target directory path on EC2

**Note**: The current CI/CD only deploys `index.html`. To deploy the login system (login.html, login.css, login.js), the workflow must be updated to copy these additional files.

## Architecture

### File Structure
- `index.html` - Main landing page with navigation (links to login and UV index)
- `login.html` - Accessible login page (8.4KB)
- `login.css` - Mobile-first responsive styling (19KB)
- `login.js` - Accessibility-focused functionality (17KB)
- `solar.html` - UV index display page with geolocation
- `solar.css` - UV page mobile-first responsive styling
- `solar.js` - Geolocation and Open-Meteo API integration
- `styles.css` - Referenced by index.html (not present in repo)
- `script.js` - Referenced by index.html (not present in repo)

### Design System
The project uses CSS custom properties in `login.css` for theming:

**Colors (WCAG 2.1 AA compliant)**:
- Primary Blue: `#2563eb` (4.52:1 contrast)
- Primary Dark: `#1e40af` (7.24:1 contrast)
- Error Red: `#dc2626` (5.74:1 contrast)
- Success Green: `#16a34a` (4.61:1 contrast)
- UV Index Colors: Green (0-2), Yellow (3-5), Orange (6-7), Red (8-10), Purple (11+)

**Typography**:
- Font Family: `'Sarabun', 'Prompt', system-ui, sans-serif`
- Base Size: `1rem` (16px minimum for iOS)
- Fluid scaling using `clamp()` function

**Spacing Scale** (8px base unit):
- `--spacing-xs: 0.5rem`, `--spacing-sm: 0.75rem`, `--spacing-md: 1rem`, etc.

### Responsive Breakpoints
- Mobile: 320px - 767px (base styles)
- Tablet: 768px - 1023px
- Desktop: 1024px+
- Large Desktop: 1280px+

## Accessibility Features (WCAG 2.1 AA)

The login page is fully accessible with:

1. **Semantic HTML5** with proper landmarks (banner, navigation, main, contentinfo)
2. **Skip link** for keyboard navigation ("ข้ามไปยังเนื้อหาหลัก")
3. **ARIA attributes** throughout (labels, descriptions, live regions)
4. **Screen reader support** (NVDA, JAWS, VoiceOver compatible)
5. **Full keyboard accessibility** with visible focus indicators
6. **Color contrast** 4.5:1 minimum
7. **Reduced motion support** via `prefers-reduced-motion` media query
8. **High contrast mode support**
9. **Touch-friendly targets** (44x44px minimum)
10. **Accessible form validation** with Thai error messages

## Login System Functionality

### JavaScript Features (login.js)
- Form validation with regex patterns
- Password visibility toggle with ARIA updates
- Screen reader announcements via live regions
- Keyboard navigation enhancements
- Focus management
- Auto-fill detection and handling
- Error recovery mechanisms
- Loading states with accessible feedback

### Key Functions
- `validateField(field)` - Per-field validation
- `validateForm()` - Full form validation
- `togglePasswordVisibility()` - Password show/hide
- `announceToScreenReader(message, politeness)` - Screen reader announcements

## Solar UV Index Feature

### Overview
Displays real-time UV index and solar intensity based on user's location using geolocation and Open-Meteo API.

### JavaScript Features (solar.js)
- Browser Geolocation API integration
- Open-Meteo API calls (free, no auth)
- Retry logic (up to 3 attempts)
- 5-minute response caching
- Manual location input fallback
- UV level classification with Thai labels
- Thai safety recommendations per UV level
- Screen reader announcements

### Key Functions
- `requestGeolocation()` - Get user coordinates
- `fetchUVData(lat, lon)` - Fetch UV from API
- `getUVLevel(uvIndex)` - Classify UV level
- `displayUVData(data)` - Update UI with UV data
- `loadUVDataFromManualInput(lat, lon)` - Manual location entry

### UV Index Scale (Thai)
- 0-2: ต่ำ (Low) - Green - Safe, no protection needed
- 3-5: ปานกลาง (Moderate) - Yellow - SPF 30+ recommended
- 6-7: สูง (High) - Orange - Full protection needed
- 8-10: สูงมาก (Very High) - Red - Avoid direct sun
- 11+: รุนแรง (Extreme) - Purple - Stay indoors

## Language Considerations

All website content is in Thai language. When making changes:
- Maintain Thai language consistency
- Ensure proper UTF-8 encoding
- Use Thai fonts (Sarabun is loaded from Google Fonts)
- Preserve culturally appropriate design patterns

## Deployment Process

When code is pushed to main:
1. HTML validation runs automatically on `index.html`
2. Old HTML/CSS/JS files are cleaned from the EC2 deploy path
3. `index.html` is copied to the EC2 server

**To deploy additional features**, update the CI/CD workflow to also copy relevant files:
- Login system: `login.html`, `login.css`, `login.js`
- Solar UV: `solar.html`, `solar.css`, `solar.js`

## Documentation

- `LOGIN_DOCUMENTATION.md` - Comprehensive login system documentation
- `IMPLEMENTATION_SUMMARY.md` - Login implementation details and testing results
- `SOLAR_FEATURE.md` - Solar UV index feature documentation

## Testing

When making changes, test:
1. Keyboard navigation (Tab, Enter, Escape, Arrow keys)
2. Screen reader compatibility
3. Color contrast (4.5:1 minimum)
4. Responsive behavior at breakpoints
5. Form validation
6. Thai language rendering
7. For solar feature: Geolocation, API calls, UV display

## Testing

When making changes, test:
1. Keyboard navigation (Tab, Enter, Escape, Arrow keys)
2. Screen reader compatibility
3. Color contrast (4.5:1 minimum)
4. Responsive behavior at breakpoints
5. Form validation
6. Thai language rendering

## Important Notes

- The project references `styles.css` and `script.js` in `index.html` but these files are not present in the repository
- The CI/CD pipeline only deploys `index.html` - additional files require workflow updates
- All accessibility features must be maintained when making changes
- Geolocation API requires HTTPS in production
- Open-Meteo API is free and requires no authentication

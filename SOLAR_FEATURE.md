# Solar Intensity & UV Index Feature Documentation

## Overview
A fully accessible, mobile-first solar UV index display feature that shows real-time UV data based on user location.

## Files Created
- `solar.html` - Main UV index display page
- `solar.css` - Mobile-first responsive styling
- `solar.js` - Geolocation and API integration

## Files Modified
- `index.html` - Added "ดัชนี UV" link to navigation

## Features

### 1. Geolocation Integration
- Uses browser Geolocation API
- Graceful fallback to manual input when denied
- Shows clear error messages in Thai
- Caches location for performance

### 2. Open-Meteo API Integration
- Free API, no authentication required
- Fetches UV index and day/night status
- Retry logic (up to 3 attempts)
- 5-minute response caching

### 3. UV Index Display
- Large, readable UV value display
- Color-coded border based on UV level
- Thai labels for all UV levels
- Visual intensity bar
- Safety recommendations in Thai

### 4. Accessibility Features (WCAG 2.1 AA)
- Semantic HTML5 structure
- Skip link for keyboard navigation
- 20+ ARIA attributes
- Screen reader announcements
- Keyboard navigable interface
- High contrast support
- Reduced motion support
- Accessible error messages

### 5. Responsive Design
- Mobile-first approach
- Breakpoints: 768px, 1024px, 1280px
- Touch-friendly targets (44x44px minimum)
- Fluid typography with clamp()

## UV Index Scale

| UV Index | Level | Thai | Color | Recommendations |
|----------|-------|------|-------|----------------|
| 0-2 | Low | ต่ำ | Green | Safe, no protection needed |
| 3-5 | Moderate | ปานกลาง | Yellow | SPF 30+ sunscreen recommended |
| 6-7 | High | สูง | Orange | Full protection needed |
| 8-10 | Very High | สูงมาก | Red | Avoid direct sun exposure |
| 11+ | Extreme | รุนแรง | Purple | Stay indoors or fully covered |

## API Usage

### Open-Meteo API
```
GET https://api.open-meteo.com/v1/forecast?latitude={lat}&longitude={lon}&current=uv_index,is_day
```

### Response Format
```json
{
  "current": {
    "uv_index": 5.2,
    "is_day": 1
  }
}
```

## Testing

### Manual Testing Checklist
- [ ] Geolocation permission flow works
- [ ] UV data displays correctly
- [ ] Color scale matches UV level
- [ ] Error handling for denied permission
- [ ] Manual location input works
- [ ] Refresh button functions
- [ ] Thai text renders correctly
- [ ] Keyboard navigation works
- [ ] Screen reader compatible
- [ ] Mobile responsive (320px+)
- [ ] Tablet responsive (768px+)
- [ ] Desktop responsive (1024px+)

### Browser Compatibility
- Chrome/Edge: Full support
- Firefox: Full support
- Safari: Full support
- Mobile browsers: Full support

## Deployment Notes

### Files to Deploy
Ensure the following files are deployed:
- `solar.html`
- `solar.css`
- `solar.js`
- `index.html` (updated)

### HTTPS Requirement
Geolocation API requires HTTPS in production. Ensure your EC2 instance has SSL/TLS configured.

### CI/CD Update
The current CI/CD workflow (`.github/workflows/ci.yml`) only deploys `index.html`. Update it to deploy the new files:

```yaml
- name: Copy files to EC2
  uses: appleboy/scp-action@v0.1.7
  with:
    host: ${{ secrets.EC2_HOST }}
    username: ${{ secrets.EC2_USER }}
    key: ${{ secrets.EC2_SSH_KEY }}
    source: "index.html solar.html solar.css solar.js"
    target: ${{ secrets.DEPLOY_PATH }}
```

## Future Enhancements
- Add city name display using reverse geocoding
- UV forecast for the day
- Historical UV data
- Push notifications for high UV alerts
- Share location with others
- Multiple saved locations

## Related Issues
- Feature: #6
- Plan: #5
- Context: #4

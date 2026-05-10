/**
 * Solar UV Index Page - Accessibility First JavaScript
 * Implements geolocation, API integration, and comprehensive accessibility features
 */

// ===================================
// Configuration
// ===================================
const CONFIG = {
  API_URL: 'https://api.open-meteo.com/v1/forecast',
  API_TIMEOUT: 10000,
  RETRY_LIMIT: 3,
  CACHE_TTL: 5 * 60 * 1000, // 5 minutes
  DEFAULT_LOCATION: {
    lat: 13.7563,  // Bangkok
    lon: 100.5018
  }
};

// ===================================
// UV Index Data
// ===================================
const UV_DATA = {
  levels: [
    { max: 2, key: 'low', label: 'ต่ำ', color: '#16a34a' },
    { max: 5, key: 'moderate', label: 'ปานกลาง', color: '#eab308' },
    { max: 7, key: 'high', label: 'สูง', color: '#f97316' },
    { max: 10, key: 'very-high', label: 'สูงมาก', color: '#dc2626' },
    { max: Infinity, key: 'extreme', label: 'รุนแรง', color: '#7c3aed' }
  ],
  recommendations: {
    low: [
      'ปลอดภัย ไม่ต้องใช้มาตรการป้องกันพิเศษ',
      'สามารถออกกำลังกายกลางแจ้งได้ตามปกติ'
    ],
    moderate: [
      'แนะนำใช้ครีมกันแดด SPF 30+',
      'สวมแว่นกันแดดและหมวกเมื่ออยู่นอกเป็นเวลานาน'
    ],
    high: [
      'ควรใช้ครีมกันแดด SPF 50+',
      'สวมเสื้อผ้าปกป้อง หมวก และแว่นกันแดด',
      'หลีกเลี่ยงการสัมผัสแสงแดดโดยตรงในช่วง 10:00-16:00 น.'
    ],
    'very-high': [
      'ต้องใช้มาตรการป้องกันทุกชนิด',
      'สวมเสื้อยาว กางเกงยาว หมวก แว่นกันแดด',
      'ใช้ครีมกันแดด SPF 50+ ทาทุก 2 ชั่วโมง',
      'หลีกเลี่ยงการอยู่กลางแจ้งในช่วงเวลาที่แสงแดดรุนแรง'
    ],
    extreme: [
      'หลีกเลี่ยงการสัมผัสแสงแดดโดยตรงทั้งหมด',
      'ใช้มาตรการป้องกันขั้นสูงสุด',
      'อยู่ในร่มเท่านั้น หรืออยู่ในอาคาร',
      'หากต้องออกไปข้างนอก ให้สวมเสื้อผ้าคลุมทั้งตัว'
    ]
  }
};

// ===================================
// Cache Management
// ===================================
const cache = {
  data: null,
  timestamp: null,

  get() {
    if (this.data && this.timestamp && Date.now() - this.timestamp < CONFIG.CACHE_TTL) {
      return this.data;
    }
    return null;
  },

  set(data) {
    this.data = data;
    this.timestamp = Date.now();
  },

  clear() {
    this.data = null;
    this.timestamp = null;
  }
};

// ===================================
// Utility Functions
// ===================================

/**
 * Check if user prefers reduced motion
 * @returns {boolean} True if reduced motion is preferred
 */
function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Announce message to screen readers
 * @param {string} message - Message to announce
 * @param {string} politeness - 'polite' or 'assertive'
 */
function announceToScreenReader(message, politeness = 'polite') {
  const existingRegions = document.querySelectorAll('[aria-live]');
  existingRegions.forEach(region => region.remove());

  const liveRegion = document.createElement('div');
  liveRegion.setAttribute('aria-live', politeness);
  liveRegion.setAttribute('aria-atomic', 'true');
  liveRegion.className = 'sr-only';
  liveRegion.textContent = message;

  document.body.appendChild(liveRegion);

  setTimeout(() => {
    liveRegion.remove();
  }, 1000);
}

/**
 * Get UV level data for a given UV index
 * @param {number} uvIndex - UV index value
 * @returns {object} UV level data
 */
function getUVLevel(uvIndex) {
  return UV_DATA.levels.find(level => uvIndex <= level.max) || UV_DATA.levels[UV_DATA.levels.length - 1];
}

/**
 * Format UV index for display
 * @param {number} uvIndex - UV index value
 * @returns {string} Formatted UV index
 */
function formatUVIndex(uvIndex) {
  return uvIndex.toFixed(1);
}

/**
 * Show loading state with accessible message
 * @param {string} message - Loading message
 */
function showLoading(message = 'กำลังตรวจสอบ...') {
  const loading = document.getElementById('loading');
  const loadingText = document.getElementById('loading-text');
  const error = document.getElementById('error');
  const uvDisplay = document.getElementById('uv-display');
  const manualLocation = document.getElementById('manual-location');

  if (loadingText) {
    loadingText.textContent = message;
  }

  loading.hidden = false;
  error.hidden = true;
  uvDisplay.hidden = true;
  manualLocation.hidden = true;

  announceToScreenReader(message);
}

/**
 * Hide loading state
 */
function hideLoading() {
  const loading = document.getElementById('loading');
  loading.hidden = true;
}

/**
 * Show error state with accessible message
 * @param {string} message - Error message
 * @param {boolean} showManualInput - Whether to show manual location input
 */
function showError(message, showManualInput = false) {
  hideLoading();

  const error = document.getElementById('error');
  const errorText = error.querySelector('.error-text');
  const manualLocation = document.getElementById('manual-location');

  if (errorText) {
    errorText.textContent = message;
  }

  error.hidden = false;
  manualLocation.hidden = !showManualInput;

  announceToScreenReader(`เกิดข้อผิดพลาด: ${message}`, 'assertive');

  // Focus on retry button or first input
  if (showManualInput) {
    const firstInput = document.getElementById('latitude');
    if (firstInput) {
      firstInput.focus();
    }
  } else {
    const retryBtn = document.getElementById('retry-btn');
    if (retryBtn) {
      retryBtn.focus();
    }
  }
}

/**
 * Hide error state
 */
function hideError() {
  const error = document.getElementById('error');
  error.hidden = true;
}

// ===================================
// Geolocation
// ===================================

/**
 * Request user's location
 * @returns {Promise<{lat: number, lon: number}>}
 */
function requestGeolocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('เบราว์เซอร์ไม่รองรับการระบุตำแหน่ง'));
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: CONFIG.API_TIMEOUT,
      maximumAge: 0
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lon: position.coords.longitude
        });
      },
      (error) => {
        let message;

        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = 'คุณปฏิเสธการเข้าถึงตำแหน่ง กรุณาป้อนตำแหน่งด้วยตนเอง';
            break;
          case error.POSITION_UNAVAILABLE:
            message = 'ไม่สามารถระบุตำแหน่งได้ กรุณาลองใหม่หรือป้อนตำแหน่งด้วยตนเอง';
            break;
          case error.TIMEOUT:
            message = 'หมดเวลาในการระบุตำแหน่ง กรุณาลองใหม่';
            break;
          default:
            message = 'เกิดข้อผิดพลาดในการระบุตำแหน่ง กรุณาลองใหม่';
        }

        reject(new Error(message));
      },
      options
    );
  });
}

// ===================================
// API Integration
// ===================================

/**
 * Fetch UV data from Open-Meteo API
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<object>} UV data
 */
async function fetchUVData(lat, lon) {
  const url = `${CONFIG.API_URL}?latitude=${lat}&longitude=${lon}&current=uv_index,is_day`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      'Accept': 'application/json'
    }
  });

  if (!response.ok) {
    throw new Error('ไม่สามารถดึงข้อมูล UV ได้ กรุณาลองใหม่');
  }

  const data = await response.json();

  if (!data.current || data.current.uv_index === undefined) {
    throw new Error('ข้อมูล UV ไม่ถูกต้อง กรุณาลองใหม่');
  }

  return {
    uvIndex: data.current.uv_index,
    isDay: data.current.is_day === 1,
    location: { lat, lon }
  };
}

/**
 * Fetch UV data with retry logic
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {Promise<object>} UV data
 */
async function fetchUVDataWithRetry(lat, lon, retryCount = 0) {
  try {
    return await fetchUVData(lat, lon);
  } catch (error) {
    if (retryCount < CONFIG.RETRY_LIMIT) {
      announceToScreenReader(`กำลังลองใหม่ครั้งที่ ${retryCount + 2}...`);
      await new Promise(resolve => setTimeout(resolve, 1000));
      return fetchUVDataWithRetry(lat, lon, retryCount + 1);
    }
    throw error;
  }
}

// ===================================
// Display Functions
// ===================================

/**
 * Display UV data on the page
 * @param {object} data - UV data
 */
function displayUVData(data) {
  hideLoading();
  hideError();

  const { uvIndex, isDay, location } = data;
  const uvLevel = getUVLevel(uvIndex);

  // Update UV value
  const uvValue = document.getElementById('uv-value');
  if (uvValue) {
    uvValue.textContent = formatUVIndex(uvIndex);
  }

  // Update UV level
  const uvLevelElement = document.getElementById('uv-level');
  if (uvLevelElement) {
    uvLevelElement.textContent = uvLevel.label;
    uvLevelElement.className = `uv-level ${uvLevel.key}`;
  }

  // Update UV card border color
  const uvCard = document.querySelector('.uv-index-card');
  if (uvCard) {
    uvCard.setAttribute('data-uv-level', uvLevel.key);
  }

  // Update location text
  const locationText = document.getElementById('location-text');
  if (locationText) {
    locationText.textContent = `ละติจูด ${location.lat.toFixed(4)}, ลองจิจูด ${location.lon.toFixed(4)}`;
  }

  // Update solar intensity bar
  const intensityBar = document.getElementById('intensity-bar');
  const intensityText = document.getElementById('intensity-text');

  if (intensityBar && intensityText) {
    const maxUV = 12;
    const percentage = Math.min((uvIndex / maxUV) * 100, 100);

    intensityBar.style.width = `${percentage}%`;
    intensityBar.setAttribute('aria-valuenow', percentage);

    if (!isDay) {
      intensityText.textContent = 'ตอนนี้เป็นเวลากลางคืน ไม่มีค่า UV';
    } else {
      intensityText.textContent = `ระดับความเข้ม: ${uvLevel.label}`;
    }
  }

  // Update recommendations
  const recommendationsList = document.getElementById('recommendations-list');
  if (recommendationsList) {
    const recommendations = UV_DATA.recommendations[uvLevel.key] || [];
    recommendationsList.innerHTML = recommendations.map(rec => `<li>${rec}</li>`).join('');
  }

  // Show UV display
  const uvDisplay = document.getElementById('uv-display');
  if (uvDisplay) {
    uvDisplay.hidden = false;
  }

  // Announce to screen readers
  const isNight = !isDay ? ' (ตอนนี้เป็นเวลากลางคืน)' : '';
  announceToScreenReader(`ดัชนี UV ปัจจุบันคือ ${formatUVIndex(uvIndex)} ระดับ ${uvLevel.label}${isNight}`, 'polite');
}

// ===================================
// Main Functions
// ===================================

/**
 * Initialize and load UV data using geolocation
 */
async function loadUVDataFromGeolocation() {
  showLoading('กำลังขออนุญาตเข้าถึงตำแหน่ง...');

  try {
    // Check cache first
    const cachedData = cache.get();
    if (cachedData) {
      displayUVData(cachedData);
      return;
    }

    // Get user's location
    showLoading('กำลังระบุตำแหน่ง...');
    const location = await requestGeolocation();

    // Fetch UV data
    showLoading('กำลังดึงข้อมูล UV...');
    const data = await fetchUVDataWithRetry(location.lat, location.lon);

    // Cache the data
    cache.set(data);

    // Display the data
    displayUVData(data);

  } catch (error) {
    console.error('Error loading UV data:', error);
    showError(error.message, error.message.includes('ปฏิเสธ'));
  }
}

/**
 * Load UV data for manual location input
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 */
async function loadUVDataFromManualInput(lat, lon) {
  showLoading('กำลังดึงข้อมูล UV...');

  try {
    const data = await fetchUVDataWithRetry(lat, lon);
    cache.set(data);
    displayUVData(data);
  } catch (error) {
    console.error('Error loading UV data:', error);
    showError(error.message, false);
  }
}

/**
 * Refresh UV data
 */
async function refreshUVData() {
  cache.clear();

  const refreshBtn = document.getElementById('refresh-btn');
  const originalText = refreshBtn?.querySelector('span:last-child')?.textContent;

  if (refreshBtn) {
    refreshBtn.disabled = true;
    const textSpan = refreshBtn.querySelector('span:last-child');
    if (textSpan) {
      textSpan.textContent = 'กำลังโหลด...';
    }
  }

  try {
    const cachedData = cache.get() || { location: CONFIG.DEFAULT_LOCATION };
    await loadUVDataFromManualInput(cachedData.location.lat, cachedData.location.lon);
  } catch (error) {
    console.error('Error refreshing UV data:', error);
    showError(error.message, false);
  } finally {
    if (refreshBtn) {
      refreshBtn.disabled = false;
      const textSpan = refreshBtn.querySelector('span:last-child');
      if (textSpan) {
        textSpan.textContent = originalText || 'รีเฟรช';
      }
    }
  }
}

// ===================================
// Event Handlers
// ===================================

/**
 * Handle retry button click
 */
function handleRetry() {
  loadUVDataFromGeolocation();
}

/**
 * Handle refresh button click
 */
function handleRefresh() {
  refreshUVData();
}

/**
 * Handle manual location form submit
 * @param {Event} event - Form submit event
 */
function handleLocationFormSubmit(event) {
  event.preventDefault();

  const lat = parseFloat(document.getElementById('latitude').value);
  const lon = parseFloat(document.getElementById('longitude').value);

  if (isNaN(lat) || isNaN(lon)) {
    showError('กรุณาป้อนค่าละติจูดและลองจิจูดที่ถูกต้อง', true);
    return;
  }

  if (lat < -90 || lat > 90) {
    showError('ละติจูดต้องอยู่ระหว่าง -90 ถึง 90', true);
    return;
  }

  if (lon < -180 || lon > 180) {
    showError('ลองจิจูดต้องอยู่ระหว่าง -180 ถึง 180', true);
    return;
  }

  loadUVDataFromManualInput(lat, lon);
}

/**
 * Handle keyboard navigation
 * @param {KeyboardEvent} event - Keyboard event
 */
function handleKeyboardNavigation(event) {
  if (event.key === 'Escape') {
    const manualLocation = document.getElementById('manual-location');
    if (!manualLocation.hidden) {
      manualLocation.hidden = true;
      document.getElementById('retry-btn')?.focus();
      announceToScreenReader('ปิดแบบฟอร์มป้อนตำแหน่ง');
    }
  }
}

// ===================================
// Accessibility Enhancements
// ===================================

/**
 * Setup accessibility features
 */
function setupAccessibility() {
  // Setup keyboard navigation
  document.addEventListener('keydown', handleKeyboardNavigation);

  // Apply reduced motion preference
  if (prefersReducedMotion()) {
    document.documentElement.style.setProperty('--transition-fast', '0ms');
    document.documentElement.style.setProperty('--transition-base', '0ms');
  }
}

// ===================================
// Initialize
// ===================================

/**
 * Initialize the solar UV page
 */
function init() {
  console.log('🌞 Initializing Solar UV Index page...');

  // Setup event listeners
  const retryBtn = document.getElementById('retry-btn');
  if (retryBtn) {
    retryBtn.addEventListener('click', handleRetry);
  }

  const refreshBtn = document.getElementById('refresh-btn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', handleRefresh);
  }

  const locationForm = document.getElementById('location-form');
  if (locationForm) {
    locationForm.addEventListener('submit', handleLocationFormSubmit);
  }

  // Setup accessibility features
  setupAccessibility();

  // Load UV data
  loadUVDataFromGeolocation();

  console.log('✅ Solar UV Index page initialized');
}

// Start initialization when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// ===================================
// Export for testing
// ===================================
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    getUVLevel,
    formatUVIndex,
    fetchUVData,
    loadUVDataFromGeolocation,
    loadUVDataFromManualInput,
    cache
  };
}

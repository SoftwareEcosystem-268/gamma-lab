/**
 * Login Page - Accessibility First JavaScript
 * Implements comprehensive accessibility features and form functionality
 */

// ===================================
// Utility Functions
// ===================================

/**
 * Debounce function to limit execution frequency
 * @param {Function} func - Function to debounce
 * @param {number} wait - Wait time in milliseconds
 * @returns {Function} Debounced function
 */
function debounce(func, wait) {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
}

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
  // Remove existing live regions
  const existingRegions = document.querySelectorAll('[aria-live]');
  existingRegions.forEach(region => region.remove());

  // Create new live region
  const liveRegion = document.createElement('div');
  liveRegion.setAttribute('aria-live', politeness);
  liveRegion.setAttribute('aria-atomic', 'true');
  liveRegion.className = 'sr-only';
  liveRegion.textContent = message;

  document.body.appendChild(liveRegion);

  // Remove after announcement
  setTimeout(() => {
    liveRegion.remove();
  }, 1000);
}

// ===================================
// Form Validation
// ===================================

const validationRules = {
  username: {
    required: true,
    minLength: 3,
    pattern: /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$|^[a-zA-Z0-9_]{3,}$/,
    errorMessage: 'กรุณากรอกชื่อผู้ใช้หรืออีเมลที่ถูกต้อง',
    errorMessages: {
      required: 'กรุณากรอกชื่อผู้ใช้หรืออีเมล',
      minLength: 'ชื่อผู้ใช้ต้องมีอย่างน้อย 3 ตัวอักษร',
      pattern: 'รูปแบบชื่อผู้ใช้หรืออีเมลไม่ถูกต้อง'
    }
  },
  password: {
    required: true,
    minLength: 8,
    errorMessage: 'กรุณากรอกรหัสผ่านที่ถูกต้อง',
    errorMessages: {
      required: 'กรุณากรอกรหัสผ่าน',
      minLength: 'รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร'
    }
  }
};

/**
 * Validate a single form field
 * @param {HTMLInputElement} field - The input field to validate
 * @returns {boolean} True if valid, false otherwise
 */
function validateField(field) {
  const fieldName = field.name;
  const rules = validationRules[fieldName];
  const errorElement = document.getElementById(`${fieldName}-error`);
  const value = field.value.trim();

  // Reset error state
  field.removeAttribute('aria-invalid');
  if (errorElement) {
    errorElement.textContent = '';
  }

  // Check if field is required and empty
  if (rules.required && !value) {
    setFieldError(field, rules.errorMessages.required);
    return false;
  }

  // Check minimum length
  if (rules.minLength && value.length < rules.minLength) {
    setFieldError(field, rules.errorMessages.minLength);
    return false;
  }

  // Check pattern (if specified)
  if (rules.pattern && !rules.pattern.test(value)) {
    setFieldError(field, rules.errorMessages.pattern);
    return false;
  }

  return true;
}

/**
 * Set error state for a field
 * @param {HTMLInputElement} field - The input field
 * @param {string} message - Error message
 */
function setFieldError(field, message) {
  field.setAttribute('aria-invalid', 'true');
  const errorElement = document.getElementById(`${field.name}-error`);
  if (errorElement) {
    errorElement.textContent = message;
  }
}

/**
 * Validate entire form
 * @returns {boolean} True if form is valid, false otherwise
 */
function validateForm() {
  const form = document.getElementById('login-form');
  const fields = form.querySelectorAll('input[required]');
  let isValid = true;
  const firstInvalidField = null;

  fields.forEach(field => {
    if (!validateField(field)) {
      isValid = false;
      if (!firstInvalidField) {
        firstInvalidField = field;
      }
    }
  });

  // Focus first invalid field and announce error
  if (!isValid && firstInvalidField) {
    firstInvalidField.focus();
    announceToScreenReader('มีข้อผิดพลาดในแบบฟอร์ม กรุณาตรวจสอบข้อมูล', 'assertive');
  }

  return isValid;
}

// ===================================
// Password Visibility Toggle
// ===================================

/**
 * Toggle password visibility
 */
function togglePasswordVisibility() {
  const passwordInput = document.getElementById('password');
  const toggleBtn = document.getElementById('toggle-password');
  const eyeIcon = toggleBtn.querySelector('.icon-eye');
  const eyeSlashIcon = toggleBtn.querySelector('.icon-eye-slash');

  const isPassword = passwordInput.type === 'password';

  // Toggle input type
  passwordInput.type = isPassword ? 'text' : 'password';

  // Toggle button state
  const isPressed = toggleBtn.getAttribute('aria-pressed') === 'true';
  toggleBtn.setAttribute('aria-pressed', !isPressed);
  toggleBtn.setAttribute('aria-label', isPassword ? 'ซ่อนรหัสผ่าน' : 'แสดงรหัสผ่าน');

  // Toggle icons
  if (isPassword) {
    eyeIcon.hidden = true;
    eyeSlashIcon.hidden = false;
  } else {
    eyeIcon.hidden = false;
    eyeSlashIcon.hidden = true;
  }

  // Announce to screen readers
  announceToScreenReader(isPassword ? 'รหัสผ่านถูกแสดง' : 'รหัสผ่านถูกซ่อน');
}

// ===================================
// Form Submission
// ===================================

/**
 * Handle form submission
 * @param {Event} event - Submit event
 */
async function handleFormSubmit(event) {
  event.preventDefault();

  const form = event.target;
  const submitBtn = document.getElementById('submit-btn');
  const formError = document.getElementById('form-error');

  // Validate form
  if (!validateForm()) {
    return;
  }

  // Show loading state
  submitBtn.classList.add('loading');
  submitBtn.disabled = true;
  formError.hidden = true;

  // Announce loading state
  announceToScreenReader('กำลังดำเนินการ กรุณารอสักครู่');

  // Simulate API call (replace with actual API call)
  try {
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Success state
    announceToScreenReader('เข้าสู่ระบบสำเร็จ', 'assertive');

    // Redirect or handle success
    // window.location.href = '/dashboard';

    // For demo: show success message
    showFormMessage('เข้าสู่ระบบสำเร็จ!', 'success');

  } catch (error) {
    // Error state
    console.error('Login error:', error);
    showFormMessage('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง', 'error');
    announceToScreenReader('เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง', 'assertive');
  } finally {
    // Reset loading state
    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;
  }
}

/**
 * Show form message (success/error)
 * @param {string} message - Message to display
 * @param {string} type - 'success' or 'error'
 */
function showFormMessage(message, type) {
  const formError = document.getElementById('form-error');
  const errorText = formError.querySelector('.error-text');
  const errorIcon = formError.querySelector('.error-icon');

  errorText.textContent = message;

  if (type === 'success') {
    errorIcon.textContent = '✅';
    formError.style.background = '#f0fdf4';
    formError.style.borderColor = '#86efac';
    formError.style.color = '#16a34a';
  } else {
    errorIcon.textContent = '⚠️';
    formError.style.background = '#fef2f2';
    formError.style.borderColor = '#fecaca';
    formError.style.color = '#dc2626';
  }

  formError.hidden = false;
}

// ===================================
// Keyboard Navigation Enhancements
// ===================================

/**
 * Handle keyboard navigation
 * @param {KeyboardEvent} event - Keyboard event
 */
function handleKeyboardNavigation(event) {
  // Escape key to close details/expandables
  if (event.key === 'Escape') {
    const openDetails = document.querySelector('details[open]');
    if (openDetails) {
      openDetails.removeAttribute('open');
      announceToScreenReader('ปิดความช่วยเหลือ');
    }
  }

  // Enter key on checkbox labels
  if (event.key === 'Enter' && event.target.classList.contains('checkbox-label')) {
    const checkbox = document.getElementById(event.target.getAttribute('for'));
    if (checkbox) {
      checkbox.checked = !checkbox.checked;
      checkbox.dispatchEvent(new Event('change', { bubbles: true }));
    }
  }
}

/**
 * Manage focus for better accessibility
 */
function manageFocus() {
  const form = document.getElementById('login-form');

  // Store first and last focusable elements for focus trapping (if needed)
  const focusableElements = form.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );

  if (focusableElements.length > 0) {
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    // Add focus indicators
    focusableElements.forEach(element => {
      element.addEventListener('focus', () => {
        element.classList.add('focused');
      });

      element.addEventListener('blur', () => {
        element.classList.remove('focused');
      });
    });
  }
}

// ===================================
// Accessibility Enhancements
// ===================================

/**
 * Add ARIA live regions for dynamic content
 */
function setupLiveRegions() {
  // Error messages already have aria-live attributes in HTML
  // This function ensures they're properly configured

  const errorMessages = document.querySelectorAll('.error-message, .form-error');
  errorMessages.forEach(msg => {
    if (!msg.getAttribute('aria-live')) {
      msg.setAttribute('aria-live', 'polite');
    }
  });
}

/**
 * Setup form field descriptions for screen readers
 */
function setupFieldDescriptions() {
  const formFields = document.querySelectorAll('.form-input');
  formFields.forEach(field => {
    const helpText = document.getElementById(`${field.id}-help`);
    const errorText = document.getElementById(`${field.id}-error`);

    if (helpText && !field.getAttribute('aria-describedby')) {
      let describedBy = field.id + '-help';
      if (errorText) {
        describedBy += ' ' + field.id + '-error';
      }
      field.setAttribute('aria-describedby', describedBy);
    }
  });
}

/**
 * Enhance form labels for better screen reader experience
 */
function enhanceFormLabels() {
  const formGroups = document.querySelectorAll('.form-group');
  formGroups.forEach(group => {
    const input = group.querySelector('.form-input');
    const label = group.querySelector('.form-label');

    if (input && label) {
      // Ensure label is properly associated
      if (!label.getAttribute('for')) {
        label.setAttribute('for', input.id);
      }

      // Add required indicator to label if needed
      if (input.required && !label.querySelector('.required-mark')) {
        const requiredMark = document.createElement('span');
        requiredMark.className = 'required-mark';
        requiredMark.textContent = '*';
        requiredMark.setAttribute('aria-hidden', 'true');
        label.appendChild(requiredMark);
      }
    }
  });
}

// ===================================
// Reduced Motion Support
// ===================================

/**
 * Apply reduced motion preferences
 */
function applyReducedMotion() {
  if (prefersReducedMotion()) {
    // Disable or reduce animations
    document.documentElement.style.setProperty('--transition-fast', '0ms');
    document.documentElement.style.setProperty('--transition-base', '0ms');
    document.documentElement.style.setProperty('--transition-slow', '0ms');

    // Disable hover effects that might be distracting
    const style = document.createElement('style');
    style.textContent = `
      *:hover {
        transform: none !important;
      }
      .submit-btn:hover {
        transform: none !important;
      }
    `;
    document.head.appendChild(style);
  }
}

// Listen for changes in reduced motion preference
window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', () => {
  applyReducedMotion();
});

// ===================================
// Form Auto-fill Detection
// ===================================

/**
 * Handle browser auto-fill events for better UX
 */
function handleAutofill() {
  const inputs = document.querySelectorAll('.form-input');

  inputs.forEach(input => {
    // Detect when browser autofills the field
    const detectAutofill = () => {
      setTimeout(() => {
        if (input.value) {
          input.classList.add('autofilled');
          validateField(input);
        }
      }, 100);
    };

    input.addEventListener('change', detectAutofill);
    input.addEventListener('input', detectAutofill);
    input.addEventListener('blur', detectAutofill);
  });
}

// ===================================
// Error Recovery
// ===================================

/**
 * Setup error recovery mechanisms
 */
function setupErrorRecovery() {
  const form = document.getElementById('login-form');

  // Clear errors on input
  const inputs = form.querySelectorAll('.form-input');
  inputs.forEach(input => {
    const clearError = () => {
      if (input.getAttribute('aria-invalid') === 'true') {
        validateField(input);
      }
    };

    input.addEventListener('input', debounce(clearError, 300));
    input.addEventListener('change', clearError);
  });

  // Clear form error when user starts typing
  form.addEventListener('input', () => {
    const formError = document.getElementById('form-error');
    if (formError && !formError.hidden) {
      formError.hidden = true;
    }
  });
}

// ===================================
// Initialize Everything
// ===================================

/**
 * Initialize all accessibility features and event listeners
 */
function initialize() {
  // Wait for DOM to be fully loaded
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
}

/**
 * Internal initialization function
 */
function init() {
  console.log('🚀 Initializing login page with accessibility features...');

  // Setup form validation
  const form = document.getElementById('login-form');
  if (form) {
    form.addEventListener('submit', handleFormSubmit);

    // Real-time validation on blur
    const inputs = form.querySelectorAll('.form-input');
    inputs.forEach(input => {
      input.addEventListener('blur', () => validateField(input));
    });
  }

  // Setup password toggle
  const togglePasswordBtn = document.getElementById('toggle-password');
  if (togglePasswordBtn) {
    togglePasswordBtn.addEventListener('click', togglePasswordVisibility);
  }

  // Setup keyboard navigation
  document.addEventListener('keydown', handleKeyboardNavigation);

  // Setup focus management
  manageFocus();

  // Setup accessibility enhancements
  setupLiveRegions();
  setupFieldDescriptions();
  enhanceFormLabels();

  // Apply reduced motion
  applyReducedMotion();

  // Handle auto-fill
  handleAutofill();

  // Setup error recovery
  setupErrorRecovery();

  // Announce page load to screen readers
  setTimeout(() => {
    announceToScreenReader('หน้าเข้าสู่ระบบ กรุณากรอกข้อมูลเพื่อเข้าสู่ระบบ');
  }, 500);

  console.log('✅ Login page accessibility features initialized successfully');
}

// Start initialization
initialize();

// ===================================
// Export for testing (if needed)
// ===================================
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    validateField,
    validateForm,
    togglePasswordVisibility,
    handleFormSubmit,
    announceToScreenReader,
    prefersReducedMotion
  };
}

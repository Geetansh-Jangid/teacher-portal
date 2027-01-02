const INTERACTIVE_SELECTOR = [
  '.ql-btn-primary',
  '.ql-btn-secondary',
  '.ql-icon-btn',
  '.ql-filter-pill',
  '.ql-nav-item',
  '.ql-checkbox',
  '.ql-ripple',
].join(',');

let initialized = false;

export function initM3Physics() {
  if (initialized || typeof document === 'undefined') return;
  initialized = true;

  document.addEventListener(
    'pointerdown',
    (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const target = e.target.closest?.(INTERACTIVE_SELECTOR);
      if (!target || target.disabled || target.getAttribute('aria-disabled') === 'true') {
        return;
      }

      // Brief press bounce even on fast taps
      target.setAttribute('data-press', 'true');
      window.setTimeout(() => {
        target.removeAttribute('data-press');
      }, 170);
    },
    { passive: true }
  );
}

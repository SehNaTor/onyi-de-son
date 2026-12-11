export function initLenis(options = {}) {
  if (typeof window === 'undefined') return null;

  if (window.lenis) {
    return window.lenis;
  }

  // Respect user's reduced-motion preference
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion || typeof window.Lenis !== 'function') {
    return null;
  }

  const lenis = new window.Lenis({
    duration: 1.1,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    orientation: 'vertical',
    gestureOrientation: 'vertical',
    smoothWheel: true,
    wheelMultiplier: 1,
    // Keep native hardware-composited touch scrolling on mobile to avoid drag and frame skips
    syncTouch: false,
    infinite: false,
    prevent: (node) => Boolean(
      node.closest('.nav__mobile-menu, .reviews-section__viewport, .reviews-modal, [data-lenis-prevent]')
    ),
    ...options
  });

  window.lenis = lenis;

  function raf(time) {
    lenis.raf(time);
    requestAnimationFrame(raf);
  }

  requestAnimationFrame(raf);

  return lenis;
}

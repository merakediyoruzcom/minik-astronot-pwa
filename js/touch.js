// iPad Safari touch protections:
// - Disable pinch-zoom (two-finger zoom)
// - Disable double-tap zoom
// - Disable long-press context menu
// - Keep held buttons active even if finger drifts slightly (pointer capture)

export function initTouchProtections() {
  // Block iOS Safari gesture zoom
  const block = (e) => e.preventDefault();
  document.addEventListener('gesturestart', block, { passive: false });
  document.addEventListener('gesturechange', block, { passive: false });
  document.addEventListener('gestureend', block, { passive: false });

  // Block multi-touch pinch zoom on touchmove
  document.addEventListener(
    'touchmove',
    (e) => {
      if (e.touches && e.touches.length > 1) {
        e.preventDefault();
      }
    },
    { passive: false }
  );

  // Block double-tap zoom
  let lastTouchEnd = 0;
  document.addEventListener(
    'touchend',
    (e) => {
      const now = Date.now();
      if (now - lastTouchEnd <= 320) {
        e.preventDefault();
      }
      lastTouchEnd = now;
    },
    { passive: false }
  );

  // Block long-press context menu
  document.addEventListener('contextmenu', (e) => {
    e.preventDefault();
  });
}

// Hold-for-N-seconds helper using pointer capture so slight finger slide never cancels the hold
export function bindHoldButton(el, { durationMs = 3000, onProgress, onComplete }) {
  let rafId = 0;
  let startTime = 0;
  let activePointerId = null;

  const reset = () => {
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
    startTime = 0;
    activePointerId = null;
    onProgress?.(0);
  };

  const tick = (now) => {
    if (activePointerId === null) return;
    const elapsed = now - startTime;
    const ratio = Math.min(1, elapsed / durationMs);
    onProgress?.(ratio);
    if (ratio >= 1) {
      reset();
      onComplete?.();
      return;
    }
    rafId = requestAnimationFrame(tick);
  };

  el.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (activePointerId !== null) return;
    activePointerId = e.pointerId;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // Fallback if capture is unsupported
    }
    startTime = performance.now();
    rafId = requestAnimationFrame(tick);
  });

  const endHold = (e) => {
    if (activePointerId === null || e.pointerId !== activePointerId) return;
    try {
      if (el.hasPointerCapture?.(e.pointerId)) {
        el.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
    reset();
  };

  el.addEventListener('pointerup', endHold);
  el.addEventListener('pointercancel', endHold);
}

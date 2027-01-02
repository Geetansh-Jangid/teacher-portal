const rectCache = new WeakMap();
let rafId = 0;
let pendingTarget = null;
let pendingX = 0;
let pendingY = 0;

function flush() {
  rafId = 0;
  if (!pendingTarget) return;
  pendingTarget.style.setProperty('--mx', `${pendingX}px`);
  pendingTarget.style.setProperty('--my', `${pendingY}px`);
  pendingTarget = null;
}

export function updateReveal(e) {
  if (e.pointerType && e.pointerType !== 'mouse') return;

  const el = e.currentTarget;
  const now = performance.now();
  let entry = rectCache.get(el);
  if (!entry || now - entry.ts > 350) {
    entry = { rect: el.getBoundingClientRect(), ts: now };
    rectCache.set(el, entry);
  }

  pendingTarget = el;
  pendingX = e.clientX - entry.rect.left;
  pendingY = e.clientY - entry.rect.top;

  if (!rafId) {
    rafId = requestAnimationFrame(flush);
  }
}

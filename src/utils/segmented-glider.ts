// Lightweight damped sliding pill indicator for segmented controls (Apple HIG / Linear feel).
// Works with any container holding buttons with [aria-pressed="true"].
export function attachSegmentedGlider(container: HTMLElement | null): (() => void) | undefined {
 if (!container) return undefined;
 const glider = document.createElement('span');
 glider.className = 'segmented-glider';
 glider.setAttribute('aria-hidden', 'true');
 container.prepend(glider);

 const reduced = matchMedia('(prefers-reduced-motion: reduce)');
 let initialized = false;

 const sync = (animate = true) => {
  const active = container.querySelector<HTMLElement>('button[aria-pressed="true"]');
  if (!active || active.offsetParent === null) {
   glider.style.opacity = '0';
   return;
  }
  const containerRect = container.getBoundingClientRect();
  const rect = active.getBoundingClientRect();
  const x = rect.left - containerRect.left - container.clientLeft;
  const y = rect.top - containerRect.top - container.clientTop;
  if (!initialized || !animate || reduced.matches) {
   glider.style.transition = 'none';
  } else {
   glider.style.transition = '';
  }
  glider.style.opacity = '1';
  glider.style.width = `${rect.width}px`;
  glider.style.height = `${rect.height}px`;
  glider.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  if (!initialized) {
   // Force reflow so subsequent clicks animate cleanly from the initial position.
   void glider.offsetWidth;
   glider.style.transition = '';
   container.dataset.gliderReady = 'true';
   initialized = true;
  }
 };

 requestAnimationFrame(() => sync(false));
 document.fonts?.ready?.then(() => sync(false));
 if (typeof ResizeObserver !== 'undefined') {
  new ResizeObserver(() => sync(false)).observe(container);
 } else {
  globalThis.addEventListener('resize', () => sync(false), { passive: true });
 }
 return () => sync(true);
}

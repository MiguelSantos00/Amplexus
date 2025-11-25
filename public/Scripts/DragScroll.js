// DragScroll.js
// Pointer-based drag-to-scroll for elements with class .CarrosselScroll
// - supports mouse and touch (Pointer Events)
// - converts vertical wheel to horizontal when carousel can scroll; lets page scroll at edges

document.addEventListener('DOMContentLoaded', () => {
  const carousels = document.querySelectorAll('.CarrosselScroll');
  if (!carousels.length) return;

  carousels.forEach(carousel => {
    let isDown = false;
    let startX = 0;
    let scrollLeft = 0;

    // pointerdown captures both mouse and touch
    carousel.addEventListener('pointerdown', (e) => {
      isDown = true;
      carousel.setPointerCapture(e.pointerId);
      startX = e.clientX;
      scrollLeft = carousel.scrollLeft;
      carousel.classList.add('dragging');
    });

    carousel.addEventListener('pointermove', (e) => {
      if (!isDown) return;
      const x = e.clientX;
      const walk = (startX - x);
      carousel.scrollLeft = scrollLeft + walk;
    });

    ['pointerup', 'pointercancel', 'pointerleave'].forEach(ev => {
      carousel.addEventListener(ev, (e) => {
        isDown = false;
        try { carousel.releasePointerCapture(e.pointerId); } catch (_) {}
        carousel.classList.remove('dragging');
      });
    });

    // wheel handling: convert vertical wheel to horizontal scroll, but only when
    // the carousel can scroll further in that direction. Otherwise let the
    // event bubble so the page can scroll vertically.
    carousel.addEventListener('wheel', (e) => {
      if (Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return; // mostly horizontal wheel

      const maxScroll = carousel.scrollWidth - carousel.clientWidth;
      const atStart = carousel.scrollLeft <= 0;
      const atEnd = carousel.scrollLeft >= Math.max(0, maxScroll - 1);
      const goingLeft = e.deltaY < 0;
      const goingRight = e.deltaY > 0;

      if ((goingLeft && atStart) || (goingRight && atEnd)) {
        // allow page to scroll
        return;
      }

      // otherwise intercept and scroll horizontally
      e.preventDefault();
      carousel.scrollLeft = Math.max(0, Math.min(maxScroll, carousel.scrollLeft + e.deltaY));
    }, { passive: false });
  });
});

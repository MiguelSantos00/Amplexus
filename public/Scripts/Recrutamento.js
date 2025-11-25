// Recrutamento.js
// Handles opening and submitting the recruitment modal form
document.addEventListener('DOMContentLoaded', () => {
  const openBtn = document.getElementById('open-recruit');
  const modal = document.getElementById('recruit-modal');
  const closeBtn = document.getElementById('recruit-close');
  const cancelBtn = document.getElementById('recruit-cancel');
  const form = document.getElementById('recruit-form');
  const feedback = document.getElementById('recruit-feedback');

  function openModal() {
    if (!modal) return;
    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.classList.add('recruit-open');
    // focus first input for accessibility
    const first = modal.querySelector('input, textarea, button');
    if (first) first.focus();
  }

  function closeModal() {
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('recruit-open');
    // restore focus to open button
    if (openBtn) openBtn.focus();
  }

  if (openBtn) openBtn.addEventListener('click', openModal);
  if (closeBtn) closeBtn.addEventListener('click', closeModal);
  if (cancelBtn) cancelBtn.addEventListener('click', closeModal);

  // click outside panel closes modal
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });
  }

  // escape key closes modal
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && modal.classList.contains('open')) {
      closeModal();
    }
  });

  // simple client-side validation: allow native submit when valid
  if (form) {
    form.addEventListener('submit', (e) => {
      const fd = new FormData(form);
      const nome = (fd.get('nome') || '').toString().trim();
      const email = (fd.get('email') || '').toString().trim();

      if (!nome || !email) {
        e.preventDefault();
        if (feedback) {
          feedback.textContent = 'Por favor preencha os campos obrigatórios (nome e email).';
          feedback.style.color = '#b91c1c';
        }
        return;
      }

      // let the browser submit the form (multipart/form-data) to /apply
      // optionally show a small feedback message while submitting
      if (feedback) {
        feedback.textContent = 'A enviar candidatura...';
        feedback.style.color = '#0b6623';
      }
      // do not call e.preventDefault();
    });
  }
});

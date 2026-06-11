/**
 * O CELEIRO — Script Principal
 * Versão: 1.0
 */

'use strict';

/* ── Utilitários ── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

/* ── DOM Ready ── */
document.addEventListener('DOMContentLoaded', () => {
  initNavbar();
  initScrollAnimations();
  initGallery();
  initSmoothScroll();
  markActiveNav();
});

/* ═══════════════════════════════════════
   NAVBAR — toggle mobile + sticky shadow
════════════════════════════════════════ */
function initNavbar() {
  const toggle = $('#nav-toggle');
  const menu   = $('#nav-menu');

  if (!toggle || !menu) return;

  toggle.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    toggle.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', open);
    document.body.style.overflow = open ? 'hidden' : '';
  });

  // Fecha ao clicar em link
  $$('.nav-link', menu).forEach(link => {
    link.addEventListener('click', () => {
      menu.classList.remove('open');
      toggle.classList.remove('open');
      toggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    });
  });

  // Fecha ao clicar fora
  document.addEventListener('click', e => {
    if (menu.classList.contains('open') && !menu.contains(e.target) && !toggle.contains(e.target)) {
      menu.classList.remove('open');
      toggle.classList.remove('open');
      document.body.style.overflow = '';
    }
  });
}

/* ═══════════════════════════════════════
   SCROLL ANIMATIONS — IntersectionObserver
════════════════════════════════════════ */
function initScrollAnimations() {
  if (!('IntersectionObserver' in window)) {
    $$('.fade-in').forEach(el => el.classList.add('visible'));
    return;
  }

  const obs = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  $$('.fade-in').forEach(el => obs.observe(el));
}

/* ═══════════════════════════════════════
   GALLERY — Lightbox
════════════════════════════════════════ */
function initGallery() {
  const lightbox = $('#lightbox');
  if (!lightbox) return;

  const lbImg   = lightbox.querySelector('img');
  const lbClose = lightbox.querySelector('.lightbox-close');

  $$('.galeria-item').forEach(item => {
    item.addEventListener('click', () => {
      const src = item.querySelector('img')?.src;
      if (!src) return;
      lbImg.src = src;
      lightbox.classList.add('active');
      document.body.style.overflow = 'hidden';
    });
  });

  function closeLightbox() {
    lightbox.classList.remove('active');
    document.body.style.overflow = '';
    setTimeout(() => { lbImg.src = ''; }, 300);
  }

  lbClose?.addEventListener('click', closeLightbox);
  lightbox.addEventListener('click', e => { if (e.target === lightbox) closeLightbox(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeLightbox(); });
}

/* ═══════════════════════════════════════
   SMOOTH SCROLL para âncoras
════════════════════════════════════════ */
function initSmoothScroll() {
  $$('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
      const target = $(a.getAttribute('href'));
      if (!target) return;
      e.preventDefault();
      const offset = 80;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });
}

/* ═══════════════════════════════════════
   MARCA LINK ATIVO no menu
════════════════════════════════════════ */
function markActiveNav() {
  const path = window.location.pathname.split('/').pop() || 'index.php';
  $$('.nav-link').forEach(link => {
    const href = link.getAttribute('href')?.split('/').pop() || '';
    if (href === path || (path === '' && href === 'index.php')) {
      link.classList.add('active');
    }
  });
}

/* ═══════════════════════════════════════
   FORMULÁRIO DE CONTATO — validação + AJAX
════════════════════════════════════════ */
const contactForm = $('#contact-form');
if (contactForm) {
  contactForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const btn     = contactForm.querySelector('button[type="submit"]');
    const success = $('#form-success');
    const error   = $('#form-error');

    if (!validateForm(contactForm)) return;

    btn.disabled = true;
    btn.textContent = 'Enviando...';

    try {
      const res  = await fetch('includes/send_mail.php', {
        method: 'POST',
        body: new FormData(contactForm),
      });
      const data = await res.json();

      if (data.status === 'ok') {
        success.style.display = 'block';
        error.style.display   = 'none';
        contactForm.reset();
      } else {
        throw new Error(data.message || 'Erro ao enviar');
      }
    } catch (err) {
      error.style.display   = 'block';
      success.style.display = 'none';
      error.textContent = err.message || 'Não foi possível enviar. Tente novamente.';
    } finally {
      btn.disabled    = false;
      btn.textContent = 'Enviar Mensagem';
    }
  });
}

function validateForm(form) {
  let valid = true;
  const required = form.querySelectorAll('[required]');

  required.forEach(field => {
    field.style.borderColor = '';
    if (!field.value.trim()) {
      field.style.borderColor = '#ef4444';
      valid = false;
    }
  });

  const email = form.querySelector('[type="email"]');
  if (email && email.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value)) {
    email.style.borderColor = '#ef4444';
    valid = false;
  }

  return valid;
}

/* ═══════════════════════════════════════
   FILTRO DE PRODUTOS (produtos.php)
════════════════════════════════════════ */
$$('.filter-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    $$('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    const cat = btn.dataset.filter;
    $$('.produto-card-wrap').forEach(card => {
      const match = cat === 'all' || card.dataset.cat === cat;
      card.style.display = match ? '' : 'none';
    });
  });
});

/* ═══════════════════════════════════════
   CONTADOR DE ANOS (animação)
════════════════════════════════════════ */
function animateCounter(el, target, duration = 1800) {
  let start = null;
  const step = timestamp => {
    if (!start) start = timestamp;
    const progress = Math.min((timestamp - start) / duration, 1);
    el.textContent = Math.floor(progress * target) + (el.dataset.suffix || '');
    if (progress < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const counters = $$('[data-counter]');
if (counters.length) {
  const obs = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        animateCounter(entry.target, parseInt(entry.target.dataset.counter));
        obs.unobserve(entry.target);
      }
    });
  }, { threshold: 0.5 });
  counters.forEach(c => obs.observe(c));
}
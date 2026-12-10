(() => {
  'use strict';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const header = document.querySelector('.site-header');
  const menuButton = document.querySelector('.menu-toggle');
  const mobileMenu = document.querySelector('#mobile-menu');
  const booking = document.querySelector('#booking-dialog');
  const photoDialog = document.querySelector('#photo-dialog');
  const serviceSelect = document.querySelector('#visit-service');

  const closeMenu = () => {
    menuButton.setAttribute('aria-expanded', 'false');
    menuButton.setAttribute('aria-label', 'Open navigation');
    mobileMenu.hidden = true;
  };
  menuButton.addEventListener('click', () => {
    const expanded = menuButton.getAttribute('aria-expanded') !== 'true';
    menuButton.setAttribute('aria-expanded', String(expanded));
    menuButton.setAttribute('aria-label', expanded ? 'Close navigation' : 'Open navigation');
    mobileMenu.hidden = !expanded;
  });
  mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !mobileMenu.hidden) { closeMenu(); menuButton.focus(); }
  });
  window.matchMedia('(min-width: 851px)').addEventListener('change', event => { if (event.matches) closeMenu(); });
  const updateHeader = () => header.classList.toggle('scrolled', window.scrollY > 12);
  window.addEventListener('scroll', updateHeader, { passive: true });
  updateHeader();
  document.querySelector('#year').textContent = new Intl.DateTimeFormat('en', { year: 'numeric', timeZone: 'Asia/Manila' }).format(new Date());


  const lead = document.querySelector('#lead-form');
  const verify = document.querySelector('#verify-form');
  const status = document.querySelector('#lead-status');
  const api = document.querySelector('meta[name="enquiry-api"]')?.content;
  let challenge;
  function resetEnquiry() {
    challenge = null;
    verify.reset();
    verify.hidden = true;
    lead.hidden = false;
    status.textContent = api ? 'Verify your mobile number before requesting a time.' : 'Demo only. Use sample details. No SMS is sent or appointment reserved.';
  }
  if (api) document.querySelector('#continue').textContent = 'Send SMS code';
  document.querySelector('#edit-enquiry').onclick = resetEnquiry;
  async function post(action, data) {
    const response = await fetch(api + '/' + action, { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify(data) });
    if (!response.ok) throw new Error('Request unsuccessful. Please check your details or try again later.');
    return response.json();
  }
  lead.onsubmit = async event => {
    event.preventDefault();
    const button = lead.querySelector('button');
    button.disabled = true;
    try {
      const data = Object.fromEntries(new FormData(lead));
      challenge = api ? (await post('start', data)).challenge : 'demo';
      if (!challenge) throw new Error('Verification could not start.');
      lead.hidden = true;
      verify.hidden = false;
      status.textContent = api ? 'Enter the six-digit code sent to your mobile.' : 'Preview code: 123456. This simulates verification only.';
      document.querySelector('#otp').focus();
    } catch (error) { status.textContent = error.message; }
    finally { button.disabled = false; }
  };
  verify.onsubmit = async event => {
    event.preventDefault();
    const button = verify.querySelector('button');
    button.disabled = true;
    try {
      const code = document.querySelector('#otp').value;
      if (api) await post('confirm', { challenge, code });
      else if (code !== '123456') throw new Error('For this preview, enter 123456.');
      verify.hidden = true;
      lead.reset();
      verify.reset();
      status.textContent = api ? 'Number verified. Your appointment request has been received.' : 'Demo complete. With the clinic connected, a verified request would now go to the CRM and scheduling workflow.';
    } catch (error) { status.textContent = error.message; }
    finally { button.disabled = false; }
  };

  document.querySelectorAll('[data-book]').forEach(trigger => {
    trigger.addEventListener('click', event => {
      if (typeof booking.showModal !== 'function') return;
      event.preventDefault();
      serviceSelect.value = trigger.dataset.service || '';
      resetEnquiry();
      closeMenu();
      booking.showModal();
    });
  });
  document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => button.closest('dialog').close()));
  [booking, photoDialog].forEach(dialog => dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close();
  }));
  document.querySelectorAll('[data-photo]').forEach(button => button.addEventListener('click', () => {
    const image = document.querySelector('#enlarged-photo');
    image.src = button.dataset.photo;
    image.alt = button.querySelector('img').alt;
    document.querySelector('#photo-caption').textContent = button.dataset.caption;
    photoDialog.showModal();
  }));

  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    document.documentElement.classList.add('js-ready');
    const revealObserver = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) { entry.target.classList.add('visible'); revealObserver.unobserve(entry.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -18px 0px' });
    document.querySelectorAll('.reveal, .care-card').forEach(element => revealObserver.observe(element));
    reduceMotion.addEventListener('change', event => {
      if (event.matches) { document.documentElement.classList.remove('js-ready'); revealObserver.disconnect(); }
    });
  }
})();


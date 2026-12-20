'use strict';
const one = (selector, root = document) => root.querySelector(selector);
const many = (selector, root = document) => [...root.querySelectorAll(selector)];
document.documentElement.classList.add('js');

const menu = one('#nav');
const toggle = one('#toggle');
function setMenu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('open', open);
}
toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
menu.addEventListener('click', () => setMenu(false));
document.addEventListener('click', e => {
  if (!e.target.closest('header')) setMenu(false);
});
document.addEventListener('focusin', e => {
  if (!e.target.closest('header')) setMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    toggle.focus();
  }
});

const gallery = one('.gallery');
const shots = many('.shot');
let current = 0;
const subject = one('#subject');
function chooseSubject(id) {
  if (!subject || subject.disabled) return;
  subject.value = id;
  subject.dispatchEvent(new Event('change'));
  one('#status').textContent = '';
}
function movePhoto(delta) {
  current = (current + delta + shots.length) % shots.length;
  shots.forEach((shot, n) => { shot.hidden = n !== current; });
  chooseSubject(shots[current].dataset.course);
}
if (gallery) {
  one('.switch', gallery).hidden = false;
  many('.switch button', gallery).forEach((button, i) => {
    button.addEventListener('click', () => movePhoto(i ? 1 : -1));
  });
  let start;
  gallery.addEventListener('touchstart', e => { start = e.touches[0]; }, {passive:true});
  gallery.addEventListener('touchend', e => {
    if (!start) return;
    const dx = e.changedTouches[0].clientX - start.clientX;
    const dy = e.changedTouches[0].clientY - start.clientY;
    if (Math.abs(dx) > Math.max(50, Math.abs(dy))) movePhoto(dx < 0 ? 1 : -1);
    start = null;
  }, {passive:true});
}

if (gallery) {
  function restoreCourse() {
    const index = shots.findIndex(shot => location.hash === '#' + shot.dataset.course);
    if (index >= 0) movePhoto(index - current);
  }
  restoreCourse();
  window.addEventListener('hashchange',restoreCourse);
  one('.pitch .outline').addEventListener('click', () => chooseSubject(shots[current].dataset.course));
}

const form = one('#request');
if (form) {
  const button = one('[type="submit"]', form);
  const status = one('#status');
  const message = one('#message');
  const email = one('#email');
  function placeholder() {
    message.placeholder = subject.value === 'firma'
      ? 'Ile osób chcesz przeszkolić, na jakim urządzeniu i w jakiej miejscowości?'
      : 'W które dni możesz przyjechać?';
  }
  form.addEventListener('input', () => { if (!button.disabled) status.textContent = ''; });
  subject.addEventListener('change', placeholder);
  many('[data-subject]').forEach(a => a.addEventListener('click', () => {
    chooseSubject(a.dataset.subject);
  }));
  form.addEventListener('submit', async e => {
    e.preventDefault();
    if (button.disabled || form.elements.website.value || !form.reportValidity()) return;
    const topic = subject.selectedOptions[0].textContent;
    const body = JSON.stringify({
      email: form.dataset.recipient,
      form: {
        title: 'OSK DACAR | Zapytanie o szkolenie',
        data: [['name',topic],['email',email.value.trim()],
          ['message',message.value.trim() || 'Proszę o kontakt w sprawie terminu i ceny kursu.']]
      }
    });
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 16000);
    status.classList.remove('error');
    status.textContent = 'Wysyłamy zapytanie…';
    button.disabled = subject.disabled = email.readOnly = message.readOnly = true;
    try {
      const response = await fetch('https://formoid.net/api/push', {
        method:'POST', body, credentials:'omit', referrerPolicy:'strict-origin', signal:abort.signal
      });
      if (!response.ok) throw new Error();
      const data = await response.json();
      if (data.error || !data.response) throw new Error();
      email.value = message.value = '';
      status.textContent = 'Dziękujemy! Zapytanie wysłane. Odpowiemy na podany adres e-mail.';
    } catch {
      status.classList.add('error');
      status.textContent = 'Nie udało się potwierdzić wysyłki. Spróbuj ponownie, zadzwoń pod numer 513 071 904 lub napisz na szkolenia@oskdacar.com.';
    } finally {
      clearTimeout(timer);
      button.disabled = subject.disabled = email.readOnly = message.readOnly = false;
    }
  });
  form.hidden = false;
}

const consentBox = one('#cookies');
const settings = one('#manage');
const storageKey = 'dacar.adChoice';
function getChoice() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (saved && Date.now() < saved.until) return saved.choice;
  } catch {}
  return null;
}
function ads() {
  if (one('#google-ads')) return;
  const tag = 'AW-11197832075';
  window.dataLayer = window.dataLayer || [];
  function gtag(){ window.dataLayer.push(arguments); }
  gtag('consent','default',{ad_storage:'granted',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'denied'});
  gtag('js', new Date());
  gtag('config', tag, {allow_ad_personalization_signals:false});
  const script = document.createElement('script');
  script.id = 'google-ads';
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + tag;
  document.head.append(script);
}
const saved = getChoice();
if (saved === 'yes') ads();
consentBox.hidden = !!saved;
settings.hidden = false;
settings.addEventListener('click', () => {
  consentBox.classList.add('open');
  consentBox.hidden = false;
  one('button', consentBox).focus({preventScroll:true});
});
many('[data-consent]').forEach(b => b.addEventListener('click', () => {
  const choice = b.dataset.consent;
  try { localStorage.setItem(storageKey, JSON.stringify({choice,until:Date.now()+180*86400000})); } catch {}
  consentBox.hidden = true;
  if (choice === 'yes') ads();
  else if (one('#google-ads')) location.reload();
  if (consentBox.classList.contains('open')) settings.focus({preventScroll:true});
}));

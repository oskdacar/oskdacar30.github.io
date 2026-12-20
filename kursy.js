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
function movePhoto(delta) {
  const i = (current + delta + shots.length) % shots.length;
  pickCourse(i);
  if (tabs.some(tab => location.hash === '#' + tab.dataset.tab)) {
    history.replaceState(null, '', '#' + tabs[i].dataset.tab);
  }
}
function showPhoto(i) {
  if (!gallery) return;
  current = (i + shots.length) % shots.length;
  shots.forEach((shot, n) => { shot.hidden = n !== current; });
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
const tabs = many('[data-tab]');
const subject = one('#subject');
function pickCourse(i, scroll = false, explicit = true) {
  tabs.forEach((tab, n) => {
    const active = i === n;
    tab.tabIndex = active ? 0 : -1;
    tab.setAttribute('aria-selected', String(active));
    document.getElementById(tab.dataset.tab).hidden = !active;
  });
  if (scroll) one('#kursy').scrollIntoView();
  if (explicit && subject && !subject.disabled) {
    subject.value = tabs[i].dataset.tab;
    subject.dispatchEvent(new Event('change'));
    one('#status').textContent = '';
  }
  showPhoto(i);
}
if (tabs.length) {
  const group = one('.choices');
  group.setAttribute('role','tablist');
  group.setAttribute('aria-label','Rodzaj szkolenia');
  tabs.forEach((tab, i) => {
    const id = tab.dataset.tab;
    const panel = document.getElementById(id);
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', id);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', tab.id);
    panel.tabIndex = 0;
    tab.addEventListener('click', e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
      e.preventDefault();
      pickCourse(i, true);
      history.replaceState(null, '', '#' + id);
    });
    tab.addEventListener('keydown', e => {
      if (e.key === ' ') { e.preventDefault(); tab.click(); return; }
      const n = {ArrowLeft:i-1, ArrowRight:i+1, Home:0, End:tabs.length-1}[e.key];
      if (n === undefined) return;
      e.preventDefault();
      const next = tabs[(n + tabs.length) % tabs.length];
      next.focus({preventScroll:true});
      next.click();
    });
  });
  const selected = () => tabs.findIndex(tab => '#' + tab.dataset.tab === location.hash);
  pickCourse(Math.max(0,selected()), false, selected() >= 0);
  function restoreCourse() {
    if (selected() !== -1) pickCourse(selected(), true);
  }
  window.addEventListener('hashchange',restoreCourse);
  window.addEventListener('load',restoreCourse, {once:true});
  one('.down').addEventListener('click', () => pickCourse(current, false));
}

many('.quiz').forEach(quiz => {
  const answers = many('.answer', quiz);
  const reset = one('.reset', quiz);
  const note = one('.feedback p', quiz);
  const summary = one('b', note);
  quiz.hidden = false;
  answers.forEach(answer => answer.addEventListener('click', () => {
    const keyboard = answer.matches(':focus-visible');
    const right = answer.dataset.right === '1';
    const correct = answers.find(b => b.dataset.right === '1');
    const letter = one('span', correct).textContent;
    correct.classList.add('correct');
    if (!right) answer.classList.add('wrong');
    summary.textContent = right ? 'Dobra odpowiedź!' : 'Poprawna odpowiedź to ' + letter + '.';
    summary.classList.toggle('miss', !right);
    reset.hidden = note.hidden = false;
    answers.forEach(b => { b.disabled = true; });
    if (keyboard) reset.focus({preventScroll:true});
  }));
  reset.addEventListener('click', () => {
    answers.forEach(b => {
      b.disabled = false;
      b.classList.remove('correct','wrong');
    });
    reset.hidden = note.hidden = true;
    answers[0].focus({preventScroll:true});
  });
});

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
  const topInquiry = one('.pitch .outline');
  if (topInquiry) topInquiry.addEventListener('click', () => pickCourse(current));
  form.addEventListener('input', () => { if (!button.disabled) status.textContent = ''; });
  subject.addEventListener('change', placeholder);
  many('[data-subject]').forEach(a => a.addEventListener('click', () => {
    if (button.disabled) return;
    subject.value = a.dataset.subject;
    status.textContent = '';
    placeholder();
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

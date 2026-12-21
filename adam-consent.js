/*
 * adam-consent.js — موافقة صريحة على الشروط والخصوصية عند إنشاء الحساب،
 * وروابط الخصوصية والشروط والدعم أسفل الصفحة الرئيسية وشاشة الدخول.
 *
 * - مربع غير مُعلَّم مسبقًا فوق زر جوجل في شاشة «حساب جديد».
 * - زر «إنشاء الحساب» وزر جوجل لا يعملان قبل التعليم (اعتراض في مرحلة الالتقاط).
 * - وقت الموافقة ونسختها يُحفظان في localStorage تحت adam-terms-consent،
 *   ويقرؤهما app.js عند حفظ مستند العميل (termsConsentAt / termsVersion).
 * - النصوص تتبع لغة الصفحة (html[lang]) وتتغير معها.
 */
(function () {
  'use strict';
  var VERSION = '2026-12-20';
  var KEY = 'adam-terms-consent';

  var TXT = {
    ar: {
      consent: 'أوافق على {terms} و{privacy}، وأفهم أن ADAM يقدّم إرشادًا رياضيًا وغذائيًا وليس تشخيصًا طبيًا.',
      terms: 'الشروط',
      privacy: 'سياسة الخصوصية',
      support: 'الدعم',
      need: 'يرجى الموافقة على الشروط وسياسة الخصوصية أولًا.',
      login: 'باستخدامك ADAM فأنت توافق على {terms} و{privacy}.'
    },
    en: {
      consent: 'I agree to the {terms} and the {privacy}, and I understand ADAM gives fitness and nutrition guidance, not a medical diagnosis.',
      terms: 'Terms',
      privacy: 'Privacy Policy',
      support: 'Support',
      need: 'Please agree to the Terms and Privacy Policy first.',
      login: 'By using ADAM you agree to the {terms} and the {privacy}.'
    }
  };

  function lang() { return document.documentElement.lang === 'en' ? 'en' : 'ar'; }
  function t(k) { return TXT[lang()][k]; }

  function link(href, label) {
    var a = document.createElement('a');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = label;
    return a;
  }

  /* يبني جملة فيها {terms} و{privacy} كروابط حقيقية، بلا innerHTML */
  function fillSentence(el, key) {
    el.textContent = '';
    var parts = t(key).split(/(\{terms\}|\{privacy\})/);
    parts.forEach(function (p) {
      if (p === '{terms}') el.appendChild(link('terms.html', t('terms')));
      else if (p === '{privacy}') el.appendChild(link('privacy.html', t('privacy')));
      else if (p) el.appendChild(document.createTextNode(p));
    });
  }

  function saved() {
    try { var v = JSON.parse(localStorage.getItem(KEY) || 'null'); return v && v.v === VERSION ? v : null; }
    catch (e) { return null; }
  }
  function save(on) {
    try {
      if (on) localStorage.setItem(KEY, JSON.stringify({ at: new Date().toISOString(), v: VERSION }));
      else localStorage.removeItem(KEY);
    } catch (e) { /* وضع التصفح الخاص: نكمل بالمربع وحده */ }
  }

  var box, sentence, loginNote, footers = [];

  function buildSignup() {
    var screen = document.getElementById('signup-screen');
    if (!screen || document.getElementById('adam-consent-row')) return;
    var row = document.createElement('label');
    row.id = 'adam-consent-row';
    row.className = 'adam-consent-row';
    box = document.createElement('input');
    box.type = 'checkbox';
    box.id = 'adam-consent-box';
    box.checked = !!saved();
    sentence = document.createElement('span');
    row.appendChild(box);
    row.appendChild(sentence);
    var anchor = document.getElementById('signup-google-btn') || document.getElementById('signup-email');
    if (anchor) anchor.parentNode.insertBefore(row, anchor);
    else screen.appendChild(row);
    box.addEventListener('change', function () {
      save(box.checked);
      row.classList.remove('adam-consent-need');
      var msg = document.getElementById('signup-message');
      if (box.checked && msg && (msg.textContent === TXT.ar.need || msg.textContent === TXT.en.need)) msg.textContent = '';
    });

    function guard(e) {
      if (box.checked) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      row.classList.add('adam-consent-need');
      var msg = document.getElementById('signup-message');
      if (msg) msg.textContent = t('need');
      box.focus();
    }
    /* على مستوى المستند في مرحلة الالتقاط: يسبق أي مستمع على الزر نفسه */
    document.addEventListener('click', function (e) {
      var tgt = e.target && e.target.closest ? e.target.closest('#signup-btn, #signup-google-btn') : null;
      if (tgt) guard(e);
    }, true);
  }

  function buildLoginNote() {
    var screen = document.getElementById('login-screen');
    if (!screen || document.getElementById('adam-login-terms')) return;
    loginNote = document.createElement('p');
    loginNote.id = 'adam-login-terms';
    loginNote.className = 'adam-legal-note';
    screen.appendChild(loginNote);
  }

  function buildFooter(screenId) {
    var screen = document.getElementById(screenId);
    if (!screen || screen.querySelector('.adam-legal-footer')) return;
    var f = document.createElement('nav');
    f.className = 'adam-legal-footer';
    screen.appendChild(f);
    footers.push(f);
  }

  function render() {
    if (sentence) fillSentence(sentence, 'consent');
    if (loginNote) fillSentence(loginNote, 'login');
    footers.forEach(function (f) {
      f.textContent = '';
      f.setAttribute('aria-label', t('privacy'));
      f.appendChild(link('privacy.html', t('privacy')));
      f.appendChild(document.createTextNode(' · '));
      f.appendChild(link('terms.html', t('terms')));
      f.appendChild(document.createTextNode(' · '));
      f.appendChild(link('support.html', t('support')));
    });
  }

  function init() {
    buildSignup();
    buildLoginNote();
    buildFooter('welcome-screen');
    buildFooter('signup-screen');
    render();
    new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  }

  window.__adamConsent = {
    get: function () { return saved(); },
    version: VERSION
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

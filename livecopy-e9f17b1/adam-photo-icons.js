/*
 * ADAM — أيقونات أحمد المصممة مكان الأيقونات الخطية الثابتة في index.html.
 * الصور في icons-t/ (نفس icons/ بخلفية شفافة). كل عنصر هنا بيتبدّل أول SVG جواه
 * بصورة لها نفس الـclass، فالمقاس بيفضل زي ما هو. الأيقونات اللي بتتبني من app.js
 * بتتبدّل جوه iconSvg() نفسها.
 */
(function () {
  'use strict';
  var RULES = {
    '#notif-bell': 'notifications-bell',
    '#chat-inbox-back-btn': 'back-chevron',
    '#chat-back-btn': 'back-chevron',
    '#chat-more-btn': 'more',
    '#chat-new-btn': 'quick-add',
    '#chat-emoji-btn': 'emoji-picker',
    '#chat-attach-label': 'attach-paperclip',
    '#chat-mic-btn': 'record-voice',
    '#chat-send-btn': 'send',
    '#daily-report-refresh-btn': 'sleep-shifts',
    '.trial-ended-icon': 'trial-ended-hourglass',
    /* صور: اختيار صورة وإزالتها */
    'label.file-pick': 'camera',
    'button.delete[id$="remove-image"], #ob-photo-remove, #injury-scan-remove, #cp-photo-remove, #ph-photo-remove, #story-before-remove-image, #story-after-remove-image': 'remove-image',
    /* تبويبات العميل والمدرب */
    '#tab-training, #ctab-training': 'training-nav',
    '#tab-rehab, #ctab-rehab': 'tab-rehab',
    '#tab-physio, #ctab-physio': 'tab-physio',
    '#tab-nutrition, #ctab-nutrition': 'tab-nutrition',
    '#tab-consult, #ctab-consult': 'tab-consult',
    '#tab-injuries': 'tab-injuries',
    '#ctab-activity': 'activity-nav',
    '#ctab-classes': 'clients',
    '#ctab-store': 'store-nav',
    /* أزرار العميل العائمة */
    '#report-injury-btn': 'injury',
    '#view-team-btn': 'team',
    '#open-medlib-btn, #ph-open-medlib-btn, #seed-medlib-btn': 'medical-library',
    '#open-subscription-btn, #open-provider-subscription-btn': 'payment-card',
    '#open-chat-btn, #open-chat-inbox-btn, #open-chat-coach-btn': 'chat',
    '#open-calc-btn, #open-calc-coach-btn': 'calculator',
    '#open-progress-btn, #open-progress-coach-btn': 'progress',
    /* أدوات المدرب */
    '#open-print-coach-btn': 'print',
    '#open-plan-coach-btn': 'training-block-header-main-section',
    '#open-daysum-coach-btn, #open-adherence-btn': 'chart',
    '#quick-add-coach-btn': 'quick-add-client',
    '#open-classes-btn': 'clients',
    '#open-providers-btn': 'team',
    '#open-my-profile-btn': 'profile-nav',
    '#open-admin-panel-btn': 'settings-gear',
    '#open-clearance-btn': 'doctor-kit',
    '#open-library-btn, #rehab-library-btn': 'training-block-header-main-section',
    '#open-mylib-btn, #rehab-mylib-btn': 'my-library',
    '#save-day-template-btn': 'save',
    '#delete-my-template-btn': 'delete',
    '#open-food-btn': 'food',
    '#open-supplements-btn': 'supplements',
    /* التسجيل */
    '#ob-preg-toggle .preg-icon': 'pregnant',
    '#ob-postpartum-toggle .preg-icon': 'baby',
    '#ob-cycle-toggle .preg-icon': 'ovary',
    /* أزرار الإغلاق والتصغير */
    '.picker-close, #ex-sheet-close, #focus-close, #lightbox-close': 'remove-image',
    '#focus-min': 'minimise'
  };
  /* أيقونات الحقول (تاريخ الميلاد، الوزن) حسب النص اللي جنبها */
  var FIELD = { ob_dob_label: 'date-of-birth', ob_weight_label: 'weight-scale-device' };

  function swap(host, name) {
    if (!host || !name) return;
    var svg = host.tagName && host.tagName.toLowerCase() === 'svg' ? host : host.querySelector('svg');
    if (!svg || svg.getAttribute('data-pi') === 'skip') return;
    var img = document.createElement('img');
    img.className = (svg.getAttribute('class') || 'ui-icon') + ' pi-img';
    img.src = (window.__PI_BASE || '') + 'icons-t/' + name + '.webp';
    img.alt = '';
    img.decoding = 'async';
    img.setAttribute('aria-hidden', 'true');
    svg.replaceWith(img);
  }

  function run() {
    Object.keys(RULES).forEach(function (sel) {
      var list;
      try { list = document.querySelectorAll(sel); } catch (e) { return; }
      for (var i = 0; i < list.length; i++) swap(list[i], RULES[sel]);
    });
    Object.keys(FIELD).forEach(function (k) {
      var span = document.querySelector('.field-label-icon [data-t="' + k + '"]');
      if (span) swap(span.parentNode, FIELD[k]);
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
  /* بعض الأزرار بتتعاد كتابتها بعد الترجمة أو التحميل؛ مرة تانية بعد ما الصفحة تهدى */
  window.addEventListener('load', function () { setTimeout(run, 600); });
  window.__adamPhotoIcons = run;
})();

/* CareBridge progressive enhancements. Every page works without this script. */
(function () {
  'use strict';

  // Close the mobile menu after choosing a link or when clicking outside it.
  var menu = document.querySelector('.mobile-menu');
  if (menu) {
    menu.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') menu.removeAttribute('open');
    });
    document.addEventListener('click', function (e) {
      if (menu.hasAttribute('open') && !menu.contains(e.target)) menu.removeAttribute('open');
    });
  }

  // Estimator: recalculate instantly when inputs change (still works with the Calculate button).
  var estimateForm = document.querySelector('form[action="/estimate"]');
  if (estimateForm) {
    var submitBtn = estimateForm.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.hidden = true;
    var timer = null;
    estimateForm.addEventListener('change', function () {
      clearTimeout(timer);
      timer = setTimeout(function () { estimateForm.requestSubmit(); }, 150);
    });
  }

  // Request form: block double submission.
  var requestForm = document.querySelector('form[action="/request"]');
  if (requestForm) {
    requestForm.addEventListener('submit', function (e) {
      var btn = requestForm.querySelector('button[type="submit"]');
      if (!btn || btn.disabled) { e.preventDefault(); return; }
      btn.disabled = true;
      btn.textContent = 'Sending…';
    });
  }
})();

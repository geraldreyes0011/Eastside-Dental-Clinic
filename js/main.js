/* Eastside Dental Clinic: site behaviour (no dependencies) */
(function () {
  'use strict';

  var CLINIC_EMAIL = 'eastsidedc23@gmail.com';
  var FACEBOOK_URL = 'https://www.facebook.com/p/Eastside-Dental-Clinic-100068821183076/';
  // Announced closures (YYYY-MM-DD). Update together with the notice bar in index.html.
  var CLOSURES = ['2026-12-24', '2026-12-25', '2026-12-26', '2026-12-31', '2027-01-01', '2027-01-02'];

  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var isoDate = function (d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); };

  /* Footer year */
  var year = $('#year');
  if (year) year.textContent = new Date().getFullYear();

  /* Holiday notice: hides itself after data-hide-after, or when dismissed */
  var notice = $('#notice');
  if (notice) {
    var hideAfter = notice.getAttribute('data-hide-after');
    var dismissed = false;
    try { dismissed = sessionStorage.getItem('eastside-notice') === hideAfter; } catch (e) { /* storage blocked */ }
    if ((hideAfter && isoDate(new Date()) > hideAfter) || dismissed) {
      notice.remove();
    } else {
      $('.notice__close', notice).addEventListener('click', function () {
        notice.remove();
        try { sessionStorage.setItem('eastside-notice', hideAfter); } catch (e) { /* ignore */ }
      });
    }
  }

  /* Header shadow on scroll */
  var header = $('#header');
  var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* Mobile menu */
  var toggle = $('#menu-toggle');
  var nav = $('#nav');
  var setMenu = function (open) {
    toggle.setAttribute('aria-expanded', String(open));
    nav.classList.toggle('is-open', open);
  };
  toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
  $$('a', nav).forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('is-open')) { setMenu(false); toggle.focus(); }
  });
  document.addEventListener('click', function (e) {
    if (nav.classList.contains('is-open') && !nav.contains(e.target) && !toggle.contains(e.target)) setMenu(false);
  });

  /* Active nav link */
  var links = $$('.nav__link');
  var byId = {};
  links.forEach(function (l) { byId[l.getAttribute('href').slice(1)] = l; });
  var navMap = { why: 'services', reviews: 'gallery', appointment: 'contact' };
  if ('IntersectionObserver' in window) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var id = navMap[en.target.id] || en.target.id;
        links.forEach(function (l) { l.classList.remove('is-active'); l.removeAttribute('aria-current'); });
        if (byId[id]) { byId[id].classList.add('is-active'); byId[id].setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main > section').forEach(function (s) { spy.observe(s); });
  }

  /* Scroll reveal */
  var reveals = $$('.reveal');
  if ('IntersectionObserver' in window) {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); ro.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { ro.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* Services: tabs that swap the case photo */
  var tabs = $$('.svc');
  var visualImg = $('#svc-img');
  var visualCap = $('#svc-caption');
  // Inline images for small screens, where the side panel is hidden
  tabs.forEach(function (tab) {
    var panel = document.getElementById(tab.getAttribute('aria-controls'));
    var img = document.createElement('img');
    img.className = 'svc__img';
    img.loading = 'lazy';
    img.src = panel.getAttribute('data-img');
    img.alt = panel.getAttribute('data-alt');
    panel.insertBefore(img, panel.firstChild);
  });
  var selectTab = function (tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    var panel = document.getElementById(tab.getAttribute('aria-controls'));
    var src = panel.getAttribute('data-img');
    if (visualImg && visualImg.getAttribute('src') !== src) {
      visualImg.classList.add('is-swapping');
      var next = new Image();
      next.onload = next.onerror = function () {
        visualImg.src = src;
        visualImg.alt = panel.getAttribute('data-alt');
        visualCap.textContent = panel.getAttribute('data-caption');
        visualImg.classList.remove('is-swapping');
      };
      next.src = src;
    }
    if (focus) tab.focus();
  };
  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(tab); });
    tab.addEventListener('keydown', function (e) {
      var k = e.key, n = tabs.length, to = null;
      if (k === 'ArrowDown' || k === 'ArrowRight') to = tabs[(i + 1) % n];
      else if (k === 'ArrowUp' || k === 'ArrowLeft') to = tabs[(i - 1 + n) % n];
      else if (k === 'Home') to = tabs[0];
      else if (k === 'End') to = tabs[n - 1];
      if (to) { e.preventDefault(); selectTab(to, true); }
    });
  });

  /* Gallery filters */
  var items = $$('.grid__item');
  $$('.filter').forEach(function (btn, _, all) {
    btn.addEventListener('click', function () {
      var f = btn.getAttribute('data-filter');
      all.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-active', on);
        b.setAttribute('aria-pressed', String(on));
      });
      items.forEach(function (it) {
        it.classList.toggle('is-hidden', f !== 'all' && it.getAttribute('data-cat') !== f);
      });
    });
  });

  /* Lightbox */
  var lb = $('#lightbox');
  var lbImg = $('#lightbox-img');
  var lbCap = $('#lightbox-caption');
  var current = 0, visible = [], lastFocus = null;
  var show = function (i) {
    current = (i + visible.length) % visible.length;
    var btn = visible[current];
    lbImg.src = btn.getAttribute('data-full');
    lbImg.alt = $('img', btn).alt;
    lbCap.textContent = btn.getAttribute('data-caption') || '';
  };
  var openLb = function (btn) {
    visible = $$('.grid__item:not(.is-hidden) .grid__btn');
    lastFocus = btn;
    show(visible.indexOf(btn));
    lb.hidden = false;
    document.body.style.overflow = 'hidden';
    $('.lightbox__close', lb).focus();
  };
  var closeLb = function () {
    lb.hidden = true;
    document.body.style.overflow = '';
    if (lastFocus) lastFocus.focus();
  };
  $$('.grid__btn').forEach(function (b) { b.addEventListener('click', function () { openLb(b); }); });
  $('.lightbox__close', lb).addEventListener('click', closeLb);
  $('.lightbox__nav--prev', lb).addEventListener('click', function () { show(current - 1); });
  $('.lightbox__nav--next', lb).addEventListener('click', function () { show(current + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') show(current - 1);
    else if (e.key === 'ArrowRight') show(current + 1);
    else if (e.key === 'Tab') {
      var f = $$('button', lb);
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });

  /* Appointment form */
  var form = $('#appt-form');
  var status = $('#form-status');
  var dateInput = $('#f-date');
  var today = isoDate(new Date());
  dateInput.min = today;

  var setError = function (field, msg) {
    var el = $('#e-' + field);
    var input = form.elements[field];
    el.textContent = msg || '';
    if (msg) input.setAttribute('aria-invalid', 'true'); else input.removeAttribute('aria-invalid');
    if (msg) input.setAttribute('aria-describedby', 'e-' + field); else input.removeAttribute('aria-describedby');
    return !msg;
  };
  var validate = function () {
    var v = function (n) { return form.elements[n].value.trim(); };
    var ok = true, firstBad = null;
    var check = function (name, msg) { if (!setError(name, msg)) { ok = false; firstBad = firstBad || form.elements[name]; } };

    check('name', v('name').length < 2 ? 'Please enter your name.' : '');
    var phone = v('phone').replace(/[\s()-]/g, '');
    check('phone', !phone ? 'Please enter a mobile number.' :
      (!/^(\+?63|0)9\d{9}$/.test(phone) ? 'Use a PH mobile number, e.g. 0947 847 3631.' : ''));
    var email = v('email');
    check('email', email && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? 'Please check your email address.' : '');
    check('service', !v('service') ? 'Please choose a service.' : '');
    var d = v('date');
    check('date', !d ? 'Please pick a date.' :
      d < today ? 'Please choose today or a later date.' :
      CLOSURES.indexOf(d) !== -1 ? 'The clinic is closed that day. Please pick another date.' : '');
    check('time', !v('time') ? 'Please choose a time.' : '');
    if (firstBad) firstBad.focus();
    return ok;
  };
  $$('input, select', form).forEach(function (el) {
    el.addEventListener('change', function () { if (el.getAttribute('aria-invalid')) validate(); });
  });

  var compose = function () {
    var e = form.elements;
    var nice = new Date(e.date.value + 'T00:00:00').toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
    var lines = [
      'Hello Eastside Dental Clinic! I would like to request an appointment.',
      '',
      'Name: ' + e.name.value.trim(),
      'Mobile: ' + e.phone.value.trim()
    ];
    if (e.email.value.trim()) lines.push('Email: ' + e.email.value.trim());
    lines.push('Service: ' + e.service.value, 'Preferred date: ' + nice, 'Preferred time: ' + e.time.value);
    if (e.message.value.trim()) lines.push('Message: ' + e.message.value.trim());
    return lines.join('\n');
  };
  var setStatus = function (msg, ok) {
    status.textContent = msg;
    status.className = 'form__status ' + (ok ? 'is-ok' : 'is-error');
  };

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var via = (e.submitter && e.submitter.getAttribute('data-send')) || 'email';
    if (!validate()) { setStatus('Please fix the highlighted fields.', false); return; }
    var text = compose();
    if (via === 'messenger') {
      var done = function (copied) {
        window.open(FACEBOOK_URL, '_blank', 'noopener');
        setStatus(copied
          ? 'Your request is copied. On the clinic’s Facebook page, tap Message and paste it in.'
          : 'Facebook is opening. Please send the clinic your name, number, service and preferred schedule.', true);
      };
      var legacyCopy = function () {
        var ta = document.createElement('textarea');
        ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
        document.body.appendChild(ta); ta.select();
        var ok = false; try { ok = document.execCommand('copy'); } catch (err) { ok = false; }
        ta.remove(); return ok;
      };
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(legacyCopy()); });
      } else {
        done(legacyCopy());
      }
    } else {
      var subject = 'Appointment request: ' + form.elements.service.value;
      window.location.href = 'mailto:' + CLINIC_EMAIL + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(text);
      setStatus('Your email app should open with the request filled in. Just press send. No email app? Call or text 0947 847 3631.', true);
    }
  });
})();

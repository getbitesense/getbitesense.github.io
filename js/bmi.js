(function () {
  'use strict';
  var form = document.getElementById('bmi-form');
  if (!form) return;

  var unit = 'metric';
  var tabs = document.querySelectorAll('.bmi-tab');
  var mFields = document.getElementById('fields-metric');
  var iFields = document.getElementById('fields-imperial');
  var err = document.getElementById('bmi-error');
  var panel = document.getElementById('bmi-result');
  var valEl = document.getElementById('bmi-value');
  var catEl = document.getElementById('bmi-cat');
  var noteEl = document.getElementById('bmi-cat-note');
  var mark = document.getElementById('bmi-mark');
  var markLabel = document.getElementById('bmi-mark-label');
  var listEl = document.getElementById('bmi-next-list');
  var live = document.getElementById('bmi-live');
  var ageEl = document.getElementById('age-y');
  var monthsEl = document.getElementById('age-m');
  var sexInputs = form.querySelectorAll('input[name="sex"]');
  var pctVal = document.getElementById('pct-val');
  var pctNote = document.getElementById('pct-note');

  /* The growth data is a separate script. Read it when it is needed, not once at
     load, so a slow or late copy of the file still works. */
  function growthData() {
    var d = window.BMI_LMS;
    return (d && d.a && d.a.length) ? d : null;
  }

  var dataRetried = false;

  function loadGrowthData(done) {
    var tag = document.createElement('script');
    tag.src = 'js/bmi-age-data.js?v=2';
    tag.onload = function () { done(growthData()); };
    tag.onerror = function () { done(null); };
    document.head.appendChild(tag);
  }

  /* WHO adult cut-offs, used from age 20. */
  var ADULT_BANDS = [
    { max: 18.5, key: 'under', label: 'Underweight', note: 'Below the healthy range for adults.' },
    { max: 25, key: 'healthy', label: 'Healthy weight', note: 'Inside the healthy range for adults.' },
    { max: 30, key: 'over', label: 'Overweight', note: 'Above the healthy range for adults.' },
    { max: Infinity, key: 'obese', label: 'Obese', note: 'In the obese range for adults.' }
  ];

  var ADULT_NEXT = {
    under: [
      'The <a href="food.html">food guide</a> has dishes from many countries, if you want ideas for meals and snacks.',
      'BMI is only a rough screen. If you have lost weight without trying, or you feel tired all the time, speak to a doctor.'
    ],
    healthy: [
      'Your BMI is in the adult healthy range. BMI is a rough screen, not a full picture of your health.',
      'The site also has a <a href="index.html">fasting tracker</a> with an eating window of 8 to 12 hours, if that interests you. It is something to try, not a rule.',
      'The <a href="food.html">food guide</a> has dishes from many countries if you want meal ideas.'
    ],
    over: [
      'The site also has a <a href="index.html">fasting tracker</a> that counts an eating window of 8 to 12 hours. Look at it if you are curious; this number is not a reason you have to fast.',
      'The <a href="food.html">food guide</a> has dishes from many countries if you want meal ideas.',
      'If you want to change something, small changes you keep beat strict ones you drop.'
    ],
    obese: [
      'The most useful next step is a conversation with a doctor or dietitian, who can look at your health as a whole rather than one number.',
      'The site also has a <a href="index.html">fasting tracker</a> and a <a href="food.html">food guide</a> if you want them. They are general, not a plan made for you.',
      'Aim for changes you can keep for months, not days.'
    ]
  };

  /* CDC BMI-for-age, age 2 to 19. No fasting or eating-window guidance here. */
  var CHILD_BANDS = [
    { max: 5, key: 'under', label: 'Underweight', note: 'Below the 5th percentile for age and sex.' },
    { max: 85, key: 'healthy', label: 'Healthy weight', note: '5th to under the 85th percentile for age and sex.' },
    { max: 95, key: 'over', label: 'Overweight', note: '85th to under the 95th percentile for age and sex.' },
    { max: Infinity, key: 'obese', label: 'Obese', note: 'At or above the 95th percentile for age and sex.' }
  ];

  var CHILD_SEVERE = { key: 'severe', label: 'Severe obesity', note: 'At or above 120% of the 95th percentile, the line CDC uses for severe obesity at this age.' };

  var CHILD_NEXT = {
    under: [
      'The <a href="food.html">food guide</a> has dishes from many countries, if you want ideas for meals and snacks.',
      'Talk to a parent, guardian or doctor about your weight and how you are growing.'
    ],
    healthy: [
      'Your BMI percentile is in the healthy range for your age. It is a screen, not a full picture of your health.',
      'The <a href="food.html">food guide</a> has dishes from many countries if you want meal ideas.',
      'Talk to a parent, guardian or doctor if you have questions about your growth.'
    ],
    over: [
      'Talk to a parent, guardian or doctor. They can look at your growth over time rather than one number.',
      'The <a href="food.html">food guide</a> has dishes from many countries if you want meal ideas.'
    ],
    obese: [
      'Talk to a parent, guardian or doctor. One percentile is a single point in time, and a health professional can look at the whole picture.',
      'The <a href="food.html">food guide</a> has dishes from many countries if you want meal ideas.'
    ],
    severe: [
      'Talk to a parent, guardian or doctor. A health professional can look at your growth over time and at everything else that affects health, not just one number.',
      'The <a href="food.html">food guide</a> has dishes from many countries if you want meal ideas.'
    ]
  };

  function num(id) {
    var el = document.getElementById(id);
    if (!el) return null;
    var raw = (el.value || '').replace(',', '.').trim();
    if (!raw) return null;
    var v = parseFloat(raw);
    return isNaN(v) ? null : v;
  }

  function sexAnswer() {
    for (var i = 0; i < sexInputs.length; i++) {
      if (sexInputs[i].checked) return sexInputs[i].value;
    }
    return null;
  }

  /* Bring a block into view when it would otherwise land off screen. */
  function reveal(target) {
    if (!target) return;
    var rect = target.getBoundingClientRect();
    var vh = window.innerHeight || document.documentElement.clientHeight;
    if (rect.top >= 60 && rect.bottom <= vh) return;
    var head = document.querySelector('.site-head');
    var offset = head ? head.getBoundingClientRect().height + 12 : 14;
    var top = rect.top + (window.pageYOffset || document.documentElement.scrollTop || 0) - offset;
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: top < 0 ? 0 : top, behavior: reduce ? 'auto' : 'smooth' });
  }

  function showError(msg) {
    if (!msg) { err.hidden = true; err.textContent = ''; return; }
    err.textContent = msg;
    err.hidden = false;
    panel.hidden = true;
    reveal(err);
  }

  function band(bands, value) {
    for (var i = 0; i < bands.length; i++) {
      if (value < bands[i].max) return bands[i];
    }
    return bands[bands.length - 1];
  }

  /* CDC BMI-for-age LMS row for a completed month of age.
     The published table lists each month at its half-month point (e.g. 180.5 covers
     180.0 up to but not including 181.0), so a completed month m uses the row at m + 0.5. */
  function lmsRow(months, sex) {
    var LMS = growthData();
    if (!LMS) return null;
    var ages = LMS.a;
    var table = sex === 'f' ? LMS.f : LMS.m;
    var target = months + 0.5;
    var idx = -1;
    for (var i = 0; i < ages.length; i++) {
      if (Math.abs(ages[i] - target) < 1e-9) { idx = i; break; }
    }
    if (idx < 0) {
      var best = Infinity;
      for (var j = 0; j < ages.length; j++) {
        var d = Math.abs(ages[j] - target);
        if (d < best) { best = d; idx = j; }
      }
    }
    return table[idx];
  }

  function zScore(x, p) {
    var L = p[0], M = p[1], S = p[2];
    if (Math.abs(L) < 1e-9) return Math.log(x / M) / S;
    return (Math.pow(x / M, L) - 1) / (L * S);
  }

  /* Standard normal CDF, Abramowitz and Stegun 7.1.26 (|error| < 7.5e-8). */
  function normCdf(z) {
    var x = Math.abs(z) / Math.SQRT2;
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    var p = 0.5 * (1 + y);
    return z >= 0 ? p : 1 - p;
  }

  /* CDC 2022 extended method, used above the 95th percentile:
     percentile = 95 + 5 * erf((BMI - P95) / (sigma * sqrt(2))), and erf(t) = 2*Phi(t*sqrt(2)) - 1. */
  function percentileAboveP95(bmi, p95, sigma) {
    var t = (bmi - p95) / sigma;
    var erf = 2 * normCdf(t) - 1;
    if (erf < 0) erf = 0;
    return 95 + 5 * erf;
  }

  function ordinal(n) {
    var s = ['th', 'st', 'nd', 'rd'];
    var v = n % 100;
    return n + (s[(v - 20) % 10] || s[v] || s[0]);
  }

  function fillList(items) {
    listEl.innerHTML = '';
    for (var i = 0; i < items.length; i++) {
      var li = document.createElement('li');
      li.innerHTML = items[i];
      listEl.appendChild(li);
    }
  }

  function setMode(mode) {
    panel.classList.remove('is-adult', 'is-child', 'is-under2');
    panel.classList.add('is-' + mode);
  }

  function renderAdult(bmi) {
    setMode('adult');
    var b = band(ADULT_BANDS, bmi);
    valEl.textContent = bmi.toFixed(1);
    catEl.textContent = b.label;
    noteEl.textContent = b.note;
    panel.setAttribute('data-cat', b.key);

    var pos = ((bmi - 15) / 25) * 100;
    if (pos < 0) pos = 0;
    if (pos > 100) pos = 100;
    mark.style.left = pos.toFixed(2) + '%';
    markLabel.textContent = bmi.toFixed(1);

    fillList(ADULT_NEXT[b.key] || []);
    panel.hidden = false;
    reveal(panel);
    if (live) live.textContent = 'BMI ' + bmi.toFixed(1) + ', ' + b.label + '.';
  }

  function renderChild(bmiRaw, bmiShown, ageMonths, ageLabel, sex) {
    var row = lmsRow(ageMonths, sex);
    if (!row) {
      if (!dataRetried) {
        dataRetried = true;
        loadGrowthData(function (data) {
          if (data) {
            renderChild(bmiRaw, bmiShown, ageMonths, ageLabel, sex);
          } else {
            showError('The CDC growth reference could not be loaded, so the percentile cannot be calculated. Check your connection and tap Calculate again.');
          }
        });
        return;
      }
      showError('The CDC growth reference could not be loaded, so the percentile cannot be calculated. Check your connection and tap Calculate again.');
      return;
    }
    setMode('child');
    var p95 = row[4];
    var sigma = row[3];
    var p = bmiRaw > p95 ? percentileAboveP95(bmiRaw, p95, sigma) : normCdf(zScore(bmiRaw, row)) * 100;
    var rounded = Math.round(p);
    var pctText = p < 1 ? 'Less than 1st' : (p > 99 ? 'More than 99th' : ordinal(rounded));
    var severeLine = Math.min(1.2 * p95, 35);
    var b = (bmiRaw >= severeLine) ? CHILD_SEVERE : band(CHILD_BANDS, p);

    valEl.textContent = bmiShown.toFixed(1);
    catEl.textContent = b.label;
    noteEl.textContent = b.note;
    panel.setAttribute('data-cat', b.key);

    pctVal.textContent = pctText;
    pctNote.textContent = 'CDC BMI-for-age percentile, for a ' + (sex === 'f' ? 'female' : 'male') +
      ' aged ' + ageLabel + '. This is not the adult BMI scale.';

    fillList(CHILD_NEXT[b.key] || []);
    panel.hidden = false;
    reveal(panel);
    if (live) live.textContent = 'BMI ' + bmiShown.toFixed(1) + ', ' + pctText + ' percentile for age, ' + b.label + '.';
  }

  function renderUnderTwo() {
    setMode('under2');
    panel.removeAttribute('data-cat');
    panel.hidden = false;
    reveal(panel);
    if (live) live.textContent = 'BMI is not used under 2 years old.';
  }

  function compute() {
    var cm, kg;
    if (unit === 'metric') {
      var h = num('h-cm');
      var w = num('w-kg');
      if (h === null || h < 50 || h > 250) { showError('Enter a height between 50 and 250 cm.'); return; }
      if (w === null || w < 5 || w > 300) { showError('Enter a weight between 5 and 300 kg.'); return; }
      cm = h; kg = w;
    } else {
      var ft = num('h-ft');
      var inch = num('h-in');
      var lb = num('w-lb');
      if (ft === null || ft < 1 || ft > 8) { showError('Enter a height between 1 and 8 feet.'); return; }
      if (inch === null) inch = 0;
      if (inch < 0 || inch > 11.9) { showError('Enter the inches between 0 and 11.'); return; }
      if (lb === null || lb < 11 || lb > 660) { showError('Enter a weight between 11 and 660 lb.'); return; }
      cm = (ft * 12 + inch) * 2.54;
      kg = lb * 0.45359237;
    }

    var ageRaw = (ageEl && ageEl.value || '').trim();
    if (!ageRaw) {
      var moOnly = (monthsEl && monthsEl.value || '').trim();
      showError(moOnly ? 'Enter your age in years. Months on their own are not an age.' : 'Enter your age in years.');
      return;
    }
    var age = parseInt(ageRaw, 10);
    if (isNaN(age) || age < 0 || age > 120) { showError('Enter an age between 0 and 120 years.'); return; }

    var moRaw = (monthsEl && monthsEl.value || '').trim();
    var months = moRaw ? parseInt(moRaw, 10) : 0;
    if (isNaN(months) || months < 0 || months > 11) { showError('Enter the months between 0 and 11.'); return; }
    if (months > 0 && age < 2) { showError('For a child under 2, leave the months at 0.'); return; }

    var m = cm / 100;
    var bmiRaw = kg / (m * m);
    var bmi = Math.round(bmiRaw * 10) / 10;

    if (age < 2) {
      showError('');
      renderUnderTwo();
      return;
    }

    if (age < 20) {
      var sex = sexAnswer();
      if (!sex) { showError('Choose female or male. The CDC percentile is calculated separately for each.'); return; }
      showError('');
      var ageMonths = age * 12 + months;
      var ageLabel = age + (months ? ' years ' + months + ' months' : ' years');
      renderChild(bmiRaw, bmi, ageMonths, ageLabel, sex);
      return;
    }

    showError('');
    renderAdult(bmi);
  }

  for (var i = 0; i < tabs.length; i++) {
    tabs[i].addEventListener('click', function (e) {
      var u = e.currentTarget.getAttribute('data-unit');
      if (u === unit) return;
      unit = u;
      for (var j = 0; j < tabs.length; j++) {
        var on = tabs[j].getAttribute('data-unit') === u;
        tabs[j].classList.toggle('is-on', on);
        tabs[j].setAttribute('aria-pressed', on ? 'true' : 'false');
      }
      mFields.hidden = u !== 'metric';
      iFields.hidden = u !== 'imperial';
      showError('');
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    compute();
  });
})();

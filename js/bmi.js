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

  var BANDS = [
    { max: 18.5, key: 'under', label: 'Underweight', note: 'Below the healthy range for adults.' },
    { max: 25, key: 'healthy', label: 'Healthy weight', note: 'Inside the healthy range for adults.' },
    { max: 30, key: 'over', label: 'Overweight', note: 'Above the healthy range for adults.' },
    { max: Infinity, key: 'obese', label: 'Obese', note: 'In the obese range for adults.' }
  ];

  var NEXT = {
    under: [
      'Add one extra meal or snack a day, built from dishes in the <a href="food.html">food guide</a>.',
      'Favour the filling dishes: grains, beans, olive oil, nuts and dairy.',
      'If you have lost weight without trying, or you feel tired all the time, speak to a doctor.'
    ],
    healthy: [
      'Your BMI is in the healthy range. The aim now is to keep it there.',
      'The <a href="index.html">fasting tracker</a> describes an eating window of 8 to 12 hours. Pick one you can keep, and eat normally inside it.',
      'Keep meals built from the <a href="food.html">food guide</a>, and keep moving most days.'
    ],
    over: [
      'Start with the eating window: the site describes fasting for 8 to 12 hours. Ten is a steady place to begin, and the <a href="index.html">timer</a> will count it for you.',
      'Build meals from the <a href="food.html">food guide</a>, and swap sweet drinks for water.',
      'Add a daily walk. Small changes you keep beat strict ones you drop.'
    ],
    obese: [
      'The most useful first step is a conversation with a doctor or dietitian, who can look at your health as a whole rather than one number.',
      'In the meantime, start small: the eating window and the <a href="food.html">food guide</a> are a simple place to begin.',
      'Aim for changes you can keep for months, not days.'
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

  function showError(msg) {
    if (!msg) { err.hidden = true; err.textContent = ''; return; }
    err.textContent = msg;
    err.hidden = false;
    panel.hidden = true;
  }

  function band(bmi) {
    for (var i = 0; i < BANDS.length; i++) {
      if (bmi < BANDS[i].max) return BANDS[i];
    }
    return BANDS[BANDS.length - 1];
  }

  function render(bmi) {
    var b = band(bmi);
    valEl.textContent = bmi.toFixed(1);
    catEl.textContent = b.label;
    noteEl.textContent = b.note;
    panel.setAttribute('data-cat', b.key);

    var pos = ((bmi - 15) / 25) * 100;
    if (pos < 0) pos = 0;
    if (pos > 100) pos = 100;
    mark.style.left = pos.toFixed(2) + '%';
    markLabel.textContent = bmi.toFixed(1);

    var items = NEXT[b.key] || [];
    listEl.innerHTML = '';
    for (var i = 0; i < items.length; i++) {
      var li = document.createElement('li');
      li.innerHTML = items[i];
      listEl.appendChild(li);
    }

    panel.hidden = false;
    if (live) live.textContent = 'BMI ' + bmi.toFixed(1) + ', ' + b.label + '.';
  }

  function compute() {
    var cm, kg;
    if (unit === 'metric') {
      var h = num('h-cm');
      var w = num('w-kg');
      if (h === null || h < 50 || h > 250) { showError('Enter a height between 50 and 250 cm.'); return; }
      if (w === null || w < 20 || w > 300) { showError('Enter a weight between 20 and 300 kg.'); return; }
      cm = h; kg = w;
    } else {
      var ft = num('h-ft');
      var inch = num('h-in');
      var lb = num('w-lb');
      if (ft === null || ft < 1 || ft > 8) { showError('Enter a height between 1 and 8 feet.'); return; }
      if (inch === null) inch = 0;
      if (inch < 0 || inch > 11.9) { showError('Enter the inches between 0 and 11.'); return; }
      if (lb === null || lb < 44 || lb > 660) { showError('Enter a weight between 44 and 660 lb.'); return; }
      cm = (ft * 12 + inch) * 2.54;
      kg = lb * 0.45359237;
    }
    var m = cm / 100;
    var bmi = Math.round((kg / (m * m)) * 10) / 10;
    showError('');
    render(bmi);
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

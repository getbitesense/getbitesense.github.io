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

  function num(id) {
    var el = document.getElementById(id);
    if (!el) return null;
    var raw = (el.value || '').replace(',', '.').trim();
    if (!raw) return null;
    var v = parseFloat(raw);
    return isNaN(v) ? null : v;
  }

  var ageInputs = form.querySelectorAll('input[name="age18"]');

  function ageAnswer() {
    for (var i = 0; i < ageInputs.length; i++) {
      if (ageInputs[i].checked) return ageInputs[i].value;
    }
    return null;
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

  function render(bmi, isMinor) {
    valEl.textContent = bmi.toFixed(1);
    panel.classList.toggle('is-minor', !!isMinor);
    if (isMinor) {
      catEl.textContent = '';
      noteEl.textContent = '';
      panel.removeAttribute('data-cat');
      panel.hidden = false;
      if (live) live.textContent = 'BMI ' + bmi.toFixed(1) + '. BMI categories are for adults only, so no category is shown.';
      return;
    }
    var b = band(bmi);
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
    var age = ageAnswer();
    if (!age) { showError('Answer the age question first: are you 18 or older?'); return; }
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
    render(bmi, age === 'no');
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

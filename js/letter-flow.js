/* ==========================================================================
   Atelier 20/10 — Editorial Letter Typewriter & Keepsake Rose Flow
   ========================================================================== */
(function (global) {
  'use strict';

  const Atelier = (global.Atelier2010 = global.Atelier2010 || {});

  function createLetterFlow(options) {
    const opts = options || {};
    const bodyEl = document.getElementById('letter-body');
    const toDisplayEl = document.getElementById('letter-to-display');
    const sigDisplayEl = document.getElementById('letter-signature-display');
    const keepsakeEl = document.getElementById('letter-keepsake');
    const toggleBtn = document.getElementById('toggle-typing-btn');
    const toggleLabel = document.getElementById('toggle-typing-label');
    const revealAllBtn = document.getElementById('reveal-all-btn');
    const acceptRoseBtn = document.getElementById('accept-rose-btn');
    const acceptRoseLabel = document.getElementById('accept-rose-label');

    const reducedMotion = global.matchMedia('(prefers-reduced-motion: reduce)');

    let paragraphs = [];
    let pIdx = 0;
    let cIdx = 0;
    let timerId = null;
    let isPaused = false;
    let isFinished = false;
    let roseAccepted = Boolean(Atelier.storage.get(Atelier.STORAGE_KEYS.ROSE_ACCEPTED, false));

    function updateRoseUI() {
      acceptRoseBtn.setAttribute('aria-pressed', String(roseAccepted));
      if (roseAccepted) {
        acceptRoseBtn.classList.remove('btn-gold');
        acceptRoseBtn.classList.add('btn-primary');
        acceptRoseLabel.textContent = 'Đã nhận hoa · 20/10';
      } else {
        acceptRoseBtn.classList.remove('btn-primary');
        acceptRoseBtn.classList.add('btn-gold');
        acceptRoseLabel.textContent = 'Nhận bông hồng này';
      }
    }

    function updateControlsUI() {
      toggleBtn.disabled = isFinished;
      toggleBtn.setAttribute('aria-pressed', String(isPaused));
      toggleLabel.textContent = isFinished ? 'Đã đọc xong thư' : isPaused ? 'Tiếp tục đọc' : 'Tạm dừng đọc';
      revealAllBtn.hidden = isFinished;
    }

    function clearTimer() {
      if (timerId) {
        global.clearTimeout(timerId);
        timerId = null;
      }
    }

    function buildParagraphNodes() {
      bodyEl.innerHTML = '';
      return paragraphs.map(function (_text, idx) {
        const p = document.createElement('p');
        p.className = idx === 0 ? 'letter-paragraph letter-paragraph--lead' : 'letter-paragraph';
        bodyEl.appendChild(p);
        return p;
      });
    }

    let pNodes = [];
    const cursorSpan = document.createElement('span');
    cursorSpan.className = 'typing-cursor';
    cursorSpan.setAttribute('aria-hidden', 'true');

    function finishImmediately() {
      clearTimer();
      isFinished = true;
      isPaused = false;
      pNodes = buildParagraphNodes();
      paragraphs.forEach(function (text, idx) {
        pNodes[idx].textContent = text;
      });
      keepsakeEl.classList.add('is-revealed');
      updateControlsUI();
      if (typeof opts.onComplete === 'function') {
        opts.onComplete();
      }
    }

    function stepType() {
      if (isPaused || isFinished) return;

      if (pIdx >= paragraphs.length) {
        if (cursorSpan.parentNode) cursorSpan.parentNode.removeChild(cursorSpan);
        isFinished = true;
        keepsakeEl.classList.add('is-revealed');
        updateControlsUI();
        if (typeof opts.onComplete === 'function') {
          opts.onComplete();
        }
        return;
      }

      const currentText = paragraphs[pIdx];
      const node = pNodes[pIdx];

      cIdx++;
      node.textContent = currentText.slice(0, cIdx);
      node.appendChild(cursorSpan);

      const ch = currentText.charAt(cIdx - 1);
      let delay = 24;
      if (ch === '.' || ch === '!' || ch === '?') delay = 180;
      else if (ch === ',' || ch === '–' || ch === '—') delay = 110;

      if (cIdx >= currentText.length) {
        pIdx++;
        cIdx = 0;
        delay = 280;
      }

      timerId = global.setTimeout(stepType, delay);
    }

    function applyCardContent(card) {
      toDisplayEl.textContent = 'Gửi ' + card.recipient + ',';
      sigDisplayEl.textContent = '— ' + card.sender + ' —';
      paragraphs = card.message
        .split(/\r?\n/)
        .map(function (line) { return line.trim(); })
        .filter(Boolean);
      if (!paragraphs.length) {
        paragraphs = [Atelier.DEFAULT_CARD.message];
      }
    }

    function start(card) {
      clearTimer();
      if (card) applyCardContent(card);

      isPaused = false;
      isFinished = false;
      pIdx = 0;
      cIdx = 0;
      keepsakeEl.classList.remove('is-revealed');

      if (reducedMotion.matches) {
        finishImmediately();
        return;
      }

      pNodes = buildParagraphNodes();
      updateControlsUI();
      timerId = global.setTimeout(stepType, 320);
    }

    toggleBtn.addEventListener('click', function () {
      if (isFinished) return;
      isPaused = !isPaused;
      updateControlsUI();
      if (!isPaused) {
        stepType();
      } else {
        clearTimer();
      }
    });

    revealAllBtn.addEventListener('click', function () {
      finishImmediately();
    });

    acceptRoseBtn.addEventListener('click', function () {
      roseAccepted = !roseAccepted;
      Atelier.storage.set(Atelier.STORAGE_KEYS.ROSE_ACCEPTED, roseAccepted);
      updateRoseUI();
      if (roseAccepted) {
        if (typeof opts.onAcceptRose === 'function') {
          opts.onAcceptRose();
        }
        Atelier.toast('Bạn đã nhận bông hồng thắm 20/10 — chúc bạn luôn rạng rỡ!');
      } else {
        Atelier.toast('Đã đặt lại bông hồng về trạng thái ban đầu.');
      }
    });

    updateRoseUI();

    return {
      start: start,
      applyCardContent: applyCardContent,
      revealAll: finishImmediately,
    };
  }

  Atelier.createLetterFlow = createLetterFlow;
})(window);

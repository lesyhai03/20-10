/* ==========================================================================
   Atelier 20/10 — Personalization Studio & High-Res PNG Keepsake Generator
   ========================================================================== */
(function (global) {
  'use strict';

  const Atelier = (global.Atelier2010 = global.Atelier2010 || {});

  function createStudio(initialCard, hooks) {
    const callbacks = hooks || {};

    const form = document.getElementById('studio-form');
    const errorSummary = document.getElementById('studio-error-summary');
    const errorList = document.getElementById('studio-error-list');
    const presetChipsEl = document.getElementById('preset-chips');

    const recipientInput = document.getElementById('input-recipient');
    const senderInput = document.getElementById('input-sender');
    const messageInput = document.getElementById('input-message');
    const trackSelect = document.getElementById('input-track');
    const milestoneInput = document.getElementById('input-milestone');
    const charCountEl = document.getElementById('message-char-count');

    const recipientErr = document.getElementById('error-recipient');
    const senderErr = document.getElementById('error-sender');
    const messageErr = document.getElementById('error-message');

    const previewTo = document.getElementById('preview-to');
    const previewBody = document.getElementById('preview-body');
    const previewSig = document.getElementById('preview-sig');

    const copyLinkBtn = document.getElementById('copy-link-btn');
    const downloadCardBtn = document.getElementById('download-card-btn');

    function populateForm(card) {
      recipientInput.value = card.recipient || '';
      senderInput.value = card.sender || '';
      messageInput.value = card.message || '';
      trackSelect.value = String(card.track || 0);
      milestoneInput.value = card.milestone || '';
      updatePreview();
    }

    function readFormValues() {
      return {
        recipient: recipientInput.value.trim(),
        sender: senderInput.value.trim(),
        message: messageInput.value.trim(),
        track: Number(trackSelect.value) === 1 ? 1 : 0,
        milestone: milestoneInput.value.trim(),
      };
    }

    function updatePreview() {
      const vals = readFormValues();
      charCountEl.textContent = messageInput.value.length + ' / 600';
      previewTo.textContent = 'Gửi ' + (vals.recipient || 'Một nửa xinh đẹp của thế giới');
      previewBody.textContent = vals.message || Atelier.DEFAULT_CARD.message;
      previewSig.textContent = '— ' + (vals.sender || 'Your friend') + ' —';
    }

    function setError(input, errEl, message) {
      errEl.textContent = message;
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
    }

    function validateField(name) {
      if (name === 'recipient') {
        const v = recipientInput.value.trim();
        if (!v) {
          setError(recipientInput, recipientErr, 'Vui lòng nhập tên người nhận thiệp.');
          return { id: 'input-recipient', msg: 'Người nhận không được để trống.' };
        }
        setError(recipientInput, recipientErr, '');
        return null;
      }

      if (name === 'sender') {
        const v = senderInput.value.trim();
        if (!v) {
          setError(senderInput, senderErr, 'Vui lòng nhập tên hoặc biệt danh người gửi.');
          return { id: 'input-sender', msg: 'Người gửi không được để trống.' };
        }
        setError(senderInput, senderErr, '');
        return null;
      }

      if (name === 'message') {
        const v = messageInput.value.trim();
        if (!v) {
          setError(messageInput, messageErr, 'Vui lòng nhập lời chúc cho bức thư.');
          return { id: 'input-message', msg: 'Nội dung bức thư không được để trống.' };
        }
        if (v.length < 12) {
          setError(messageInput, messageErr, 'Nội dung bức thư nên có ít nhất 12 ký tự.');
          return { id: 'input-message', msg: 'Nội dung bức thư quá ngắn (tối thiểu 12 ký tự).' };
        }
        setError(messageInput, messageErr, '');
        return null;
      }

      return null;
    }

    function validateAll() {
      const errors = [
        validateField('recipient'),
        validateField('sender'),
        validateField('message'),
      ].filter(Boolean);

      errorList.innerHTML = '';
      if (errors.length === 0) {
        errorSummary.hidden = true;
        return true;
      }

      errors.forEach(function (err) {
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = '#' + err.id;
        link.textContent = err.msg;
        link.addEventListener('click', function (ev) {
          ev.preventDefault();
          const target = document.getElementById(err.id);
          if (target) target.focus();
        });
        li.appendChild(link);
        errorList.appendChild(li);
      });

      errorSummary.hidden = false;
      errorSummary.focus();
      return false;
    }

    /* Render Preset Chips */
    function renderPresets() {
      presetChipsEl.innerHTML = '';
      Atelier.PRESETS.forEach(function (preset, idx) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chip' + (idx === 0 ? ' is-active' : '');
        btn.setAttribute('aria-pressed', String(idx === 0));
        btn.textContent = preset.label;
        btn.addEventListener('click', function () {
          presetChipsEl.querySelectorAll('.chip').forEach(function (c) {
            c.classList.remove('is-active');
            c.setAttribute('aria-pressed', 'false');
          });
          btn.classList.add('is-active');
          btn.setAttribute('aria-pressed', 'true');

          recipientInput.value = preset.recipient;
          senderInput.value = preset.sender;
          messageInput.value = preset.message;
          setError(recipientInput, recipientErr, '');
          setError(senderInput, senderErr, '');
          setError(messageInput, messageErr, '');
          errorSummary.hidden = true;
          updatePreview();
          Atelier.toast('Đã áp dụng mẫu lời chúc: ' + preset.label);
        });
        presetChipsEl.appendChild(btn);
      });
    }

    /* High-Resolution 1200x1500 Keepsake PNG Card Exporter */
    function wrapCanvasText(ctx, text, maxWidth) {
      const paragraphs = text.split(/\r?\n/).map(function (s) { return s.trim(); }).filter(Boolean);
      const lines = [];

      paragraphs.forEach(function (para, pIndex) {
        const words = para.split(/\s+/);
        let current = '';
        for (let i = 0; i < words.length; i++) {
          const candidate = current ? current + ' ' + words[i] : words[i];
          if (ctx.measureText(candidate).width > maxWidth && current) {
            lines.push(current);
            current = words[i];
          } else {
            current = candidate;
          }
        }
        if (current) lines.push(current);
        if (pIndex < paragraphs.length - 1) lines.push('');
      });

      return lines;
    }

    function drawCornerFlourish(ctx, x, y, scaleX, scaleY, color) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(scaleX, scaleY);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.moveTo(0, 48);
      ctx.quadraticCurveTo(0, 0, 48, 0);
      ctx.moveTo(12, 34);
      ctx.quadraticCurveTo(12, 12, 34, 12);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(8, 8, 3, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.restore();
    }

    function exportKeepsakePNG() {
      if (!validateAll()) return;

      const vals = readFormValues();
      const isDark = document.documentElement.getAttribute('data-theme') === 'dark';

      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 1500;
      const ctx = canvas.getContext('2d');

      const palette = isDark
        ? {
            bg: '#160E12',
            card: '#21161B',
            glow1: 'rgba(232, 122, 150, 0.18)',
            glow2: 'rgba(223, 190, 130, 0.14)',
            gold: '#DFBE82',
            primary: '#EE88A3',
            text: '#FAF3EE',
            muted: '#D4C1C6',
            petal: 'rgba(238, 136, 163, 0.24)',
          }
        : {
            bg: '#FAF6F1',
            card: '#FFFDFB',
            glow1: 'rgba(232, 174, 188, 0.28)',
            glow2: 'rgba(198, 154, 82, 0.18)',
            gold: '#9A7030',
            primary: '#9E2643',
            text: '#23181A',
            muted: '#5B474B',
            petal: 'rgba(228, 123, 152, 0.22)',
          };

      /* Background & Ambient Glows */
      ctx.fillStyle = palette.bg;
      ctx.fillRect(0, 0, 1200, 1500);

      const g1 = ctx.createRadialGradient(240, 220, 20, 240, 220, 560);
      g1.addColorStop(0, palette.glow1);
      g1.addColorStop(1, 'transparent');
      ctx.fillStyle = g1;
      ctx.fillRect(0, 0, 1200, 1500);

      const g2 = ctx.createRadialGradient(980, 1260, 20, 980, 1260, 540);
      g2.addColorStop(0, palette.glow2);
      g2.addColorStop(1, 'transparent');
      ctx.fillStyle = g2;
      ctx.fillRect(0, 0, 1200, 1500);

      /* Inner Stationery Sheet */
      ctx.fillStyle = palette.card;
      ctx.fillRect(72, 72, 1056, 1356);

      /* Double Gilded Borders */
      ctx.strokeStyle = palette.gold;
      ctx.lineWidth = 2.5;
      ctx.strokeRect(94, 94, 1012, 1312);
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 1.2;
      ctx.strokeRect(110, 110, 980, 1280);
      ctx.globalAlpha = 1;

      /* Corner Filigree Ornaments */
      drawCornerFlourish(ctx, 124, 124, 1, 1, palette.gold);
      drawCornerFlourish(ctx, 1076, 124, -1, 1, palette.gold);
      drawCornerFlourish(ctx, 124, 1376, 1, -1, palette.gold);
      drawCornerFlourish(ctx, 1076, 1376, -1, -1, palette.gold);

      /* Delicate Drifting Petals Decoration */
      const decorPts = [
        [210, 290, 16, 0.4], [990, 340, 18, -0.5], [185, 1120, 14, 0.9],
        [1015, 1080, 17, -0.8], [940, 230, 12, 0.3], [260, 1240, 13, -0.4],
      ];
      decorPts.forEach(function (pt) {
        ctx.save();
        ctx.translate(pt[0], pt[1]);
        ctx.rotate(pt[3]);
        ctx.fillStyle = palette.petal;
        ctx.beginPath();
        ctx.ellipse(0, 0, pt[2], pt[2] * 0.55, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });

      /* Header Eyebrow */
      ctx.textAlign = 'center';
      ctx.fillStyle = palette.gold;
      ctx.font = '600 22px "Be Vietnam Pro", sans-serif';
      ctx.fillText('NGÀY PHỤ NỮ VIỆT NAM · 20 THÁNG 10', 600, 210);

      /* Gold Divider */
      ctx.strokeStyle = palette.gold;
      ctx.globalAlpha = 0.5;
      ctx.beginPath();
      ctx.moveTo(460, 238);
      ctx.lineTo(740, 238);
      ctx.stroke();
      ctx.globalAlpha = 1;

      /* Editorial Headline */
      ctx.fillStyle = palette.primary;
      ctx.font = '700 62px "Be Vietnam Pro", sans-serif';
      ctx.fillText('Chúc Mừng 20/10', 600, 326);

      /* Recipient Salutation */
      ctx.fillStyle = palette.text;
      ctx.font = 'italic 500 36px "Be Vietnam Pro", sans-serif';
      ctx.fillText('Gửi ' + vals.recipient + ',', 600, 404);

      /* Body Message */
      ctx.fillStyle = palette.muted;
      ctx.font = '400 29px "Be Vietnam Pro", sans-serif';
      const lines = wrapCanvasText(ctx, vals.message, 820);
      const maxLines = 15;
      const shownLines = lines.slice(0, maxLines);
      let cursorY = 492;
      shownLines.forEach(function (line) {
        if (line === '') {
          cursorY += 24;
        } else {
          ctx.fillText(line, 600, cursorY);
          cursorY += 46;
        }
      });

      /* Emblem Wax Seal Monogram at Bottom */
      ctx.save();
      ctx.beginPath();
      ctx.arc(600, 1188, 44, 0, Math.PI * 2);
      ctx.fillStyle = palette.primary;
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 240, 245, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(600, 1188, 36, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = '#FFF5F7';
      ctx.font = '700 22px "Be Vietnam Pro", sans-serif';
      ctx.fillText('20·10', 600, 1196);
      ctx.restore();

      /* Signature */
      ctx.fillStyle = palette.text;
      ctx.font = 'italic 600 36px "Be Vietnam Pro", sans-serif';
      ctx.fillText('— ' + vals.sender + ' —', 600, 1296);

      ctx.fillStyle = palette.gold;
      ctx.font = '500 18px "Be Vietnam Pro", sans-serif';
      ctx.fillText('ATELIER 20·10 · KEEPSAKE EDITION', 600, 1354);

      try {
        const dataURL = canvas.toDataURL('image/png');
        const link = document.createElement('a');
        link.download = 'thiep-20-10-atelier.png';
        link.href = dataURL;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        Atelier.toast('Đã tải xuống thiệp ảnh kỷ niệm 1200×1500 PNG!');
      } catch (_err) {
        Atelier.toast('Không thể xuất ảnh trên môi trường này. Hãy thử mở qua máy chủ cục bộ.');
      }
    }

    /* Field Event Listeners */
    [recipientInput, senderInput, messageInput].forEach(function (el) {
      el.addEventListener('input', function () {
        updatePreview();
        if (el.getAttribute('aria-invalid') === 'true') {
          validateField(el.name);
        }
      });
      el.addEventListener('blur', function () {
        if (el.value.trim()) validateField(el.name);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validateAll()) return;
      const nextCard = readFormValues();
      if (typeof callbacks.onApplyCard === 'function') {
        callbacks.onApplyCard(nextCard);
      }
    });

    copyLinkBtn.addEventListener('click', function () {
      if (!validateAll()) return;
      const nextCard = readFormValues();
      if (typeof callbacks.onShareCard === 'function') {
        callbacks.onShareCard(nextCard, copyLinkBtn);
      }
    });

    downloadCardBtn.addEventListener('click', exportKeepsakePNG);

    renderPresets();
    populateForm(initialCard);

    return {
      populateForm: populateForm,
      readFormValues: readFormValues,
    };
  }

  Atelier.createStudio = createStudio;
})(window);

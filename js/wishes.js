/* ==========================================================================
   Atelier 20/10 — Floral Tribute Bouquet & Wishes Guestbook Wall
   ========================================================================== */
(function (global) {
  'use strict';

  const Atelier = (global.Atelier2010 = global.Atelier2010 || {});

  function createTributeAndWishes(hooks) {
    const callbacks = hooks || {};

    /* ----------------------------------------------------------------------
       Part A: Floral Tribute Bouquet (6 Interactive Flowers + Modal)
       ---------------------------------------------------------------------- */
    const tributeGrid = document.getElementById('tribute-grid');
    const countBadge = document.getElementById('bouquet-count-badge');
    const statusText = document.getElementById('bouquet-status-text');
    const collectAllBtn = document.getElementById('collect-all-flowers-btn');
    const openModalBtn = document.getElementById('open-bouquet-modal-btn');
    const modalBody = document.getElementById('bouquet-modal-body');

    let collectedIds = Atelier.storage.get(Atelier.STORAGE_KEYS.BOUQUET, ['radiance']);
    if (!Array.isArray(collectedIds)) collectedIds = ['radiance'];

    function saveBouquet() {
      Atelier.storage.set(Atelier.STORAGE_KEYS.BOUQUET, collectedIds);
    }

    function updateBouquetToolbar() {
      const total = Atelier.TRIBUTES.length;
      const count = collectedIds.length;
      countBadge.textContent = count + ' / ' + total + ' đóa hoa';

      if (count === 0) {
        statusText.textContent = 'Chạm vào từng đóa hoa bên dưới để kết thành bó hoa của riêng bạn.';
      } else if (count < total) {
        statusText.textContent = 'Bó hoa kỷ niệm của bạn đang dần hoàn thiện — hãy chọn thêm đóa hoa yêu thích.';
      } else {
        statusText.textContent = 'Tuyệt vời! Bạn đã kết trọn bó hoa 6 đóa rực rỡ cho ngày 20/10.';
      }

      collectAllBtn.textContent = count === total ? 'Bỏ chọn tất cả' : 'Chọn trọn bộ 6 đóa';
    }

    function renderTributes() {
      tributeGrid.innerHTML = '';

      Atelier.TRIBUTES.forEach(function (item) {
        const isCollected = collectedIds.includes(item.id);

        const card = document.createElement('article');
        card.className = 'tribute-card' + (isCollected ? ' is-collected' : '');

        card.innerHTML =
          '<div>' +
            '<div class="tribute-head">' +
              '<span class="tribute-emblem" aria-hidden="true">' +
                '<svg class="icon icon-lg" viewBox="0 0 24 24">' + item.iconPath + '</svg>' +
              '</span>' +
              '<span class="tribute-number" aria-hidden="true">' + item.numeral + '</span>' +
            '</div>' +
            '<p class="tribute-flower" style="margin-top: var(--space-4);">' + item.flower + '</p>' +
            '<h3 class="tribute-title">' + item.title + '</h3>' +
            '<p class="tribute-text">' + item.message + '</p>' +
          '</div>' +
          '<div class="tribute-footer">' +
            '<span class="field-helper">' + (isCollected ? 'Đã thêm vào bó hoa' : 'Chưa chọn') + '</span>' +
            '<button type="button" class="btn btn-sm ' + (isCollected ? 'btn-primary' : 'btn-secondary') + '" data-toggle-flower="' + item.id + '" aria-pressed="' + String(isCollected) + '">' +
              (isCollected ? 'Đã lưu giữ' : 'Thêm vào bó hoa') +
            '</button>' +
          '</div>';

        tributeGrid.appendChild(card);
      });

      updateBouquetToolbar();
    }

    function toggleFlower(id) {
      const idx = collectedIds.indexOf(id);
      const item = Atelier.TRIBUTES.find(function (t) { return t.id === id; });
      if (!item) return;

      if (idx >= 0) {
        collectedIds.splice(idx, 1);
        Atelier.toast('Đã gỡ ' + item.flower + ' khỏi bó hoa.');
      } else {
        collectedIds.push(id);
        Atelier.toast('Đã thêm ' + item.flower + ' vào bó hoa của bạn.');
        if (typeof callbacks.onFlowerCollected === 'function') {
          callbacks.onFlowerCollected();
        }
      }

      saveBouquet();
      renderTributes();
    }

    function renderBouquetModal() {
      modalBody.innerHTML = '';

      if (collectedIds.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.innerHTML =
          '<h4 class="empty-state-title">Bó hoa của bạn đang trống</h4>' +
          '<p class="empty-state-desc">Hãy chọn ít nhất một đóa hoa trong Bộ Sưu Tập để kết thành bó hoa chúc mừng 20/10.</p>' +
          '<button type="button" class="btn btn-primary btn-sm" id="modal-add-all-btn">Kết nhanh trọn bộ 6 đóa hoa</button>';
        modalBody.appendChild(empty);

        const quickBtn = empty.querySelector('#modal-add-all-btn');
        quickBtn.addEventListener('click', function () {
          collectedIds = Atelier.TRIBUTES.map(function (t) { return t.id; });
          saveBouquet();
          renderTributes();
          renderBouquetModal();
          Atelier.toast('Đã kết trọn bộ 6 đóa hoa 20/10!');
        });
        return;
      }

      const intro = document.createElement('p');
      intro.className = 'milestone-desc';
      intro.textContent = 'Bó hoa của bạn hiện gồm ' + collectedIds.length + ' đóa hoa biểu trưng cho những lời chúc đẹp nhất ngày 20/10:';
      modalBody.appendChild(intro);

      const list = document.createElement('ul');
      list.className = 'bouquet-modal-list';

      collectedIds.forEach(function (id) {
        const item = Atelier.TRIBUTES.find(function (t) { return t.id === id; });
        if (!item) return;
        const li = document.createElement('li');
        li.className = 'bouquet-modal-item';

        const left = document.createElement('div');
        const nameEl = document.createElement('strong');
        nameEl.textContent = item.flower + ' — ' + item.title;
        nameEl.style.display = 'block';
        nameEl.style.fontSize = 'var(--text-sm)';
        const descEl = document.createElement('span');
        descEl.textContent = item.message;
        descEl.style.fontSize = 'var(--text-xs)';
        descEl.style.color = 'var(--color-text-secondary)';
        left.appendChild(nameEl);
        left.appendChild(descEl);

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'btn btn-ghost btn-sm';
        removeBtn.textContent = 'Bỏ';
        removeBtn.setAttribute('aria-label', 'Gỡ ' + item.flower + ' khỏi bó hoa');
        removeBtn.addEventListener('click', function () {
          toggleFlower(id);
          renderBouquetModal();
        });

        li.appendChild(left);
        li.appendChild(removeBtn);
        list.appendChild(li);
      });

      modalBody.appendChild(list);

      const footerActions = document.createElement('div');
      footerActions.className = 'studio-actions';

      const copyBouquetBtn = document.createElement('button');
      copyBouquetBtn.type = 'button';
      copyBouquetBtn.className = 'btn btn-primary';
      copyBouquetBtn.textContent = 'Sao chép lời chúc bó hoa';
      copyBouquetBtn.addEventListener('click', function () {
        const lines = collectedIds
          .map(function (id) {
            const it = Atelier.TRIBUTES.find(function (t) { return t.id === id; });
            return it ? '• ' + it.flower + ' (' + it.title + '): ' + it.message : '';
          })
          .filter(Boolean);
        const text = 'Bó Hoa Chúc Mừng 20/10:\n' + lines.join('\n');
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () {
            Atelier.toast('Đã sao chép lời chúc bó hoa vào khay nhớ tạm.');
          }).catch(function () {
            Atelier.toast('Không thể tự sao chép trên trình duyệt này.');
          });
        } else {
          Atelier.toast('Trình duyệt không hỗ trợ sao chép tự động.');
        }
      });

      footerActions.appendChild(copyBouquetBtn);
      modalBody.appendChild(footerActions);
    }

    tributeGrid.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-toggle-flower]');
      if (!btn) return;
      toggleFlower(btn.getAttribute('data-toggle-flower'));
    });

    collectAllBtn.addEventListener('click', function () {
      if (collectedIds.length === Atelier.TRIBUTES.length) {
        collectedIds = [];
        Atelier.toast('Đã bỏ chọn tất cả đóa hoa.');
      } else {
        collectedIds = Atelier.TRIBUTES.map(function (t) { return t.id; });
        Atelier.toast('Đã kết trọn bộ 6 đóa hoa tri ân 20/10!');
        if (typeof callbacks.onFlowerCollected === 'function') {
          callbacks.onFlowerCollected();
        }
      }
      saveBouquet();
      renderTributes();
    });

    openModalBtn.addEventListener('click', function () {
      renderBouquetModal();
      if (typeof callbacks.openModal === 'function') {
        callbacks.openModal('bouquet-modal', openModalBtn);
      }
    });

    /* ----------------------------------------------------------------------
       Part B: Wishes Guestbook Wall (Local Persistence + Filter + Undo Delete)
       ---------------------------------------------------------------------- */
    const wishForm = document.getElementById('wish-form');
    const authorInput = document.getElementById('wish-author-input');
    const categorySelect = document.getElementById('wish-category-select');
    const textInput = document.getElementById('wish-text-input');
    const authorError = document.getElementById('wish-author-error');
    const textError = document.getElementById('wish-text-error');
    const charCountEl = document.getElementById('wish-char-count');
    const filterGroup = document.getElementById('wish-filter-chips');
    const countLabel = document.getElementById('wish-count-label');
    const wishesGrid = document.getElementById('wishes-grid');

    let wishes = Atelier.storage.get(Atelier.STORAGE_KEYS.WISHES, null);
    if (!Array.isArray(wishes) || wishes.length === 0) {
      wishes = Atelier.SEEDED_WISHES.slice();
    }
    let likedIds = Atelier.storage.get(Atelier.STORAGE_KEYS.LIKED_WISHES, []);
    if (!Array.isArray(likedIds)) likedIds = [];

    let activeFilter = 'all';

    function saveWishes() {
      Atelier.storage.set(Atelier.STORAGE_KEYS.WISHES, wishes);
      Atelier.storage.set(Atelier.STORAGE_KEYS.LIKED_WISHES, likedIds);
    }

    function formatNow() {
      const now = new Date();
      const pad = function (n) { return String(n).padStart(2, '0'); };
      return pad(now.getDate()) + '/' + pad(now.getMonth() + 1) + ' · ' + pad(now.getHours()) + ':' + pad(now.getMinutes());
    }

    function setFieldError(input, errEl, msg) {
      errEl.textContent = msg;
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    }

    function validateAuthor() {
      const val = authorInput.value.trim();
      if (!val) {
        setFieldError(authorInput, authorError, 'Vui lòng nhập tên của bạn.');
        return false;
      }
      if (val.length < 2) {
        setFieldError(authorInput, authorError, 'Tên cần có ít nhất 2 ký tự.');
        return false;
      }
      setFieldError(authorInput, authorError, '');
      return true;
    }

    function validateText() {
      const val = textInput.value.trim();
      if (!val) {
        setFieldError(textInput, textError, 'Vui lòng viết lời chúc trước khi ghim.');
        return false;
      }
      if (val.length < 10) {
        setFieldError(textInput, textError, 'Lời chúc nên dài ít nhất 10 ký tự để thêm trọn vẹn.');
        return false;
      }
      setFieldError(textInput, textError, '');
      return true;
    }

    function renderWishes() {
      const filtered = activeFilter === 'all'
        ? wishes
        : wishes.filter(function (w) { return w.category === activeFilter; });

      countLabel.textContent = filtered.length + ' lời chúc';
      wishesGrid.innerHTML = '';

      if (filtered.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.innerHTML =
          '<h3 class="empty-state-title">Chưa có lời chúc nào trong mục này</h3>' +
          '<p class="empty-state-desc">Hãy là người đầu tiên gửi lời chúc ấm áp đến mục "' + activeFilter + '" bằng biểu mẫu bên cạnh.</p>' +
          '<button type="button" class="btn btn-secondary btn-sm" id="reset-wish-filter-btn">Xem tất cả lời chúc</button>';
        wishesGrid.appendChild(empty);
        empty.querySelector('#reset-wish-filter-btn').addEventListener('click', function () {
          setFilter('all');
        });
        return;
      }

      filtered.forEach(function (w) {
        const isLiked = likedIds.includes(w.id);
        const card = document.createElement('article');
        card.className = 'wish-card';

        const head = document.createElement('div');
        head.className = 'wish-card-head';
        const tag = document.createElement('span');
        tag.className = 'wish-tag';
        tag.textContent = w.category;
        const time = document.createElement('span');
        time.className = 'field-helper';
        time.textContent = w.createdAt;
        head.appendChild(tag);
        head.appendChild(time);

        const body = document.createElement('p');
        body.className = 'wish-message';
        body.textContent = '“' + w.text + '”';

        const foot = document.createElement('div');
        foot.className = 'wish-footer';

        const author = document.createElement('span');
        author.className = 'wish-author';
        author.textContent = '— ' + w.author;

        const actions = document.createElement('div');
        actions.className = 'wish-actions';

        const likeBtn = document.createElement('button');
        likeBtn.type = 'button';
        likeBtn.className = 'wish-like-btn';
        likeBtn.setAttribute('aria-pressed', String(isLiked));
        likeBtn.setAttribute('aria-label', (isLiked ? 'Bỏ yêu thích' : 'Yêu thích') + ' lời chúc của ' + w.author);
        likeBtn.innerHTML =
          '<svg class="icon icon-sm" viewBox="0 0 24 24" aria-hidden="true" style="' + (isLiked ? 'fill: currentColor;' : '') + '">' +
            '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>' +
          '</svg>' +
          '<span class="tabular-nums">' + w.likes + '</span>';
        likeBtn.addEventListener('click', function () {
          const idx = likedIds.indexOf(w.id);
          if (idx >= 0) {
            likedIds.splice(idx, 1);
            w.likes = Math.max(0, w.likes - 1);
          } else {
            likedIds.push(w.id);
            w.likes += 1;
          }
          saveWishes();
          renderWishes();
        });

        actions.appendChild(likeBtn);

        if (w.isUser) {
          const delBtn = document.createElement('button');
          delBtn.type = 'button';
          delBtn.className = 'btn btn-ghost btn-sm';
          delBtn.style.minHeight = '36px';
          delBtn.style.padding = '0 10px';
          delBtn.textContent = 'Xóa';
          delBtn.setAttribute('aria-label', 'Xóa lời chúc của bạn');
          delBtn.addEventListener('click', function () {
            const removedIdx = wishes.findIndex(function (item) { return item.id === w.id; });
            if (removedIdx < 0) return;
            const removedItem = wishes.splice(removedIdx, 1)[0];
            saveWishes();
            renderWishes();
            Atelier.toast('Đã xóa lời chúc khỏi sổ lưu bút.', {
              duration: 5000,
              onUndo: function () {
                wishes.splice(removedIdx, 0, removedItem);
                saveWishes();
                renderWishes();
              },
            });
          });
          actions.appendChild(delBtn);
        }

        foot.appendChild(author);
        foot.appendChild(actions);

        card.appendChild(head);
        card.appendChild(body);
        card.appendChild(foot);
        wishesGrid.appendChild(card);
      });
    }

    function setFilter(nextFilter) {
      activeFilter = nextFilter;
      const buttons = filterGroup.querySelectorAll('[data-filter]');
      buttons.forEach(function (btn) {
        const active = btn.getAttribute('data-filter') === activeFilter;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', String(active));
      });
      renderWishes();
    }

    filterGroup.addEventListener('click', function (e) {
      const btn = e.target.closest('[data-filter]');
      if (!btn) return;
      setFilter(btn.getAttribute('data-filter'));
    });

    textInput.addEventListener('input', function () {
      charCountEl.textContent = textInput.value.length + ' / 240';
      if (textInput.getAttribute('aria-invalid') === 'true') {
        validateText();
      }
    });

    authorInput.addEventListener('input', function () {
      if (authorInput.getAttribute('aria-invalid') === 'true') {
        validateAuthor();
      }
    });

    authorInput.addEventListener('blur', function () {
      if (authorInput.value.trim()) validateAuthor();
    });

    textInput.addEventListener('blur', function () {
      if (textInput.value.trim()) validateText();
    });

    wishForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const okAuthor = validateAuthor();
      const okText = validateText();
      if (!okAuthor) {
        authorInput.focus();
        return;
      }
      if (!okText) {
        textInput.focus();
        return;
      }

      const newWish = {
        id: 'user-' + Date.now(),
        author: authorInput.value.trim(),
        category: categorySelect.value,
        text: textInput.value.trim(),
        likes: 1,
        createdAt: formatNow(),
        isUser: true,
      };

      wishes.unshift(newWish);
      likedIds.push(newWish.id);
      saveWishes();

      wishForm.reset();
      charCountEl.textContent = '0 / 240';
      setFieldError(authorInput, authorError, '');
      setFieldError(textInput, textError, '');

      if (activeFilter !== 'all' && activeFilter !== newWish.category) {
        setFilter('all');
      } else {
        renderWishes();
      }

      Atelier.toast('Đã ghim lời chúc của bạn lên sổ lưu bút 20/10!');
    });

    renderTributes();
    renderWishes();
  }

  Atelier.createTributeAndWishes = createTributeAndWishes;
})(window);

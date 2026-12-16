/* ==========================================================================
   Atelier 20/10 — Application Orchestrator
   3D Envelope Choreography, Cinematic Scene Wipes, Spotlight Tilt & Timepiece
   ========================================================================== */
(function (global) {
  'use strict';

  const Atelier = (global.Atelier2010 = global.Atelier2010 || {});

  document.addEventListener('DOMContentLoaded', function () {
    const reducedMotion = global.matchMedia('(prefers-reduced-motion: reduce)');

    /* ----------------------------------------------------------------------
       1. Hydrate Card State (URL params > localStorage > Default)
       ---------------------------------------------------------------------- */
    const urlCard = Atelier.readCardFromURL();
    const savedCard = Atelier.storage.get(Atelier.STORAGE_KEYS.CUSTOM_CARD, null);
    let currentCard = Object.assign({}, Atelier.DEFAULT_CARD, savedCard || {}, urlCard || {});

    /* ----------------------------------------------------------------------
       2. Theme Engine (Default: Royal Velvet Dark / Porcelain Silk Light)
       ---------------------------------------------------------------------- */
    const themeToggleBtn = document.getElementById('theme-toggle-btn');
    const moonIcon = document.getElementById('theme-icon-moon');
    const sunIcon = document.getElementById('theme-icon-sun');
    const themeColorMeta = document.querySelector('meta[name="theme-color"]');

    let currentTheme = (urlCard && urlCard.theme)
      || Atelier.storage.get(Atelier.STORAGE_KEYS.THEME, 'dark');
    if (currentTheme !== 'dark' && currentTheme !== 'light') currentTheme = 'dark';

    let ambientPetals = null;
    let sakuraTree = null;

    function applyTheme(theme, persist) {
      currentTheme = theme;
      document.documentElement.setAttribute('data-theme', theme);
      const isDark = theme === 'dark';

      themeToggleBtn.setAttribute('aria-pressed', String(isDark));
      themeToggleBtn.setAttribute(
        'aria-label',
        isDark ? 'Chuyển sang giao diện sáng Sứ Hồng Ngọc Trai' : 'Chuyển sang giao diện tối Nhung Đỏ Hoàng Gia'
      );
      moonIcon.hidden = isDark;
      sunIcon.hidden = !isDark;

      if (themeColorMeta) {
        themeColorMeta.setAttribute('content', isDark ? '#10070B' : '#FAF5F0');
      }

      if (persist) {
        Atelier.storage.set(Atelier.STORAGE_KEYS.THEME, theme);
      }
      if (ambientPetals) ambientPetals.refreshTheme();
      if (sakuraTree) sakuraTree.refreshTheme();
    }

    applyTheme(currentTheme, false);

    themeToggleBtn.addEventListener('click', function () {
      const next = currentTheme === 'dark' ? 'light' : 'dark';
      applyTheme(next, true);
      if (ambientPetals) ambientPetals.sweepTransitionPetals();
      Atelier.toast(
        next === 'dark'
          ? 'Đã bật sắc tối Nhung Đỏ Hoàng Gia · Yozakura'
          : 'Đã bật sắc sáng Sứ Hồng Ngọc Trai · Bình Minh'
      );
    });

    /* ----------------------------------------------------------------------
       3. Cinematic Scene Wipe Transition Veil (Navigation Between Acts)
       ---------------------------------------------------------------------- */
    const sceneVeil = document.getElementById('scene-veil');
    const sceneVeilLabel = document.getElementById('scene-veil-label');
    const SECTION_TITLES = {
      'thu-chuc-mung': 'Bức Thư & Hoa Anh Đào',
      'bo-hoa': 'Bó Hoa Tri Ân 20/10',
      'che-tac-thiep': 'Xưởng Chế Tác Thiệp',
      'so-luu-but': 'Sổ Lưu Bút Yêu Thương',
    };

    let isVeilBusy = false;

    function navigateWithVeil(sectionId) {
      const target = document.getElementById(sectionId);
      if (!target) return;

      if (reducedMotion.matches || !sceneVeil || isVeilBusy) {
        target.scrollIntoView({ behavior: reducedMotion.matches ? 'auto' : 'smooth' });
        return;
      }

      isVeilBusy = true;
      sceneVeilLabel.textContent = SECTION_TITLES[sectionId] || 'Atelier 20·10';
      sceneVeil.classList.remove('is-leaving');
      sceneVeil.classList.add('is-active');

      if (ambientPetals) {
        ambientPetals.sweepTransitionPetals();
      }

      global.setTimeout(function () {
        target.scrollIntoView({ behavior: 'auto' });
        // Ensure destination reveal blocks enter immediately with choreography
        target.querySelectorAll('.reveal').forEach(function (el) {
          el.classList.add('is-visible');
        });
      }, 340);

      global.setTimeout(function () {
        sceneVeil.classList.add('is-leaving');
      }, 450);

      global.setTimeout(function () {
        sceneVeil.classList.remove('is-active', 'is-leaving');
        isVeilBusy = false;
      }, 940);
    }

    document.addEventListener('click', function (e) {
      const anchor = e.target.closest('a[href^="#"]');
      if (!anchor) return;
      const hash = anchor.getAttribute('href').slice(1);
      if (!hash || !SECTION_TITLES[hash]) return;
      e.preventDefault();
      navigateWithVeil(hash);
    });

    /* ----------------------------------------------------------------------
       4. Accessible Modal Manager (Focus Trap + Escape + Opener Restore)
       ---------------------------------------------------------------------- */
    let activeModalEl = null;
    let lastOpenerEl = null;

    function getFocusable(container) {
      return Array.prototype.slice.call(
        container.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])')
      );
    }

    function openModal(id, opener) {
      const modal = document.getElementById(id);
      if (!modal) return;
      lastOpenerEl = opener || document.activeElement;
      activeModalEl = modal;
      modal.hidden = false;
      global.requestAnimationFrame(function () {
        modal.classList.add('is-open');
        const focusables = getFocusable(modal);
        if (focusables.length) focusables[0].focus();
      });
    }

    function closeModal() {
      if (!activeModalEl) return;
      const modal = activeModalEl;
      modal.classList.remove('is-open');
      activeModalEl = null;
      global.setTimeout(function () {
        modal.hidden = true;
        if (lastOpenerEl && typeof lastOpenerEl.focus === 'function') {
          lastOpenerEl.focus();
        }
      }, 240);
    }

    document.addEventListener('click', function (e) {
      const closeBtn = e.target.closest('[data-close-modal]');
      if (closeBtn) {
        closeModal();
        return;
      }
      if (activeModalEl && e.target === activeModalEl) {
        closeModal();
      }
    });

    document.addEventListener('keydown', function (e) {
      if (!activeModalEl) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeModal();
        return;
      }
      if (e.key === 'Tab') {
        const focusables = getFocusable(activeModalEl);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    });

    /* ----------------------------------------------------------------------
       5. Initialize Core Engines
       ---------------------------------------------------------------------- */
    const stagePills = document.querySelectorAll('.step-pill[data-stage]');
    const stageOrder = ['seed', 'grow', 'bloom', 'drift'];

    function updateStagePills(currentStage) {
      const activeIdx = stageOrder.indexOf(currentStage);
      stagePills.forEach(function (pill) {
        const idx = stageOrder.indexOf(pill.getAttribute('data-stage'));
        pill.classList.toggle('is-active', idx === activeIdx);
        pill.classList.toggle('is-done', idx < activeIdx);
      });
    }

    ambientPetals = Atelier.createAmbientPetals(document.getElementById('ambient-petals'));
    sakuraTree = Atelier.createSakuraTree(document.getElementById('sakura-canvas'), {
      onStageChange: updateStagePills,
    });

    const audioPlayer = Atelier.createAudioPlayer();
    audioPlayer.setTrack(currentCard.track || 0, false);

    const letterFlow = Atelier.createLetterFlow({
      onAcceptRose: function () {
        sakuraTree.burstCenter();
        ambientPetals.burstFullScreen(global.innerWidth * 0.45, global.innerHeight * 0.55, 48);
      },
    });
    letterFlow.applyCardContent(currentCard);

    /* Share Link Helper */
    const shareLinkInput = document.getElementById('share-link-input');
    const modalCopyBtn = document.getElementById('modal-copy-btn');
    const headerShareBtn = document.getElementById('header-share-btn');

    function shareCardLink(cardState, opener) {
      const shareUrl = Atelier.buildShareURL(cardState, currentTheme);
      shareLinkInput.value = shareUrl;

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(shareUrl)
          .then(function () {
            Atelier.toast('Đã sao chép liên kết thiệp cá nhân hóa!');
            openModal('share-modal', opener);
          })
          .catch(function () {
            openModal('share-modal', opener);
          });
      } else {
        openModal('share-modal', opener);
      }
    }

    headerShareBtn.addEventListener('click', function () {
      shareCardLink(currentCard, headerShareBtn);
    });

    modalCopyBtn.addEventListener('click', function () {
      shareLinkInput.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(shareLinkInput.value).then(function () {
          Atelier.toast('Đã sao chép liên kết vào khay nhớ tạm!');
        });
      } else {
        try {
          document.execCommand('copy');
          Atelier.toast('Đã sao chép liên kết vào khay nhớ tạm!');
        } catch (_err) {
          Atelier.toast('Hãy nhấn Ctrl+C để sao chép liên kết đã chọn.');
        }
      }
    });

    /* Bouquet & Wishes Wall */
    Atelier.createTributeAndWishes({
      openModal: openModal,
      onFlowerCollected: function () {
        sakuraTree.burstCenter();
        ambientPetals.burstFullScreen(global.innerWidth * 0.5, global.innerHeight * 0.5, 22);
      },
    });

    /* Personalization Studio */
    Atelier.createStudio(currentCard, {
      onApplyCard: function (nextCard) {
        currentCard = Object.assign({}, currentCard, nextCard);
        Atelier.storage.set(Atelier.STORAGE_KEYS.CUSTOM_CARD, currentCard);
        audioPlayer.setTrack(currentCard.track, false);
        updateMilestoneHeading();

        navigateWithVeil('thu-chuc-mung');
        global.setTimeout(function () {
          letterFlow.start(currentCard);
          sakuraTree.replay();
          Atelier.toast('Đã cập nhật bức thư dành riêng cho ' + currentCard.recipient + '!');
        }, 420);
      },
      onShareCard: function (nextCard, opener) {
        currentCard = Object.assign({}, currentCard, nextCard);
        Atelier.storage.set(Atelier.STORAGE_KEYS.CUSTOM_CARD, currentCard);
        shareCardLink(currentCard, opener);
      },
    });

    /* ----------------------------------------------------------------------
       6. ACT 1 — 4-BEAT 3D ENVELOPE & TWIN SILK CURTAIN OPENING CEREMONY
       ---------------------------------------------------------------------- */
    const curtainEl = document.getElementById('envelope-curtain');
    const curtainRecipientEl = document.getElementById('curtain-recipient');
    const openSealBtn = document.getElementById('open-seal-btn');
    const openMusicBtn = document.getElementById('open-with-music-btn');
    const openSilentBtn = document.getElementById('open-silent-btn');

    curtainRecipientEl.textContent = 'Gửi đến ' + currentCard.recipient;

    let ceremonyStarted = false;

    function openCurtain(withMusic) {
      if (ceremonyStarted) return;
      ceremonyStarted = true;

      // Beat 1: Explosive golden-rose petal burst originating from the wax seal
      const sealRect = openSealBtn.getBoundingClientRect();
      ambientPetals.burstFullScreen(
        sealRect.left + sealRect.width / 2,
        sealRect.top + sealRect.height / 2,
        56
      );

      // Beat 2: 3D top flap unfolds, inner slip glides up, twin silk curtains part
      curtainEl.classList.add('is-opening');

      if (withMusic) {
        audioPlayer.setTrack(currentCard.track || 0, true);
      }

      // Beat 3: Unveil Main Stage into focus as curtains glide apart
      global.setTimeout(function () {
        document.body.classList.remove('curtain-locked');
        sakuraTree.start();
        letterFlow.start(currentCard);
      }, 480);

      // Beat 4: Cleanly remove curtain layer after wings finish parting
      global.setTimeout(function () {
        curtainEl.classList.add('is-hidden');
        const main = document.getElementById('main-content');
        if (main) main.focus({ preventScroll: true });
      }, 1360);
    }

    openSealBtn.addEventListener('click', function () { openCurtain(true); });
    openMusicBtn.addEventListener('click', function () { openCurtain(true); });
    openSilentBtn.addEventListener('click', function () { openCurtain(false); });

    /* Hero Stage Secondary Controls */
    const replayBtn = document.getElementById('replay-ceremony-btn');
    const burstBtn = document.getElementById('burst-petals-btn');
    const togglePetalsBtn = document.getElementById('toggle-petals-btn');
    const togglePetalsLabel = document.getElementById('toggle-petals-label');

    replayBtn.addEventListener('click', function () {
      ambientPetals.sweepTransitionPetals();
      sakuraTree.replay();
      letterFlow.start(currentCard);
      Atelier.toast('Đang phát lại nghi thức nở hoa & đọc thư.');
    });

    burstBtn.addEventListener('click', function () {
      sakuraTree.burstCenter();
      ambientPetals.burstFullScreen(global.innerWidth * 0.65, global.innerHeight * 0.45, 28);
    });

    togglePetalsBtn.addEventListener('click', function () {
      const nextPaused = !ambientPetals.isPaused();
      ambientPetals.setPaused(nextPaused);
      sakuraTree.setPetalsPaused(nextPaused);
      togglePetalsBtn.setAttribute('aria-pressed', String(nextPaused));
      togglePetalsLabel.textContent = nextPaused ? 'Thả hoa' : 'Tạm dừng';
    });

    /* ----------------------------------------------------------------------
       7. Pointer-Tracking Gold Spotlight & Subtle 3D Tilt (Desktop Only)
       ---------------------------------------------------------------------- */
    const finePointer = global.matchMedia('(pointer: fine)');
    if (finePointer.matches && !reducedMotion.matches) {
      document.addEventListener('pointermove', function (e) {
        const card = e.target.closest('.lux-card, .tribute-card');
        if (!card) return;
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        card.style.setProperty('--mx', x.toFixed(1) + 'px');
        card.style.setProperty('--my', y.toFixed(1) + 'px');

        if (card.classList.contains('tribute-card')) {
          const rx = ((y / rect.height) - 0.5) * -6;
          const ry = ((x / rect.width) - 0.5) * 6;
          card.style.transform = 'perspective(900px) rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg) translateY(-4px)';
        }
      });

      document.addEventListener('pointerout', function (e) {
        const card = e.target.closest('.tribute-card');
        if (!card || card.contains(e.relatedTarget)) return;
        card.style.transform = '';
      });
    }

    /* ----------------------------------------------------------------------
       8. Live Milestone / 20/10 Countdown Timepiece
       ---------------------------------------------------------------------- */
    const milestoneEyebrow = document.getElementById('milestone-eyebrow');
    const milestoneHeading = document.getElementById('milestone-heading');
    const milestoneDesc = document.getElementById('milestone-desc');
    const daysEl = document.getElementById('timer-days');
    const hoursEl = document.getElementById('timer-hours');
    const minsEl = document.getElementById('timer-minutes');
    const secsEl = document.getElementById('timer-seconds');

    function updateMilestoneHeading() {
      if (currentCard.milestone) {
        const parts = currentCard.milestone.split('-');
        const displayDate = parts[2] + '/' + parts[1] + '/' + parts[0];
        milestoneEyebrow.textContent = 'Kỷ Niệm Đáng Nhớ · ' + displayDate;
        milestoneHeading.textContent = 'Hành trình yêu thương đã qua';
        milestoneDesc.textContent = 'Từng ngày bên nhau đều là một món quà quý giá được lưu giữ trong tấm thiệp 20/10 này.';
      } else {
        const now = new Date();
        const is2010 = now.getMonth() === 9 && now.getDate() === 20;
        milestoneEyebrow.textContent = 'Nhịp Thời Gian Yêu Thương';
        if (is2010) {
          milestoneHeading.textContent = 'Hôm nay là Ngày Phụ Nữ Việt Nam 20/10!';
          milestoneDesc.textContent = 'Chúc một nửa thế giới một ngày lễ thật rạng rỡ, bình an và ngập tràn hoa thơm.';
        } else {
          milestoneHeading.textContent = 'Đếm ngược đến Ngày Phụ Nữ Việt Nam 20/10';
          milestoneDesc.textContent = 'Mỗi ngày trôi qua đều xứng đáng được trân trọng — bạn có thể đặt ngày kỷ niệm riêng trong mục Chế Tác Thiệp.';
        }
      }
    }

    function tickTimepiece() {
      const now = new Date();
      let diffMs = 0;

      if (currentCard.milestone) {
        const customDate = new Date(currentCard.milestone + 'T00:00:00');
        diffMs = Math.abs(now.getTime() - customDate.getTime());
      } else {
        const year = now.getFullYear();
        let target = new Date(year, 9, 20, 0, 0, 0);
        const isToday2010 = now.getMonth() === 9 && now.getDate() === 20;
        if (isToday2010) {
          target = new Date(year, 9, 21, 0, 0, 0);
        } else if (now.getTime() > target.getTime()) {
          target = new Date(year + 1, 9, 20, 0, 0, 0);
        }
        diffMs = Math.max(0, target.getTime() - now.getTime());
      }

      const totalSeconds = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      const pad = function (n) { return String(n).padStart(2, '0'); };
      daysEl.textContent = pad(days);
      hoursEl.textContent = pad(hours);
      minsEl.textContent = pad(minutes);
      secsEl.textContent = pad(seconds);
    }

    updateMilestoneHeading();
    tickTimepiece();
    global.setInterval(tickTimepiece, 1000);

    /* ----------------------------------------------------------------------
       9. Choreographed Scroll Reveal & Active Navigation Sync
       ---------------------------------------------------------------------- */
    const revealEls = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in global) {
      const revealObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
      );
      revealEls.forEach(function (el) { revealObserver.observe(el); });

      const sections = document.querySelectorAll('main section[id]');
      const navLinks = document.querySelectorAll('.nav-link[data-nav-target]');
      const navObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            const id = entry.target.id;
            navLinks.forEach(function (link) {
              link.classList.toggle('is-active', link.getAttribute('data-nav-target') === id);
            });
          });
        },
        { rootMargin: '-30% 0px -55% 0px' }
      );
      sections.forEach(function (sec) { navObserver.observe(sec); });
    } else {
      revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    }
  });
})(window);

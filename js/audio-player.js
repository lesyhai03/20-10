/* ==========================================================================
   Atelier 20/10 — Dual-Track Luxury Audio Engine (Fade + Live Volume Slider)
   ========================================================================== */
(function (global) {
  'use strict';

  const Atelier = (global.Atelier2010 = global.Atelier2010 || {});

  function createAudioPlayer() {
    const audio = document.getElementById('bg-audio');
    const deck = document.getElementById('audio-deck');
    const playBtn = document.getElementById('audio-play-btn');
    const iconPlay = document.getElementById('audio-icon-play');
    const iconPause = document.getElementById('audio-icon-pause');
    const nextBtn = document.getElementById('audio-next-btn');
    const muteBtn = document.getElementById('audio-mute-btn');
    const iconVol = document.getElementById('audio-icon-vol');
    const iconMuted = document.getElementById('audio-icon-muted');
    const volumeSlider = document.getElementById('audio-volume-slider');
    const volumeValueEl = document.getElementById('audio-volume-value');
    const titleEl = document.getElementById('audio-track-title');
    const artistEl = document.getElementById('audio-track-artist');
    const progressEl = document.getElementById('audio-progress-fill');

    const tracks = Atelier.TRACKS;
    const savedVol = Number(Atelier.storage.get(Atelier.STORAGE_KEYS.VOLUME, 40));
    let targetVol = Number.isFinite(savedVol) ? Math.max(0, Math.min(1, savedVol / 100)) : 0.4;
    let lastNonZeroVol = targetVol > 0 ? targetVol : 0.4;
    let currentIndex = 0;
    let isPlaying = false;
    let isMuted = targetVol === 0;
    let fadeTimer = null;

    function stopFade() {
      if (fadeTimer) {
        global.clearInterval(fadeTimer);
        fadeTimer = null;
      }
    }

    function syncVolumeUI() {
      const displayPct = isMuted ? 0 : Math.round(targetVol * 100);
      if (volumeSlider) {
        volumeSlider.value = String(displayPct);
        volumeSlider.style.setProperty('--vol-pct', displayPct + '%');
        volumeSlider.setAttribute('aria-valuetext', displayPct + '%');
      }
      if (volumeValueEl) {
        volumeValueEl.textContent = displayPct + '%';
      }
    }

    function updateUI() {
      const track = tracks[currentIndex] || tracks[0];
      titleEl.textContent = track.title;
      artistEl.textContent = track.artist;

      deck.classList.toggle('is-playing', isPlaying && !isMuted && targetVol > 0);
      playBtn.setAttribute('aria-pressed', String(isPlaying));
      playBtn.setAttribute('aria-label', isPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền');
      iconPlay.hidden = isPlaying;
      iconPause.hidden = !isPlaying;

      const effectivelyMuted = isMuted || targetVol === 0;
      muteBtn.setAttribute('aria-pressed', String(effectivelyMuted));
      muteBtn.setAttribute('aria-label', effectivelyMuted ? 'Bật tiếng nhạc nền' : 'Tắt tiếng nhạc nền');
      iconVol.hidden = effectivelyMuted;
      iconMuted.hidden = !effectivelyMuted;

      syncVolumeUI();
    }

    function fadeVolume(to, durationMs) {
      stopFade();
      const steps = 18;
      const startVol = audio.volume;
      const delta = (to - startVol) / steps;
      let step = 0;
      fadeTimer = global.setInterval(function () {
        step++;
        if (step >= steps) {
          audio.volume = Math.max(0, Math.min(1, to));
          stopFade();
          return;
        }
        audio.volume = Math.max(0, Math.min(1, startVol + delta * step));
      }, Math.max(16, Math.floor(durationMs / steps)));
    }

    function setVolumePercent(pct) {
      stopFade();
      const clamped = Math.max(0, Math.min(100, Math.round(pct)));
      targetVol = clamped / 100;
      if (targetVol > 0) {
        lastNonZeroVol = targetVol;
        isMuted = false;
      } else {
        isMuted = true;
      }
      audio.muted = isMuted;
      audio.volume = targetVol;
      Atelier.storage.set(Atelier.STORAGE_KEYS.VOLUME, clamped);
      updateUI();
    }

    function loadTrack(index, shouldPlay) {
      currentIndex = ((index % tracks.length) + tracks.length) % tracks.length;
      const track = tracks[currentIndex];
      audio.src = track.src;
      audio.load();
      progressEl.style.width = '0%';
      updateUI();

      if (shouldPlay) {
        play();
      }
    }

    function play() {
      audio.muted = isMuted;
      if (!isMuted && targetVol > 0) {
        audio.volume = Math.min(0.02, targetVol);
      } else {
        audio.volume = 0;
      }
      const promise = audio.play();
      if (promise && typeof promise.then === 'function') {
        promise
          .then(function () {
            isPlaying = true;
            if (!isMuted && targetVol > 0) fadeVolume(targetVol, 800);
            updateUI();
          })
          .catch(function () {
            isPlaying = false;
            updateUI();
            Atelier.toast('Trình duyệt đang tạm chặn tự phát nhạc. Hãy nhấn nút Phát ở góc phải dưới.');
          });
      } else {
        isPlaying = true;
        if (!isMuted) audio.volume = targetVol;
        updateUI();
      }
    }

    function pause() {
      stopFade();
      audio.pause();
      isPlaying = false;
      updateUI();
    }

    function togglePlay() {
      if (isPlaying) {
        pause();
      } else {
        play();
      }
    }

    function toggleMute() {
      stopFade();
      if (isMuted || targetVol === 0) {
        isMuted = false;
        targetVol = lastNonZeroVol > 0 ? lastNonZeroVol : 0.4;
        audio.muted = false;
        if (isPlaying) {
          fadeVolume(targetVol, 280);
        } else {
          audio.volume = targetVol;
        }
        Atelier.storage.set(Atelier.STORAGE_KEYS.VOLUME, Math.round(targetVol * 100));
      } else {
        isMuted = true;
        audio.muted = true;
      }
      updateUI();
    }

    function nextTrack() {
      const wasPlaying = isPlaying;
      loadTrack(currentIndex + 1, wasPlaying);
      Atelier.toast('Đã chuyển sang: ' + tracks[currentIndex].title);
    }

    audio.addEventListener('timeupdate', function () {
      if (audio.duration && isFinite(audio.duration)) {
        const pct = (audio.currentTime / audio.duration) * 100;
        progressEl.style.width = pct.toFixed(1) + '%';
      }
    });

    audio.addEventListener('play', function () {
      isPlaying = true;
      updateUI();
    });

    audio.addEventListener('pause', function () {
      isPlaying = false;
      updateUI();
    });

    audio.addEventListener('error', function () {
      isPlaying = false;
      updateUI();
    });

    playBtn.addEventListener('click', togglePlay);
    nextBtn.addEventListener('click', nextTrack);
    muteBtn.addEventListener('click', toggleMute);

    if (volumeSlider) {
      volumeSlider.addEventListener('input', function () {
        setVolumePercent(Number(volumeSlider.value));
      });
    }

    audio.volume = targetVol;
    audio.muted = isMuted;
    loadTrack(0, false);

    return {
      play: play,
      pause: pause,
      togglePlay: togglePlay,
      setVolumePercent: setVolumePercent,
      setTrack: function (index, autoPlay) {
        if (index !== currentIndex) {
          loadTrack(index, Boolean(autoPlay));
        } else if (autoPlay && !isPlaying) {
          play();
        }
      },
      getTrackIndex: function () {
        return currentIndex;
      },
    };
  }

  Atelier.createAudioPlayer = createAudioPlayer;
})(window);

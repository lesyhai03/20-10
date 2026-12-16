/* ==========================================================================
   Atelier 20/10 — Dual-Track Luxury Audio Engine (Smooth Fade + Equalizer)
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
    const titleEl = document.getElementById('audio-track-title');
    const artistEl = document.getElementById('audio-track-artist');
    const progressEl = document.getElementById('audio-progress-fill');

    const tracks = Atelier.TRACKS;
    let currentIndex = 0;
    let isPlaying = false;
    let isMuted = false;
    let fadeTimer = null;
    const TARGET_VOL = 0.38;

    function updateUI() {
      const track = tracks[currentIndex] || tracks[0];
      titleEl.textContent = track.title;
      artistEl.textContent = track.artist;

      deck.classList.toggle('is-playing', isPlaying && !isMuted);
      playBtn.setAttribute('aria-pressed', String(isPlaying));
      playBtn.setAttribute('aria-label', isPlaying ? 'Tạm dừng nhạc nền' : 'Phát nhạc nền');
      iconPlay.hidden = isPlaying;
      iconPause.hidden = !isPlaying;

      muteBtn.setAttribute('aria-pressed', String(isMuted));
      muteBtn.setAttribute('aria-label', isMuted ? 'Bật tiếng nhạc nền' : 'Tắt tiếng nhạc nền');
      iconVol.hidden = isMuted;
      iconMuted.hidden = !isMuted;
    }

    function fadeVolume(to, durationMs) {
      if (fadeTimer) {
        global.clearInterval(fadeTimer);
        fadeTimer = null;
      }
      const steps = 18;
      const startVol = audio.volume;
      const delta = (to - startVol) / steps;
      let step = 0;
      fadeTimer = global.setInterval(function () {
        step++;
        if (step >= steps) {
          audio.volume = Math.max(0, Math.min(1, to));
          global.clearInterval(fadeTimer);
          fadeTimer = null;
          return;
        }
        audio.volume = Math.max(0, Math.min(1, startVol + delta * step));
      }, Math.max(16, Math.floor(durationMs / steps)));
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
      if (!isMuted) {
        audio.volume = 0.02;
      }
      const promise = audio.play();
      if (promise && typeof promise.then === 'function') {
        promise
          .then(function () {
            isPlaying = true;
            if (!isMuted) fadeVolume(TARGET_VOL, 850);
            updateUI();
          })
          .catch(function () {
            isPlaying = false;
            updateUI();
            Atelier.toast('Trình duyệt đang tạm chặn tự phát nhạc. Hãy nhấn nút Phát ở góc phải dưới.');
          });
      } else {
        isPlaying = true;
        if (!isMuted) audio.volume = TARGET_VOL;
        updateUI();
      }
    }

    function pause() {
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
      isMuted = !isMuted;
      audio.muted = isMuted;
      if (!isMuted && isPlaying) {
        fadeVolume(TARGET_VOL, 320);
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

    loadTrack(0, false);

    return {
      play: play,
      pause: pause,
      togglePlay: togglePlay,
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

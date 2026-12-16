/* ==========================================================================
   Atelier 20/10 — Data, Curated Copy, Presets & URL Codec
   ========================================================================== */
(function (global) {
  'use strict';

  const Atelier = (global.Atelier2010 = global.Atelier2010 || {});

  Atelier.STORAGE_KEYS = {
    THEME: 'atelier2010_theme',
    VOLUME: 'atelier2010_volume_v1',
    BOUQUET: 'atelier2010_bouquet_v1',
    WISHES: 'atelier2010_wishes_v1',
    LIKED_WISHES: 'atelier2010_liked_wishes_v1',
    ROSE_ACCEPTED: 'atelier2010_rose_accepted_v1',
    CUSTOM_CARD: 'atelier2010_custom_card_v1',
  };

  Atelier.TRACKS = [
    {
      id: 0,
      title: 'Giai Điệu 20/10',
      artist: 'Bản hòa tấu dịu êm',
      src: './music/nhac.mp3',
    },
    {
      id: 1,
      title: 'I Do — 911',
      artist: 'Giai điệu lãng mạn',
      src: './music/I-Do-911.mp3',
    },
  ];

  Atelier.DEFAULT_CARD = {
    recipient: 'Một nửa xinh đẹp của thế giới',
    sender: 'Your friend',
    track: 0,
    milestone: '',
    message: [
      'Chúc mừng 20/10 đến những bông hoa rực rỡ nhất – một nửa xinh đẹp của thế giới!',
      'Dù cậu là ai, đang ở đâu, mới quen hay là bạn học cũ nè, tớ đều nhớ tới các cậu và gửi tặng bức thư nhỏ thật chân thành này.',
      'Nhân ngày 20/10, tớ xin chúc cậu mãi xinh đẹp, đáng yêu và luôn hạnh phúc. Chúc cậu luôn gặp thật nhiều may mắn trong cuộc sống, bình an và vui vẻ mọi lúc mọi nơi.',
      'Chúc cậu một ngày 20/10 thật dịu dàng, rạng rỡ và tràn đầy yêu thương.',
    ].join('\n'),
  };

  Atelier.PRESETS = [
    {
      id: 'friend',
      label: 'Bạn bè tinh tế',
      recipient: 'Một nửa xinh đẹp của thế giới',
      sender: 'Your friend',
      message: Atelier.DEFAULT_CARD.message,
    },
    {
      id: 'mother',
      label: 'Gửi Mẹ kính yêu',
      recipient: 'Mẹ yêu của con',
      sender: 'Con của Mẹ',
      message: [
        'Chúc mừng ngày 20/10 người phụ nữ tuyệt vời và dịu dàng nhất cuộc đời con!',
        'Cảm ơn Mẹ vì những hy sinh thầm lặng, vì bữa cơm ấm áp và vòng tay luôn rộng mở mỗi khi con trở về.',
        'Con mong Mẹ luôn thật nhiều sức khỏe, an nhiên mỗi sớm mai và mãi giữ nụ cười rạng rỡ trên môi.',
        'Con thương Mẹ rất nhiều — không chỉ hôm nay mà trong từng ngày bình dị của cuộc sống.',
      ].join('\n'),
    },
    {
      id: 'love',
      label: 'Gửi Người thương',
      recipient: 'Em — đóa hoa đẹp nhất',
      sender: 'Người luôn thương em',
      message: [
        'Chúc mừng 20/10 em yêu — điều ngọt ngào nhất làm dịu lại mọi bộn bề trong thế giới của anh.',
        'Cảm ơn em đã luôn ở bên, sẻ chia từng niềm vui nhỏ bé và mang đến thật nhiều ánh sáng ấm áp mỗi ngày.',
        'Mong em mãi giữ nét hồn nhiên, rạng rỡ, bình an và luôn cảm nhận được rằng em được yêu thương trọn vẹn.',
        'Hôm nay và thật nhiều mùa hoa sau nữa, anh vẫn muốn tự tay trao tặng em những đóa hồng đẹp nhất.',
      ].join('\n'),
    },
    {
      id: 'colleague',
      label: 'Gửi Đồng nghiệp',
      recipient: 'Các chị em đồng nghiệp tuyệt vời',
      sender: 'Từ cả tập thể',
      message: [
        'Chúc mừng Ngày Phụ nữ Việt Nam 20/10 đến những bông hoa tài năng và đầy nhiệt huyết của tập thể mình!',
        'Cảm ơn các bạn đã luôn mang đến năng lượng tích cực, sự chỉn chu và những tiếng cười ấm áp nơi công sở.',
        'Chúc các bạn luôn tự tin, tỏa sáng trong sự nghiệp, hạnh phúc trong cuộc sống và lúc nào cũng rạng ngời sức sống.',
        'Chúc một ngày 20/10 ngập tràn hoa thơm, quà xinh và niềm vui bất ngờ!',
      ].join('\n'),
    },
  ];

  Atelier.TRIBUTES = [
    {
      id: 'radiance',
      numeral: 'I',
      flower: 'Hoa Hồng Nhung',
      title: 'Rực Rỡ & Tỏa Sáng',
      message: 'Chúc bạn luôn tự tin bước đi theo ánh sáng của riêng mình — kiêu hãnh, rạng ngời và không bao giờ thôi tỏa hương giữa cuộc đời.',
      iconPath: '<path d="M12 3c2.5 2.5 4 5.2 4 7.5a4 4 0 1 1-8 0C8 8.2 9.5 5.5 12 3Z"/><path d="M12 14.5V21"/><path d="M12 17.5c-2.6 0-4.6-1.4-5.5-3.5"/><path d="M12 18.8c2.4 0 4.2-1.2 5-3"/>',
    },
    {
      id: 'serenity',
      numeral: 'II',
      flower: 'Hoa Anh Đào',
      title: 'Bình An & Dịu Dàng',
      message: 'Mong những ngày bình thường của bạn cũng nhẹ nhàng như cánh anh đào trong gió sớm — đủ chậm để thưởng thức, đủ êm để mỉm cười.',
      iconPath: '<circle cx="12" cy="12" r="2.2"/><path d="M12 3.5c2 2 2 5 0 6.3-2-1.3-2-4.3 0-6.3Z"/><path d="M20 9.4c-1.3 2.5-4.1 3.4-5.9 1.9.7-2.2 3.5-3.1 5.9-1.9Z"/><path d="M17 18.8c-2.7-.4-4.5-2.7-3.7-4.9 2.3.1 4.1 2.4 3.7 4.9Z"/><path d="M7 18.8c-.4-2.5 1.4-4.8 3.7-4.9.8 2.2-1 4.5-3.7 4.9Z"/><path d="M4 9.4c2.4-1.2 5.2-.3 5.9 1.9-1.8 1.5-4.6.6-5.9-1.9Z"/>',
    },
    {
      id: 'grace',
      numeral: 'III',
      flower: 'Hoa Lan Hồ Điệp',
      title: 'Thanh Lịch & Khí Chất',
      message: 'Sự tinh tế không đến từ ồn ào, mà từ nét điềm tĩnh và trái tim giàu lòng nhân ái. Chúc bạn mãi giữ khí chất thanh tao riêng biệt.',
      iconPath: '<path d="M12 4c3 0 5 2.4 5 5.2 0 2.2-1.5 4.2-5 5.8-3.5-1.6-5-3.6-5-5.8C7 6.4 9 4 12 4Z"/><path d="M7 9.5C4.5 9.5 3 11.2 3 13.5c0 2 1.8 3.5 4.5 3.5"/><path d="M17 9.5c2.5 0 4 1.7 4 4 0 2-1.8 3.5-4.5 3.5"/><path d="M12 15v6"/>',
    },
    {
      id: 'joy',
      numeral: 'IV',
      flower: 'Hoa Hướng Dương',
      title: 'Lạc Quan & May Mắn',
      message: 'Dù trời có vài cơn mưa bất chợt, mong bạn luôn mang theo nắng ấm trong lòng và gặp những điều lành dịu dàng nhất trên mọi hành trình.',
      iconPath: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
    },
    {
      id: 'beloved',
      numeral: 'V',
      flower: 'Hoa Mẫu Đơn',
      title: 'Trọn Vẹn Yêu Thương',
      message: 'Chúc bạn luôn được nâng niu, lắng nghe và trân trọng — không chỉ vào ngày 20/10, mà trong từng khoảnh khắc nhỏ nhất của cuộc đời.',
      iconPath: '<path d="M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7Z"/>',
    },
    {
      id: 'dreams',
      numeral: 'VI',
      flower: 'Hoa Tulip Vàng',
      title: 'Ước Mơ Nở Hoa',
      message: 'Mọi dự định ấp ủ đều xứng đáng được đơm hoa kết trái. Chúc bạn đủ dũng cảm để theo đuổi điều mình yêu và đủ thong dong để tận hưởng thành quả.',
      iconPath: '<path d="M12 21V11"/><path d="M12 11c-3.8 0-6-2.5-6-6.5 2.5.4 4.4 1.6 6 3.5 1.6-1.9 3.5-3.1 6-3.5 0 4-2.2 6.5-6 6.5Z"/><path d="M12 16c-2.5 0-4.5-1.2-5.5-3"/><path d="M12 18c2.3 0 4.2-1 5-2.6"/>',
    },
  ];

  Atelier.SEEDED_WISHES = [
    {
      id: 'seed-1',
      author: 'Minh Khang',
      category: 'Gia đình',
      text: 'Chúc Mẹ và chị gái luôn mạnh khỏe, an vui và giữ mãi nụ cười ấm áp trong từng ngày bình yên của gia đình mình.',
      likes: 18,
      createdAt: '20/10 · 08:15',
      isUser: false,
    },
    {
      id: 'seed-2',
      author: 'Lan Phương',
      category: 'Bạn bè',
      text: 'Gửi hội bạn thân: mong tụi mình dù bận rộn đến đâu vẫn luôn dành thời gian yêu thương bản thân, đi thật nhiều nơi và cười thật giòn tan!',
      likes: 24,
      createdAt: '20/10 · 09:02',
      isUser: false,
    },
    {
      id: 'seed-3',
      author: 'Tuấn Anh',
      category: 'Yêu thương',
      text: 'Cảm ơn em đã biến những ngày bình thường nhất trở thành kỷ niệm đáng nhớ. Chúc em 20/10 ngập tràn hoa và sự dịu dàng.',
      likes: 31,
      createdAt: '20/10 · 09:40',
      isUser: false,
    },
    {
      id: 'seed-4',
      author: 'Hoàng Nam',
      category: 'Đồng nghiệp',
      text: 'Chúc các chị em văn phòng lúc nào cũng rạng rỡ, công việc hanh thông, thưởng đầy túi và luôn giữ vững nguồn năng lượng tuyệt vời!',
      likes: 14,
      createdAt: '20/10 · 10:12',
      isUser: false,
    },
  ];

  /* Safe localStorage helpers */
  Atelier.storage = {
    get: function (key, fallback) {
      try {
        const raw = global.localStorage.getItem(key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (_err) {
        return fallback;
      }
    },
    set: function (key, value) {
      try {
        global.localStorage.setItem(key, JSON.stringify(value));
      } catch (_err) {
        /* Ignore storage quota or private mode errors */
      }
    },
  };

  /* URL Personalization Codec */
  Atelier.readCardFromURL = function () {
    const params = new URLSearchParams(global.location.search);
    const hasCustom = params.has('to') || params.has('from') || params.has('msg') || params.has('date');
    if (!hasCustom) {
      return null;
    }

    const clean = function (val, maxLen, fallback) {
      if (typeof val !== 'string') return fallback;
      const trimmed = val.trim();
      return trimmed ? trimmed.slice(0, maxLen) : fallback;
    };

    const trackNum = Number(params.get('track'));
    return {
      recipient: clean(params.get('to'), 60, Atelier.DEFAULT_CARD.recipient),
      sender: clean(params.get('from'), 50, Atelier.DEFAULT_CARD.sender),
      message: clean(params.get('msg'), 600, Atelier.DEFAULT_CARD.message),
      track: trackNum === 1 ? 1 : 0,
      milestone: /^\d{4}-\d{2}-\d{2}$/.test(params.get('date') || '') ? params.get('date') : '',
      theme: params.get('theme') === 'dark' ? 'dark' : params.get('theme') === 'light' ? 'light' : null,
    };
  };

  Atelier.buildShareURL = function (cardState, theme) {
    const url = new URL(global.location.href);
    url.search = '';
    url.hash = '';
    url.searchParams.set('to', cardState.recipient);
    url.searchParams.set('from', cardState.sender);
    url.searchParams.set('msg', cardState.message);
    url.searchParams.set('track', String(cardState.track || 0));
    if (cardState.milestone) {
      url.searchParams.set('date', cardState.milestone);
    }
    if (theme === 'dark' || theme === 'light') {
      url.searchParams.set('theme', theme);
    }
    return url.toString();
  };

  /* Accessible Toast Notification Helper */
  Atelier.toast = function (message, options) {
    const region = document.getElementById('toast-region');
    if (!region) return;

    const opts = options || {};
    const duration = opts.duration || 4000;
    const toast = document.createElement('div');
    toast.className = 'toast';

    const textSpan = document.createElement('span');
    textSpan.textContent = message;
    toast.appendChild(textSpan);

    let dismissed = false;
    const removeToast = function () {
      if (dismissed) return;
      dismissed = true;
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 180ms ease, transform 180ms ease';
      global.setTimeout(function () {
        if (toast.parentNode) toast.parentNode.removeChild(toast);
      }, 200);
    };

    if (typeof opts.onUndo === 'function') {
      const undoBtn = document.createElement('button');
      undoBtn.type = 'button';
      undoBtn.className = 'toast-undo';
      undoBtn.textContent = opts.undoLabel || 'Hoàn tác';
      undoBtn.addEventListener('click', function () {
        opts.onUndo();
        removeToast();
      });
      toast.appendChild(undoBtn);
    }

    region.appendChild(toast);
    global.setTimeout(removeToast, duration);
  };
})(window);

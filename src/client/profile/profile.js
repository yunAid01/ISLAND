(() => {
  'use strict';
  // Original couple illustrations based on our character sheet (#43).
  // Paint once, not in the game's animation loop.
  function sticker(profile) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    canvas.className = 'kkuik-sticker';
    canvas.setAttribute('aria-hidden', 'true');
    const g = canvas.getContext('2d');
    if (!g) return null;
    const park = profile === 'park', ink = '#332732', skin = '#ffe1c7';
    g.lineCap = g.lineJoin = 'round';
    const path = (d, fill, width = 2.8) => {
      const p = new Path2D(d);
      if (fill) { g.fillStyle = fill; g.fill(p); }
      if (width) { g.strokeStyle = ink; g.lineWidth = width; g.stroke(p); }
    };
    const oval = (x, y, rx, ry, fill, stroke = false) => {
      g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
      g.fillStyle = fill; g.fill();
      if (stroke) { g.strokeStyle = ink; g.lineWidth = 2.8; g.stroke(); }
    };
    oval(64,64,61,61,'#fff8e9');
    oval(64,64,56,56,park?'#e9f2b8':'#d8ebf6');
    if (park) {
      path('M31 66 Q12 84 24 102 Q38 103 43 82Z','#342a32');
      path('M97 66 Q116 84 104 102 Q90 103 85 82Z','#342a32');
      oval(28,88,5,3,'#ee8f9b'); oval(100,88,5,3,'#ee8f9b');
    }
    path('M31 117 Q30 97 49 94 L79 94 Q98 97 97 117 Q65 126 31 117Z',park?'#b1d65a':'#81bddd');
    path('M48 96 Q64 111 80 96','#fff3db',2);
    oval(25,64,10,12,skin,true); oval(103,64,10,12,skin,true);
    path('M26 39 Q30 18 64 18 Q100 18 103 47 L102 76 Q96 99 64 101 Q30 99 26 76Z',skin);
    if (park) {
      path('M25 56 Q14 37 30 22 Q42 5 64 8 Q91 5 103 27 Q115 46 102 61 L95 46 Q90 60 82 47 Q76 62 68 47 Q61 62 54 47 Q46 61 40 46 L32 60Z','#342a32');
    } else {
      path('M25 56 Q13 40 29 22 Q44 5 65 11 Q87 4 103 24 Q115 43 102 61 L96 48 Q77 53 60 32 Q47 51 29 57Z','#342a32');
      path('M37 30 Q49 18 61 20 M68 19 Q87 18 96 32',null,1.5);
    }
    for (const x of [46,82]) {
      oval(x<64?34:94,78,8,4.4,'#f69b91');
      if (park) {
        oval(x,65,11,7.3,ink);
        oval(x,64,7.6,4.2,'#fff9ed');
      } else {
        path('M'+(x-11)+' 62 Q'+x+' 64 '+(x+11)+' 60 Q'+(x+8)+' 76 '+(x-5)+' 70Z',ink,1.7);
        oval(x-3,65,3.4,1.5,'#fff9ed');
      }
    }
    if (park) {
      path('M53 80 Q64 77 76 80 Q73 95 64 95 Q55 94 53 80Z','#f08f98');
    } else {
      path('M52 81 Q65 89 78 77',null,3);
      path('M63 70 L61 75',null,1.5);
    }
    return canvas;
  }
  function decorateProfiles(dialog) {
    const title = document.querySelector('header > section > strong');
    if (title && !title.querySelector('.kkuik-pair')) {
      const portraits = ['yun','park'].map(sticker);
      if (portraits.every(Boolean)) {
        const pair = document.createElement('span');
        pair.className = 'kkuik-pair';
        pair.setAttribute('aria-hidden','true');
        pair.append(...portraits);
        title.classList.add('kkuik-title');
        title.append(pair);
      }
    }
    for (const button of dialog.querySelectorAll('[data-profile]')) {
      const icon = button.querySelector('span');
      if (!icon || icon.querySelector('.kkuik-sticker')) continue;
      if (!['yun','park'].includes(button.dataset.profile)) continue;
      const portrait = sticker(button.dataset.profile);
      if (portrait) icon.replaceChildren(portrait);
    }
  }
  const pickers = new WeakMap();
  window.createProfilePicker = (dialog, onSelect) => {
    if (pickers.has(dialog)) return pickers.get(dialog);
    decorateProfiles(dialog);
    const feedback = dialog.querySelector('[role="status"]');
    const setStatus = message => { feedback.textContent = message; };
    dialog.addEventListener('cancel', event => event.preventDefault());
    for (const button of dialog.querySelectorAll('[data-profile]')) {
      button.addEventListener('click', () => onSelect(button.dataset.profile));
    }
    const picker = {
      setStatus,
      show(message = '') { setStatus(message); if (!dialog.open) dialog.showModal(); },
      close() { if (dialog.open) dialog.close(); }
    };
    pickers.set(dialog, picker);
    return picker;
  };
})();

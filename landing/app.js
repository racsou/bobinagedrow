(function () {
  // Mobile Navigation Drawer
  const menuBtn = document.getElementById('menu-toggle');
  const mobileMenu = document.getElementById('mobile-menu');
  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const isOpen = !mobileMenu.hasAttribute('hidden');
      if (isOpen) {
        mobileMenu.setAttribute('hidden', '');
        menuBtn.setAttribute('aria-expanded', 'false');
      } else {
        mobileMenu.removeAttribute('hidden');
        menuBtn.setAttribute('aria-expanded', 'true');
      }
    });
    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.setAttribute('hidden', '');
        menuBtn.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // If opened directly via landing/index.html alongside dist/, point studio buttons to ../dist/index.html
  if (window.location.pathname.includes('/landing/')) {
    ['nav-studio-btn', 'mobile-studio-btn', 'hero-studio-btn', 'card-studio-btn'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.setAttribute('href', '../dist/index.html');
    });
  }

  // Interactive 2D Mathematical Stator Preview
  const PRESETS = {
    'three-phase': {
      subtitle: '24-slot 4-pole distributed bobinage (U / V / W)',
      slots: 24,
      od: 140,
      id: 86,
      depth: 15,
      width: 5.5,
      wires: [
        [1, 7, '#EF4444', 'U1'],
        [2, 8, '#EF4444', 'U2'],
        [5, 11, '#2563EB', 'V1'],
        [6, 12, '#2563EB', 'V2'],
        [9, 15, '#16A34A', 'W1'],
        [10, 16, '#16A34A', 'W2'],
      ],
    },
    'water-pump': {
      subtitle: '12-slot single-phase water-pump motor (Main + Aux)',
      slots: 12,
      od: 112,
      id: 64,
      depth: 14,
      width: 7.5,
      wires: [
        [1, 6, '#EF4444', 'Main'],
        [7, 12, '#EF4444', 'Main'],
        [3, 8, '#2563EB', 'Aux'],
        [9, 2, '#2563EB', 'Aux'],
      ],
    },
  };

  let activePresetKey = 'three-phase';
  let selectedSlot = 1;

  const svg = document.getElementById('landing-stator-svg');
  const subtitleEl = document.getElementById('preset-subtitle');
  const pitchPill = document.getElementById('pitch-pill');
  const slotPill = document.getElementById('slot-pill');

  function polar(radius, deg) {
    const rad = (deg * Math.PI) / 180;
    return { x: radius * Math.cos(rad), y: radius * Math.sin(rad) };
  }

  function renderDiagram() {
    if (!svg) return;
    const p = PRESETS[activePresetKey];
    const outerR = p.od / 2;
    const innerR = p.id / 2;
    const pitch = 360 / p.slots;
    const halfSpan = p.od * 0.66;
    svg.setAttribute('viewBox', `${-halfSpan} ${-halfSpan} ${halfSpan * 2} ${halfSpan * 2}`);

    if (subtitleEl) subtitleEl.textContent = p.subtitle;
    if (pitchPill) pitchPill.textContent = `Tap any slot • ${p.slots} slots (${pitch.toFixed(1)}° pitch)`;

    const slotAnchors = new Map();
    const parts = [];

    // Centerlines
    parts.push(
      `<line x1="${-outerR * 1.12}" y1="0" x2="${outerR * 1.12}" y2="0" stroke="#0CA3FF" stroke-width="0.45" stroke-dasharray="3 2" opacity="0.55" />`,
      `<line x1="0" y1="${-outerR * 1.12}" x2="0" y2="${outerR * 1.12}" stroke="#0CA3FF" stroke-width="0.45" stroke-dasharray="3 2" opacity="0.55" />`,
      `<circle cx="0" cy="0" r="${outerR}" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.2" />`,
      `<circle cx="0" cy="0" r="${innerR}" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.0" />`,
      `<circle cx="0" cy="0" r="1.4" fill="#0CA3FF" />`,
    );

    for (let i = 0; i < p.slots; i++) {
      const slotNum = i + 1;
      const svgDeg = -90 + i * pitch;
      const displayDeg = i * pitch;
      const rad = (svgDeg * Math.PI) / 180;
      const nx = -Math.sin(rad);
      const ny = Math.cos(rad);
      const hw = p.width / 2;
      const baseR = innerR + 1.2;
      const topR = innerR + p.depth;

      const p1 = polar(baseR, svgDeg);
      const p2 = polar(topR, svgDeg);
      const pts = [
        `${(p1.x - nx * hw).toFixed(2)},${(p1.y - ny * hw).toFixed(2)}`,
        `${(p2.x - nx * hw * 1.15).toFixed(2)},${(p2.y - ny * hw * 1.15).toFixed(2)}`,
        `${(p2.x + nx * hw * 1.15).toFixed(2)},${(p2.y + ny * hw * 1.15).toFixed(2)}`,
        `${(p1.x + nx * hw).toFixed(2)},${(p1.y + ny * hw).toFixed(2)}`,
      ].join(' ');

      const anchor = polar(innerR - 1.5, svgDeg);
      const numPos = polar(topR + 6, svgDeg);
      slotAnchors.set(slotNum, { anchor, displayDeg });

      const isSelected = selectedSlot === slotNum;
      parts.push(
        `<polygon data-slot="${slotNum}" points="${pts}" fill="${isSelected ? '#BAE6FD' : '#FFFFFF'}" stroke="${isSelected ? '#0CA3FF' : '#1E293B'}" stroke-width="${isSelected ? '1.1' : '0.7'}" style="cursor:pointer" />`,
        `<text data-slot="${slotNum}" x="${numPos.x.toFixed(2)}" y="${numPos.y.toFixed(2)}" font-size="4.4" font-weight="700" fill="${isSelected ? '#0284C7' : '#334155'}" text-anchor="middle" dominant-baseline="central" style="cursor:pointer;user-select:none">${slotNum}</text>`,
      );
    }

    p.wires.forEach(([fromSlot, toSlot, color, label], idx) => {
      const a = slotAnchors.get(fromSlot)?.anchor;
      const b = slotAnchors.get(toSlot)?.anchor;
      if (!a || !b) return;
      const midX = (a.x + b.x) / 2;
      const midY = (a.y + b.y) / 2;
      const ctrlScale = 0.28 + (idx % 2) * 0.14;
      const cx = midX * ctrlScale;
      const cy = midY * ctrlScale;
      const lx = 0.25 * a.x + 0.5 * cx + 0.25 * b.x;
      const ly = 0.25 * a.y + 0.5 * cy + 0.25 * b.y;
      parts.push(
        `<path d="M ${a.x.toFixed(2)} ${a.y.toFixed(2)} Q ${cx.toFixed(2)} ${cy.toFixed(2)} ${b.x.toFixed(2)} ${b.y.toFixed(2)}" fill="none" stroke="${color}" stroke-width="1.9" stroke-linecap="round" opacity="0.92" pointer-events="none" />`,
        `<rect x="${(lx - 4.8).toFixed(2)}" y="${(ly - 2.6).toFixed(2)}" width="9.6" height="5.2" rx="1.2" fill="#FFFFFF" stroke="${color}" stroke-width="0.4" pointer-events="none" />`,
        `<text x="${lx.toFixed(2)}" y="${ly.toFixed(2)}" font-size="3.1" font-weight="700" fill="${color}" text-anchor="middle" dominant-baseline="central" pointer-events="none">${label}</text>`,
      );
    });

    svg.innerHTML = parts.join('');
    const info = slotAnchors.get(selectedSlot);
    if (slotPill && info) {
      slotPill.textContent = `Slot ${selectedSlot} • ${info.displayDeg.toFixed(1)}°`;
    }
  }

  if (svg) {
    svg.addEventListener('click', (e) => {
      const target = e.target;
      if (!(target instanceof Element)) return;
      const slotAttr = target.getAttribute('data-slot');
      if (!slotAttr) return;
      selectedSlot = Number(slotAttr);
      renderDiagram();
    });
  }

  document.querySelectorAll('.preset-tab').forEach((btn) => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-preset');
      if (!key || !(key in PRESETS)) return;
      activePresetKey = key;
      selectedSlot = 1;
      document.querySelectorAll('.preset-tab').forEach((t) => t.classList.remove('active'));
      btn.classList.add('active');
      renderDiagram();
    });
  });

  renderDiagram();
})();

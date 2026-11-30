/* ==========================================================================
   PetBed — Simulador Arquitectonico 3D-Vector A Medida (2-3 Tonos + Escala)
   ========================================================================== */

window.PETBED_SIM = (function () {
  let svgUid = 0;

  function getSwatch(id) {
    const map = window.PETBED_DATA.PALETTE_MAP;
    return map[id] || map.crema;
  }

  function toneFill(swatch, zoneIdx, uid) {
    return swatch.pattern === 'leopard' ? `url(#pb-leopard-${zoneIdx}-${uid})` : `url(#pb-grad-${zoneIdx}-${uid})`;
  }

  function toneCylFill(swatch, zoneIdx, uid) {
    return swatch.pattern === 'leopard' ? `url(#pb-leopard-${zoneIdx}-${uid})` : `url(#pb-cyl-${zoneIdx}-${uid})`;
  }

  function escapeXml(str) {
    return String(str).replace(/[<>&'"]/g, (ch) => ({
      '<': '&lt;', '>': '&gt;', '&': '&amp;', "'": '&apos;', '"': '&quot;'
    }[ch]));
  }

  function buildDefs(c1, c2, c3, uid) {
    const tones = [c1, c2, c3];
    const grads = tones.map((c, idx) => `
      <linearGradient id="pb-grad-${idx + 1}-${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${c.light}"/>
        <stop offset="52%" stop-color="${c.hex}"/>
        <stop offset="100%" stop-color="${c.dark}"/>
      </linearGradient>
      <linearGradient id="pb-cyl-${idx + 1}-${uid}" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="${c.dark}"/>
        <stop offset="28%" stop-color="${c.light}"/>
        <stop offset="65%" stop-color="${c.hex}"/>
        <stop offset="100%" stop-color="${c.dark}"/>
      </linearGradient>
      <pattern id="pb-leopard-${idx + 1}-${uid}" width="24" height="24" patternUnits="userSpaceOnUse">
        <rect width="24" height="24" fill="${c.hex}"/>
        <path d="M5 4c2-1 4 1 3 3s-4 2-4 0 0-2 1-3zm12 3c2 0 3 2 2 4s-3 1-3-1 0-3 1-3zM9 15c2-1 4 1 3 3s-4 1-4-1 0-2 1-2zm10 1c2 0 3 2 2 3s-3 2-3 0 0-3 1-3z" fill="#3a2312" opacity="0.72"/>
        <circle cx="13" cy="10" r="1.4" fill="#3a2312" opacity="0.6"/>
        <circle cx="4" cy="18" r="1.2" fill="#3a2312" opacity="0.55"/>
      </pattern>
    `).join('');

    return `
      <defs>
        ${grads}
        <linearGradient id="pb-sisal-cyl-${uid}" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stop-color="#b8a179"/>
          <stop offset="30%" stop-color="#f3e9cf"/>
          <stop offset="68%" stop-color="#dfd0ad"/>
          <stop offset="100%" stop-color="#a89068"/>
        </linearGradient>
        <pattern id="pb-sisal-tex-${uid}" width="12" height="5" patternUnits="userSpaceOnUse">
          <path d="M0 1.5h12M0 4h12" stroke="#8a714c" stroke-width="1.05" opacity="0.55"/>
          <path d="M2 0v5M8 0v5" stroke="#fff7e6" stroke-width="0.6" opacity="0.45"/>
        </pattern>
        <pattern id="pb-waffle-${uid}" width="8" height="8" patternUnits="userSpaceOnUse">
          <path d="M0 4h8M4 0v8" stroke="rgba(255,255,255,0.16)" stroke-width="0.75"/>
          <path d="M0 7.5h8M7.5 0v8" stroke="rgba(0,0,0,0.09)" stroke-width="0.75"/>
        </pattern>
        <linearGradient id="pb-glass-${uid}" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="rgba(255,255,255,0.82)"/>
          <stop offset="100%" stop-color="rgba(195,222,244,0.34)"/>
        </linearGradient>
        <radialGradient id="pb-shadow-${uid}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="rgba(25,18,12,0.38)"/>
          <stop offset="65%" stop-color="rgba(25,18,12,0.14)"/>
          <stop offset="100%" stop-color="rgba(25,18,12,0)"/>
        </radialGradient>
        <filter id="pb-soft-drop-${uid}" x="-18%" y="-18%" width="136%" height="136%">
          <feDropShadow dx="0" dy="10" stdDeviation="9" flood-color="#1a130c" flood-opacity="0.24"/>
        </filter>
      </defs>
    `;
  }

  // Plataforma 3D con bisel superior luminoso, frente con textura y sombra inferior
  function slab3D(x, y, w, h, fill, swatch, waffleUrl) {
    return `
      <g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${fill}"/>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${waffleUrl}" opacity="0.65"/>
        <rect x="${x + 3}" y="${y + 1.5}" width="${w - 6}" height="4.5" rx="3" fill="${swatch.light}" opacity="0.62"/>
        <rect x="${x + 1}" y="${y + h - 5.5}" width="${w - 2}" height="5.5" rx="3.5" fill="${swatch.dark}" opacity="0.48"/>
      </g>
    `;
  }

  // Columna cilindrica 3D con cabuya opcional y aros de acabado
  function post3D(x, y, w, h, cylFill, hasSisal = true, sisalCylUrl, sisalTexUrl) {
    if (!hasSisal || h < 50) {
      return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${cylFill}"/>`;
    }
    const pad = Math.min(20, Math.round(h * 0.16));
    const sh = h - pad * 2;
    return `
      <g>
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" fill="${cylFill}"/>
        <rect x="${x}" y="${y + pad}" width="${w}" height="${sh}" fill="${sisalCylUrl}"/>
        <rect x="${x}" y="${y + pad}" width="${w}" height="${sh}" fill="${sisalTexUrl}"/>
        <line x1="${x}" y1="${y + pad}" x2="${x + w}" y2="${y + pad}" stroke="rgba(0,0,0,0.26)" stroke-width="1.4"/>
        <line x1="${x}" y1="${y + pad + sh}" x2="${x + w}" y2="${y + pad + sh}" stroke="rgba(0,0,0,0.26)" stroke-width="1.4"/>
      </g>
    `;
  }

  function catEarPath(cx, cy, w, h) {
    const x0 = cx - w / 2;
    const x1 = cx + w / 2;
    const topY = cy - h / 2;
    const botY = cy + h / 2;
    return `
      M ${x0 + w * 0.14} ${cy - h * 0.1}
      L ${x0 + w * 0.08} ${topY}
      L ${cx - w * 0.16} ${topY + h * 0.22}
      Q ${cx} ${topY + h * 0.16} ${cx + w * 0.16} ${topY + h * 0.22}
      L ${x1 - w * 0.08} ${topY}
      L ${x1 - w * 0.14} ${cy - h * 0.1}
      C ${x1 + w * 0.02} ${cy + h * 0.35} ${cx + w * 0.28} ${botY} ${cx} ${botY}
      C ${cx - w * 0.28} ${botY} ${x0 - w * 0.02} ${cy + h * 0.35} ${x0 + w * 0.14} ${cy - h * 0.1} Z
    `;
  }

  function plaqueSvg(x, y, text) {
    const label = (text || 'PETBED').trim().slice(0, 14).toUpperCase();
    return `
      <g transform="translate(${x}, ${y})">
        <rect x="-48" y="-11.5" width="96" height="23" rx="7" fill="#17161b" stroke="#e5c683" stroke-width="1.5"/>
        <rect x="-45" y="-8.5" width="90" height="17" rx="5" fill="none" stroke="rgba(255,255,255,0.2)" stroke-width="0.7"/>
        <text x="0" y="3.8" text-anchor="middle" fill="#f7e4b2" font-family="Inter, sans-serif" font-size="9.5" font-weight="800" letter-spacing="1.7">${escapeXml(label)}</text>
      </g>
    `;
  }

  // Silueta de gato sentado (~40cm reales) para escala visual
  function catScaleSvg(x, y) {
    return `
      <g transform="translate(${x}, ${y})" opacity="0.92">
        <path d="M0 0 C-14 0 -19 -14 -16 -28 C-14 -38 -11 -45 -11 -52 L-14 -64 L-5 -56 C-2 -57 2 -57 5 -56 L14 -64 L11 -52 C11 -45 14 -38 16 -28 C19 -14 14 0 0 0 Z" fill="rgba(24,23,28,0.88)" stroke="#fff" stroke-width="1.4"/>
        <path d="M12 -6 C24 -6 30 -16 26 -28" fill="none" stroke="rgba(24,23,28,0.88)" stroke-width="5" stroke-linecap="round"/>
        <circle cx="-4.5" cy="-47" r="1.5" fill="#f2a679"/>
        <circle cx="4.5" cy="-47" r="1.5" fill="#f2a679"/>
        <rect x="-29" y="6" width="58" height="17" rx="8.5" fill="rgba(24,23,28,0.84)" stroke="rgba(255,255,255,0.55)" stroke-width="0.9"/>
        <text x="0" y="17.5" text-anchor="middle" fill="#fff" font-family="Inter, sans-serif" font-size="8.5" font-weight="700">Gato ~40cm</text>
      </g>
    `;
  }

  function dimGuides(dims, minX, maxX, topY, botY) {
    return `
      <g class="pb-dim-guides" opacity="0.95">
        <line x1="${maxX + 18}" y1="${topY}" x2="${maxX + 18}" y2="${botY}" stroke="rgba(24,23,28,0.48)" stroke-width="1.35" stroke-dasharray="3 3"/>
        <line x1="${maxX + 12}" y1="${topY}" x2="${maxX + 24}" y2="${topY}" stroke="rgba(24,23,28,0.68)" stroke-width="1.5"/>
        <line x1="${maxX + 12}" y1="${botY}" x2="${maxX + 24}" y2="${botY}" stroke="rgba(24,23,28,0.68)" stroke-width="1.5"/>
        <rect x="${maxX + 24}" y="${(topY + botY) / 2 - 12.5}" width="66" height="25" rx="12.5" fill="rgba(20,19,24,0.88)" stroke="rgba(255,255,255,0.7)" stroke-width="1"/>
        <text x="${maxX + 57}" y="${(topY + botY) / 2 + 3.8}" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="10.5" font-weight="800">${dims.height} cm</text>

        <line x1="${minX}" y1="${botY + 18}" x2="${maxX}" y2="${botY + 18}" stroke="rgba(24,23,28,0.48)" stroke-width="1.35" stroke-dasharray="3 3"/>
        <line x1="${minX}" y1="${botY + 12}" x2="${minX}" y2="${botY + 24}" stroke="rgba(24,23,28,0.68)" stroke-width="1.5"/>
        <line x1="${maxX}" y1="${botY + 12}" x2="${maxX}" y2="${botY + 24}" stroke="rgba(24,23,28,0.68)" stroke-width="1.5"/>
        <rect x="${(minX + maxX) / 2 - 47}" y="${botY + 25}" width="94" height="23" rx="11.5" fill="rgba(20,19,24,0.88)" stroke="rgba(255,255,255,0.7)" stroke-width="1"/>
        <text x="${(minX + maxX) / 2}" y="${botY + 40}" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="10.5" font-weight="800">${dims.width} × ${dims.depth} cm</text>
      </g>
    `;
  }

  function renderSVG(cfg) {
    const uid = 's' + (++svgUid);
    const model = cfg.model;
    const c1 = getSwatch(cfg.tones[0]);
    const c2 = getSwatch(cfg.tones[1] || cfg.tones[0]);
    const c3 = getSwatch(cfg.tonesCount >= 3 ? (cfg.tones[2] || cfg.tones[1]) : (cfg.tones[1] || cfg.tones[0]));
    const f1 = toneFill(c1, 1, uid);
    const f2 = toneFill(c2, 2, uid);
    const f3 = toneFill(c3, 3, uid);
    const cyl1 = toneCylFill(c1, 1, uid);
    const wUrl = `url(#pb-waffle-${uid})`;
    const scUrl = `url(#pb-sisal-cyl-${uid})`;
    const stUrl = `url(#pb-sisal-tex-${uid})`;
    const gUrl = `url(#pb-glass-${uid})`;
    const shUrl = `url(#pb-shadow-${uid})`;
    const sdUrl = `url(#pb-soft-drop-${uid})`;
    const hasPlaca = cfg.extras.includes('placa');
    const hasHamaca = cfg.extras.includes('hamaca');
    const hasRampa = cfg.extras.includes('rampa');
    const hasCojines = cfg.extras.includes('cojines');
    const postW = cfg.dims.postDiam >= 12 ? 26 : 20;

    let body = '';
    let bounds = [110, 350, 62, 470];

    if (model.simType === 'compacto') {
      body = `
        <ellipse cx="230" cy="474" rx="140" ry="18" fill="${shUrl}"/>
        <g filter="${sdUrl}">
          ${slab3D(115, 446, 230, 22, f2, c2, wUrl)}
          ${post3D(136, 305, postW, 142, cyl1, true, scUrl, stUrl)}
          ${post3D(296, 305, postW, 142, cyl1, true, scUrl, stUrl)}

          <!-- Cueva principal 3D -->
          <rect x="188" y="330" width="138" height="116" rx="8" fill="${f1}"/>
          <rect x="188" y="330" width="138" height="116" rx="8" fill="${wUrl}" opacity="0.52"/>
          <rect x="312" y="330" width="14" height="116" rx="4" fill="${c1.dark}" opacity="0.32"/>
          <path d="${catEarPath(257, 392, 66, 56)}" fill="#141318" stroke="${c3.hex}" stroke-width="3.8"/>
          <ellipse cx="257" cy="414" rx="22" ry="6" fill="${c2.hex}" opacity="0.45"/>

          <!-- Hamaca curva -->
          <path d="M150 324 Q212 384 290 324 L278 316 Q212 356 160 316 Z" fill="${f2}"/>
          <path d="M164 320 Q212 356 274 320" fill="none" stroke="${c2.light}" stroke-width="2" opacity="0.65"/>

          ${slab3D(108, 290, 244, 20, f2, c2, wUrl)}

          <!-- Tunel 3D -->
          <ellipse cx="170" cy="248" rx="46" ry="44" fill="${f3}"/>
          <ellipse cx="170" cy="248" rx="34" ry="32" fill="${c3.dark}"/>
          <ellipse cx="170" cy="248" rx="25" ry="23" fill="#15141a" opacity="0.86"/>
          <path d="M138 220 Q170 202 202 220" fill="none" stroke="${c3.light}" stroke-width="3" opacity="0.45"/>

          ${post3D(234, 106, postW, 184, cyl1, true, scUrl, stUrl)}
          ${slab3D(158, 88, 174, 20, f2, c2, wUrl)}

          <line x1="196" y1="310" x2="196" y2="395" stroke="#dfd1b2" stroke-width="2.2"/>
          <circle cx="196" cy="404" r="14" fill="${f3}"/>
          <circle cx="192" cy="400" r="4" fill="${c3.light}" opacity="0.5"/>
          ${hasRampa ? `<polygon points="102,456 184,310 198,310 120,456" fill="${f3}" stroke="${c2.dark}" stroke-width="1.5"/>` : ''}
          ${hasPlaca ? plaqueSvg(230, 457, cfg.petName) : ''}
        </g>
      `;
      bounds = [108, 352, 88, 468];
    } else if (model.simType === 'torre' || model.simType === 'rampa') {
      const showRamp = model.simType === 'rampa' || hasRampa;
      body = `
        <ellipse cx="230" cy="482" rx="144" ry="19" fill="${shUrl}"/>
        <g filter="${sdUrl}">
          ${slab3D(112, 454, 236, 20, f1, c1, wUrl)}
          ${post3D(128, 348, postW, 106, cyl1, true, scUrl, stUrl)}
          ${post3D(218, 348, postW, 106, cyl1, true, scUrl, stUrl)}
          ${post3D(306, 348, postW, 106, cyl1, false, scUrl, stUrl)}

          <path d="M148 360 Q222 426 306 360 L294 352 Q222 396 158 352 Z" fill="${f2}"/>
          ${slab3D(118, 336, 224, 16, f2, c2, wUrl)}

          <rect x="148" y="226" width="150" height="110" rx="8" fill="${f1}"/>
          <rect x="148" y="226" width="150" height="110" rx="8" fill="${wUrl}" opacity="0.55"/>
          <rect x="284" y="226" width="14" height="110" rx="4" fill="${c1.dark}" opacity="0.32"/>
          <path d="${catEarPath(223, 282, 68, 58)}" fill="#141318" stroke="${c3.hex}" stroke-width="3.2"/>

          ${slab3D(132, 210, 186, 17, f2, c2, wUrl)}

          ${showRamp ? `
            <polygon points="104,458 174,344 196,344 126,458" fill="${f3}"/>
            <path d="M114 446h22M126 426h22M138 406h22M150 386h22M162 366h22" stroke="${c2.light}" stroke-width="3" stroke-linecap="round"/>
          ` : ''}

          ${post3D(284, 156, postW, 54, cyl1, true, scUrl, stUrl)}
          ${slab3D(248, 142, 102, 16, f2, c2, wUrl)}
          ${post3D(180, 96, postW, 114, cyl1, true, scUrl, stUrl)}

          <!-- Cupula 3D -->
          <path d="M126 96 C126 42 256 42 256 96 Z" fill="${f3}"/>
          ${slab3D(122, 92, 138, 15, f2, c2, wUrl)}
          <path d="M150 92 C150 56 232 56 232 92 Z" fill="#16151b" opacity="0.86"/>

          <line x1="210" y1="107" x2="210" y2="196" stroke="#dfd1b2" stroke-width="2"/>
          <circle cx="210" cy="202" r="11" fill="${f3}"/>
          ${hasHamaca ? `<ellipse cx="305" cy="128" rx="34" ry="12" fill="${f3}"/>` : ''}
          ${hasPlaca ? plaqueSvg(230, 464, cfg.petName) : ''}
        </g>
      `;
      bounds = [112, 350, 48, 474];
    } else if (model.simType === 'megatorre') {
      const levels = cfg.dims.levels || 6;
      body = `
        <ellipse cx="230" cy="484" rx="158" ry="19" fill="${shUrl}"/>
        <g filter="${sdUrl}">
          ${slab3D(92, 454, 276, 22, f1, c1, wUrl)}
          <rect x="108" y="352" width="122" height="102" rx="7" fill="${f1}"/>
          <rect x="108" y="352" width="122" height="102" rx="7" fill="${wUrl}" opacity="0.5"/>
          <path d="${catEarPath(169, 405, 56, 48)}" fill="#15151a" stroke="${c3.hex}" stroke-width="3.2"/>

          ${post3D(262, 340, postW, 114, cyl1, true, scUrl, stUrl)}
          ${post3D(328, 340, postW, 114, cyl1, true, scUrl, stUrl)}
          ${slab3D(96, 338, 268, 16, f2, c2, wUrl)}

          <polygon points="242,456 308,350 326,350 262,456" fill="${f3}"/>
          <path d="M254 440h18M268 418h18M282 396h18M296 374h18" stroke="#fff" stroke-width="2.5" opacity="0.72"/>
          <path d="M128 338 Q186 384 244 338 L236 330 Q186 362 136 330 Z" fill="${f3}"/>

          <rect x="216" y="232" width="130" height="106" rx="7" fill="${f1}"/>
          <rect x="216" y="232" width="130" height="106" rx="7" fill="${wUrl}" opacity="0.5"/>
          <path d="${catEarPath(281, 286, 58, 50)}" fill="#15151a" stroke="${c2.hex}" stroke-width="3.2"/>

          ${post3D(122, 216, postW, 122, cyl1, true, scUrl, stUrl)}
          ${post3D(180, 216, postW, 122, cyl1, false, scUrl, stUrl)}
          ${slab3D(104, 216, 252, 16, f2, c2, wUrl)}

          ${levels >= 6 ? `
            <rect x="116" y="126" width="112" height="90" rx="7" fill="${f3}"/>
            <path d="${catEarPath(172, 173, 48, 42)}" fill="#15151a" stroke="${c2.hex}" stroke-width="2.8"/>
          ` : ''}

          ${post3D(136, 64, postW, levels >= 6 ? 62 : 152, cyl1, true, scUrl, stUrl)}
          ${post3D(302, 64, postW, 152, cyl1, true, scUrl, stUrl)}
          ${post3D(234, 138, postW, 78, cyl1, false, scUrl, stUrl)}

          ${slab3D(108, 54, 100, 16, f2, c2, wUrl)}
          ${slab3D(252, 54, 102, 16, f2, c2, wUrl)}
          ${slab3D(200, 126, 96, 15, f3, c3, wUrl)}
          <path d="M188 70 Q230 112 272 70 Z" fill="${f2}"/>

          <line x1="255" y1="141" x2="255" y2="196" stroke="#dfd1b2" stroke-width="1.8"/>
          <circle cx="255" cy="202" r="9" fill="${f3}"/>
          ${hasPlaca ? plaqueSvg(230, 465, cfg.petName) : ''}
        </g>
      `;
      bounds = [92, 368, 52, 476];
    } else if (model.simType === 'sofa') {
      body = `
        <ellipse cx="230" cy="436" rx="168" ry="20" fill="${shUrl}"/>
        <g filter="${sdUrl}">
          <rect x="92" y="388" width="16" height="42" rx="4" fill="#18181b"/>
          <rect x="352" y="388" width="16" height="42" rx="4" fill="#18181b"/>
          <rect x="122" y="394" width="12" height="28" rx="3" fill="#27272c"/>
          <rect x="326" y="394" width="12" height="28" rx="3" fill="#27272c"/>

          <rect x="78" y="168" width="304" height="152" rx="22" fill="${f1}"/>
          <rect x="78" y="168" width="304" height="152" rx="22" fill="${wUrl}" opacity="0.45"/>
          <g fill="${c3.light}" stroke="rgba(0,0,0,0.35)" stroke-width="1.5">
            <circle cx="138" cy="212" r="4.8"/><circle cx="199" cy="212" r="4.8"/><circle cx="261" cy="212" r="4.8"/><circle cx="322" cy="212" r="4.8"/>
            <circle cx="168" cy="248" r="4.8"/><circle cx="230" cy="248" r="4.8"/><circle cx="292" cy="248" r="4.8"/>
          </g>

          <rect x="108" y="184" width="96" height="86" rx="16" transform="rotate(-5 156 227)" fill="${f3}"/>
          <rect x="256" y="184" width="96" height="86" rx="16" transform="rotate(5 304 227)" fill="${f3}"/>
          ${hasCojines ? `<rect x="182" y="196" width="96" height="80" rx="16" fill="${f2}"/>` : ''}

          <rect x="70" y="272" width="320" height="72" rx="24" fill="${f2}"/>
          <rect x="70" y="272" width="320" height="72" rx="24" fill="${wUrl}" opacity="0.55"/>
          <rect x="96" y="284" width="268" height="38" rx="16" fill="${c2.light}" opacity="0.24"/>

          <rect x="74" y="336" width="312" height="58" rx="10" fill="${f1}"/>
          <rect x="74" y="336" width="312" height="10" fill="rgba(255,255,255,0.10)"/>
          ${plaqueSvg(230, 366, cfg.petName || 'PETBED')}
        </g>
      `;
      bounds = [70, 390, 168, 430];
    } else if (model.simType === 'ventana') {
      body = `
        <g filter="${sdUrl}">
          <rect x="76" y="76" width="308" height="340" rx="18" fill="${gUrl}" stroke="rgba(255,255,255,0.82)" stroke-width="2"/>
          <line x1="230" y1="76" x2="230" y2="416" stroke="rgba(255,255,255,0.52)" stroke-width="3"/>

          <circle cx="142" cy="148" r="18" fill="rgba(255,255,255,0.82)" stroke="rgba(160,185,210,0.9)" stroke-width="2"/>
          <circle cx="142" cy="148" r="7" fill="#c2cbd8"/>
          <circle cx="318" cy="148" r="18" fill="rgba(255,255,255,0.82)" stroke="rgba(160,185,210,0.9)" stroke-width="2"/>
          <circle cx="318" cy="148" r="7" fill="#c2cbd8"/>

          <circle cx="122" cy="348" r="16" fill="rgba(255,255,255,0.75)" stroke="rgba(160,185,210,0.9)" stroke-width="2"/>
          <circle cx="338" cy="348" r="16" fill="rgba(255,255,255,0.75)" stroke="rgba(160,185,210,0.9)" stroke-width="2"/>

          <line x1="142" y1="154" x2="96" y2="314" stroke="#cbd5e1" stroke-width="3.2"/>
          <line x1="318" y1="154" x2="364" y2="314" stroke="#cbd5e1" stroke-width="3.2"/>

          <polygon points="104,296 356,296 376,342 84,342" fill="${f1}" stroke="${c2.hex}" stroke-width="4" stroke-linejoin="round"/>
          <polygon points="104,296 356,296 376,342 84,342" fill="${wUrl}" opacity="0.5"/>
          <rect x="82" y="338" width="296" height="16" rx="7" fill="${f2}"/>

          ${hasCojines ? `<ellipse cx="230" cy="306" rx="68" ry="16" fill="${f3}"/>` : ''}
          ${hasPlaca ? plaqueSvg(230, 346, cfg.petName) : ''}
        </g>
      `;
      bounds = [84, 376, 130, 356];
    } else if (model.simType === 'escalera') {
      const steps = Math.max(2, Math.min(4, cfg.dims.levels || 3));
      const baseLeft = 90;
      const totalW = 280;
      const totalH = 230;
      const stepW = totalW / steps;
      const stepH = totalH / steps;
      const botY = 432;
      let pts = `${baseLeft},${botY} ${baseLeft + totalW},${botY}`;
      let treads = '';
      for (let i = 0; i < steps; i++) {
        const sx = baseLeft + totalW - i * stepW;
        const sy = botY - (i + 1) * stepH;
        pts += ` ${sx},${sy} ${sx - stepW},${sy}`;
        treads += `<rect x="${sx - stepW + 4}" y="${sy}" width="${stepW - 6}" height="14" rx="5" fill="${f2}"/>`;
      }
      body = `
        <ellipse cx="230" cy="442" rx="154" ry="18" fill="${shUrl}"/>
        <g filter="${sdUrl}">
          <polygon points="${pts}" fill="${f1}" stroke="${c1.dark}" stroke-width="2" stroke-linejoin="round"/>
          <polygon points="${pts}" fill="${wUrl}" opacity="0.6"/>
          ${treads}
          ${hasPlaca ? plaqueSvg(230, 412, cfg.petName) : ''}
        </g>
      `;
      bounds = [90, 370, botY - totalH, botY];
    } else {
      body = `
        <ellipse cx="230" cy="434" rx="132" ry="18" fill="${shUrl}"/>
        <g filter="${sdUrl}">
          <rect x="116" y="196" width="228" height="224" rx="16" fill="${f1}"/>
          <rect x="116" y="196" width="228" height="224" rx="16" fill="${wUrl}" opacity="0.55"/>
          <rect x="328" y="196" width="16" height="224" rx="6" fill="${c1.dark}" opacity="0.28"/>
          ${slab3D(110, 180, 240, 26, f2, c2, wUrl)}
          <path d="${catEarPath(230, 314, 118, 102)}" fill="#141419" stroke="${c3.hex}" stroke-width="5"/>
          ${hasCojines ? `<ellipse cx="230" cy="176" rx="72" ry="16" fill="${f3}"/>` : ''}
          ${hasPlaca ? plaqueSvg(230, 402, cfg.petName) : ''}
        </g>
      `;
      bounds = [110, 350, 180, 420];
    }

    const catOverlay = cfg.showCatScale ? catScaleSvg(64, bounds[3]) : '';

    return `
      <svg class="pb-sim-svg" viewBox="0 0 470 525" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Simulador visual de ${escapeXml(model.name)}">
        ${buildDefs(c1, c2, c3, uid)}
        ${body}
        ${catOverlay}
        ${dimGuides(cfg.dims, bounds[0], bounds[1], bounds[2], bounds[3])}
      </svg>
    `;
  }

  return { renderSVG };
})();

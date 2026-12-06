/**
 * =========================================================================
 * 《超級勸學》精裝手繪水墨風格 Canvas 2D 渲染器（鏡頭、背景、角色、粒子）
 * =========================================================================
 */

const canvas = document.getElementById('gameCanvas');
let ctx = canvas.getContext('2d');
let viewWidth = 680;
let viewHeight = 380;
let renderScale = 1.6;

function spawnParticles(x, y, color, count = 12, speed = 160, gravity = 380, size = 5) {
  if (!game) return;
  for (let i = 0; i < count; i++) {
    const ang = Math.random() * Math.PI * 2;
    const spd = (0.35 + Math.random() * 0.85) * speed;
    game.particles.push({
      x, y,
      vx: Math.cos(ang) * spd,
      vy: Math.sin(ang) * spd - 45,
      life: 0.35 + Math.random() * 0.45,
      maxLife: 0.8,
      color,
      size: size * (0.65 + Math.random() * 0.7),
      gravity
    });
  }
}

let subtitleTimer = null;
function showStationarySubtitle(text, color = '#1C1917', duration = 2.4) {
  const bar = document.getElementById('gameSubtitleBar');
  const txt = document.getElementById('gameSubtitleText');
  if (!bar || !txt) return;
  txt.textContent = text;
  txt.style.color = color;
  bar.style.borderColor = color;
  bar.classList.remove('hidden');
  if (subtitleTimer) clearTimeout(subtitleTimer);
  subtitleTimer = setTimeout(() => {
    bar.classList.add('hidden');
  }, Math.max(1800, Math.min(3600, duration * 1000)));
}

function addFloatText(x, y, text, color = '#1C1917', duration = 2.2, big = false) {
  if (!game) return;
  const dup = game.floatTexts.find(ft => ft.text === text && ft.life > duration * 0.65);
  if (dup) return;
  game.floatTexts.push({ x, y, text, color, life: duration, maxLife: duration, big });
  showStationarySubtitle(text, color, duration);
}

function resizeCanvas() {
  const wrapper = document.getElementById('canvasWrapper');
  if (!wrapper || wrapper.clientWidth === 0) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cssW = wrapper.clientWidth;
  const cssH = wrapper.clientHeight;
  canvas.width = Math.floor(cssW * dpr);
  canvas.height = Math.floor(cssH * dpr);

  // 自適應廣角景深（垂直約 500px = 12.5 格），確保地面、高牆封頂與上方台階同時完整現於視窗內
  const targetWorldH = 500;
  const scaleByHeight = cssH / targetWorldH;
  const maxScaleForWidth = cssW / 540;
  renderScale = Math.min(scaleByHeight, maxScaleForWidth);
  renderScale = Math.max(0.72, renderScale);

  viewWidth = cssW / renderScale;
  viewHeight = cssH / renderScale;
}

function renderGame() {
  if (!game) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cols = game.mapCols || 156;
  ctx.save();
  ctx.scale(dpr * renderScale, dpr * renderScale);

  const p = game.player;
  // 平滑橫向＋縱向動態追蹤鏡頭
  const targetCamX = p.x + p.facing * 56 - viewWidth * 0.43;
  const maxCamX = Math.max(0, cols * TILE - viewWidth);
  game.cameraX += (Math.max(0, Math.min(maxCamX, targetCamX)) - game.cameraX) * 0.12;

  const idealRestCamY = Math.max(0, GROUND_Y + 62 - viewHeight);
  const playerFocusCamY = p.y - viewHeight * 0.56;
  const desiredCamY = Math.min(idealRestCamY, Math.max(0, playerFocusCamY));
  game.cameraY += (desiredCamY - game.cameraY) * 0.1;

  const shakeX = game.shakeTimer > 0 ? (Math.random() - 0.5) * 9 : 0;
  const shakeY = game.shakeTimer > 0 ? (Math.random() - 0.5) * 7 : 0;

  // 1. 任天堂《星之卡比 × Super Mario》奇幻晴空、彩虹、浮空島與翠綠丘陵視差背景
  drawNintendoWorldBackdrop(game.cameraX, game.cameraY, viewWidth, viewHeight);

  ctx.save();
  ctx.translate(-Math.floor(game.cameraX) + shakeX, -Math.floor(game.cameraY) + shakeY);

  // 2. 漂浮花瓣與金粉微粒（中景層）
  if (game.ambientPetals) {
    for (const ap of game.ambientPetals) {
      if (ap.x < game.cameraX - 40 || ap.x > game.cameraX + viewWidth + 40) continue;
      ctx.fillStyle = ap.tint;
      ctx.beginPath();
      ctx.ellipse(ap.x, ap.y, ap.size, ap.size * 0.55, game.time + ap.phase, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. 關卡專屬遠中景（如烈日暴曬光柱、古風牌坊）
  if (typeof game.renderLevelBackdrop === 'function') {
    game.renderLevelBackdrop(ctx);
  }

  // 4. 精雕水墨石磚與木棧道
  drawDeluxeTilemap(game.cameraX, viewWidth);

  // 5. 關卡專屬互動機關、材料玉台與隱藏金竹簡
  if (typeof game.renderLevelProps === 'function') {
    game.renderLevelProps(ctx);
  }

  // 6. 「素心小書生」精繪角色
  drawDeluxeScholar(p);

  // 7. 粒子與古籍對話氣泡
  drawParticlesAndBubbles();

  ctx.restore();
  ctx.restore();
}

const NINTENDO_WORLD_THEMES = {
  1: {
    name: '晴空綠野工坊 (Overworld)',
    sky: ['#7DD3FC', '#BAE6FD', '#E0F2FE', '#FEF9C3'],
    hillBack: 'rgba(134, 239, 172, 0.50)',
    hillFront: 'rgba(74, 222, 128, 0.44)',
    cloudColor: 'rgba(255, 255, 255, 0.65)',
    cloudSpeed: 10,
    groundTop: '#A16207', groundMid: '#854D0E', groundBot: '#713F12',
    wallTop: '#64748B', wallBot: '#475569',
    turfMain: '#22C55E', turfLight: '#4ADE80', turfBlade: '#86EFAC',
    woodTop: '#D97706', woodBot: '#92400E', woodRim: '#451A03'
  },
  2: {
    name: '碧海雲塔奇境 (Ocean & Sky)',
    sky: ['#0EA5E9', '#38BDF8', '#BAE6FD', '#ECFEFF'],
    hillBack: 'rgba(20, 184, 166, 0.36)',
    hillFront: 'rgba(45, 212, 191, 0.32)',
    cloudColor: 'rgba(255, 255, 255, 0.72)',
    cloudSpeed: 16,
    groundTop: '#D97706', groundMid: '#B45309', groundBot: '#92400E',
    wallTop: '#94A3B8', wallBot: '#64748B',
    turfMain: '#0D9488', turfLight: '#2DD4BF', turfBlade: '#99F6E4',
    woodTop: '#0284C7', woodBot: '#0369A1', woodRim: '#0C4A6E'
  },
  3: {
    name: '暮色丹霞聖山 (Sunset Alpine)',
    sky: ['#FB923C', '#FDBA74', '#FDE68A', '#FEF9C3'],
    hillBack: 'rgba(124, 45, 18, 0.24)',
    hillFront: 'rgba(154, 52, 18, 0.30)',
    cloudColor: 'rgba(255, 247, 237, 0.58)',
    cloudSpeed: 11,
    groundTop: '#B45309', groundMid: '#9A3412', groundBot: '#7C2D12',
    wallTop: '#57534E', wallBot: '#44403C',
    turfMain: '#65A30D', turfLight: '#A3E635', turfBlade: '#D9F99D',
    woodTop: '#B45309', woodBot: '#78350F', woodRim: '#451A03'
  },
  4: {
    name: '夜暮火山古道 (Twilight Fortress)',
    sky: ['#1E1B4B', '#581C87', '#9F1239', '#FDBA74'],
    hillBack: 'rgba(49, 46, 129, 0.58)',
    hillFront: 'rgba(30, 27, 75, 0.68)',
    cloudColor: 'rgba(254, 215, 170, 0.28)',
    cloudSpeed: 14,
    groundTop: '#57534E', groundMid: '#44403C', groundBot: '#292524',
    wallTop: '#334155', wallBot: '#1E293B',
    turfMain: '#DC2626', turfLight: '#F97316', turfBlade: '#FDBA74',
    woodTop: '#7C2D12', woodBot: '#451A03', woodRim: '#1C1917'
  },
  5: {
    name: '地下星晶洞窟 (Crystal Cavern)',
    sky: ['#090D16', '#1E1B4B', '#312E81', '#0F172A'],
    hillBack: 'rgba(30, 41, 59, 0.68)',
    hillFront: 'rgba(15, 23, 42, 0.78)',
    cloudColor: 'rgba(56, 189, 248, 0.14)',
    cloudSpeed: 7,
    groundTop: '#78350F', groundMid: '#581C87', groundBot: '#3B0764',
    wallTop: '#312E81', wallBot: '#1E1B4B',
    turfMain: '#EAB308', turfLight: '#FDE047', turfBlade: '#67E8F9',
    woodTop: '#0F766E', woodBot: '#115E59', woodRim: '#042F2E'
  }
};

function drawNintendoWorldBackdrop(camX, camY, vw, vh) {
  const wid = (game && game.worldId) || 1;
  const theme = NINTENDO_WORLD_THEMES[wid] || NINTENDO_WORLD_THEMES[1];
  const t = (game && game.time) || 0;
  const yShift = Math.max(-35, Math.min(65, (120 - (camY || 120)) * 0.22));

  // 1. 關卡專屬天空漸層（1 晴空 / 2 碧海 / 3 暮山 / 4 火山夜暮 / 5 地下星晶）
  const sky = ctx.createLinearGradient(0, 0, 0, vh);
  sky.addColorStop(0, theme.sky[0]);
  sky.addColorStop(0.45, theme.sky[1]);
  sky.addColorStop(0.82, theme.sky[2]);
  sky.addColorStop(1, theme.sky[3]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, vw, vh);

  // 1.5 各關獨特天體／洞窟頂棚特色景觀（Super Mario 多變場景氛圍）
  ctx.save();
  if (wid === 1) {
    // World 1：晴空暖陽與淡雅彩虹弧
    const sunX = vw * 0.82 - (camX * 0.015) % 90;
    const sunY = vh * 0.16 + yShift * 0.15;
    const sunGrad = ctx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 56);
    sunGrad.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
    sunGrad.addColorStop(0.45, 'rgba(253, 224, 71, 0.35)');
    sunGrad.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = sunGrad;
    ctx.beginPath(); ctx.arc(sunX, sunY, 56, 0, Math.PI * 2); ctx.fill();

    const rbX = vw * 0.45 - (camX * 0.03) % 140;
    const rbY = vh * 0.88 + yShift * 0.4;
    const rbColors = ['rgba(248,113,113,0.16)', 'rgba(251,191,36,0.16)', 'rgba(52,211,153,0.16)', 'rgba(56,189,248,0.16)'];
    rbColors.forEach((col, ri) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(rbX, rbY, vh * 0.56 - ri * 9, Math.PI * 1.08, Math.PI * 1.92);
      ctx.stroke();
    });
  } else if (wid === 2) {
    // World 2：碧海海平線＋閃爍波光＋遠洋白帆（「假舟楫者」）
    const seaY = vh * 0.72 + yShift * 0.55;
    const seaGrad = ctx.createLinearGradient(0, seaY, 0, vh);
    seaGrad.addColorStop(0, 'rgba(2, 132, 199, 0.55)');
    seaGrad.addColorStop(1, 'rgba(14, 116, 144, 0.72)');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, seaY, vw, vh - seaY);
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.45)';
    ctx.lineWidth = 1.5;
    for (let w = 0; w < 6; w++) {
      const wy = seaY + 10 + w * 14;
      const wx = ((w * 140 - camX * 0.14 + t * 18) % (vw + 120) + (vw + 120)) % (vw + 120) - 60;
      ctx.beginPath(); ctx.moveTo(wx, wy); ctx.lineTo(wx + 42, wy); ctx.stroke();
    }
    for (let b = 0; b < 3; b++) {
      const bx = ((b * 340 - camX * 0.1 + t * 12) % (vw + 220) + (vw + 220)) % (vw + 220) - 80;
      const by = seaY - 2 + Math.sin(t * 2 + b) * 2;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      ctx.beginPath(); ctx.moveTo(bx, by - 4); ctx.lineTo(bx + 12, by - 26); ctx.lineTo(bx + 14, by - 4); ctx.closePath(); ctx.fill();
      ctx.fillStyle = 'rgba(120, 53, 15, 0.65)';
      ctx.fillRect(bx - 4, by - 4, 24, 5);
    }
  } else if (wid === 3) {
    // World 3：暮色金烏＋遠景丹霞峻嶺＋垂落銀瀑（「積土成山、積水成淵」）
    const sunX = vw * 0.52;
    const sunY = vh * 0.28 + yShift * 0.2;
    const sunG = ctx.createRadialGradient(sunX, sunY, 10, sunX, sunY, 85);
    sunG.addColorStop(0, 'rgba(255, 251, 235, 0.92)');
    sunG.addColorStop(0.4, 'rgba(251, 191, 36, 0.45)');
    sunG.addColorStop(1, 'rgba(249, 115, 22, 0)');
    ctx.fillStyle = sunG;
    ctx.beginPath(); ctx.arc(sunX, sunY, 85, 0, Math.PI * 2); ctx.fill();

    // 鋸齒狀遠山剪影與飛瀑
    const span3 = vw + 320;
    for (let m = 0; m < 4; m++) {
      const mx = ((m * 280 - camX * 0.08) % span3 + span3) % span3 - 100;
      const peakH = vh * (0.28 + (m % 2) * 0.11);
      ctx.fillStyle = 'rgba(124, 45, 18, 0.20)';
      ctx.beginPath();
      ctx.moveTo(mx - 120, vh);
      ctx.lineTo(mx, vh - peakH + yShift * 0.45);
      ctx.lineTo(mx + 120, vh);
      ctx.closePath();
      ctx.fill();
      if (m % 2 === 1) {
        ctx.fillStyle = 'rgba(186, 230, 253, 0.35)';
        ctx.fillRect(mx - 4, vh - peakH + 18 + yShift * 0.45, 8, peakH);
      }
    }
  } else if (wid === 4) {
    // World 4：夜暮明月＋火山古城剪影＋上升星火餘燼（「鍥而不捨」）
    const moonX = vw * 0.78;
    const moonY = vh * 0.18 + yShift * 0.15;
    const mg = ctx.createRadialGradient(moonX, moonY, 8, moonX, moonY, 64);
    mg.addColorStop(0, 'rgba(254, 243, 199, 0.95)');
    mg.addColorStop(0.5, 'rgba(251, 146, 60, 0.32)');
    mg.addColorStop(1, 'rgba(251, 146, 60, 0)');
    ctx.fillStyle = mg;
    ctx.beginPath(); ctx.arc(moonX, moonY, 64, 0, Math.PI * 2); ctx.fill();

    // 遠景古城垛口剪影
    const span4 = vw + 260;
    for (let k = 0; k < 5; k++) {
      const kx = ((k * 210 - camX * 0.11) % span4 + span4) % span4 - 80;
      const kh = vh * (0.16 + (k % 3) * 0.05);
      ctx.fillStyle = 'rgba(30, 27, 75, 0.45)';
      ctx.fillRect(kx, vh - kh + yShift * 0.6, 72, kh);
      ctx.fillRect(kx + 8, vh - kh - 14 + yShift * 0.6, 14, 14);
      ctx.fillRect(kx + 48, vh - kh - 14 + yShift * 0.6, 14, 14);
    }
    // 升騰火山餘燼粒子
    for (let e = 0; e < 14; e++) {
      const ex = ((e * 97 + Math.sin(t + e) * 20 - camX * 0.18) % vw + vw) % vw;
      const ey = ((vh - (t * (28 + (e % 4) * 9) + e * 47)) % vh + vh) % vh;
      ctx.fillStyle = e % 2 === 0 ? 'rgba(251, 191, 36, 0.65)' : 'rgba(249, 115, 22, 0.55)';
      ctx.beginPath(); ctx.arc(ex, ey, 2 + (e % 2), 0, Math.PI * 2); ctx.fill();
    }
  } else if (wid === 5) {
    // World 5：地下星晶洞窟——深邃晶柱、懸頂岩穹與發光星塵孢子（「用心一也」）
    const span5 = vw + 240;
    for (let c = 0; c < 6; c++) {
      const cx = ((c * 180 - camX * 0.12) % span5 + span5) % span5 - 60;
      const ch = 64 + (c % 3) * 28;
      // 遠處發光晶石柱
      ctx.fillStyle = c % 2 === 0 ? 'rgba(34, 211, 238, 0.16)' : 'rgba(168, 85, 247, 0.16)';
      ctx.beginPath();
      ctx.moveTo(cx - 16, vh);
      ctx.lineTo(cx, vh - ch - 95 + yShift * 0.6);
      ctx.lineTo(cx + 16, vh);
      ctx.closePath();
      ctx.fill();
      // 頂部吊掛晶簇
      ctx.fillStyle = c % 2 === 0 ? 'rgba(103, 232, 249, 0.30)' : 'rgba(250, 204, 21, 0.24)';
      ctx.beginPath();
      ctx.moveTo(cx + 25, 0);
      ctx.lineTo(cx + 37, 36 + (c % 3) * 14);
      ctx.lineTo(cx + 49, 0);
      ctx.closePath();
      ctx.fill();
    }
    // 地下發光星塵微光
    for (let s = 0; s < 18; s++) {
      const sx = ((s * 83 + Math.cos(t * 0.8 + s) * 18 - camX * 0.15) % vw + vw) % vw;
      const sy = ((s * 53 + Math.sin(t * 1.1 + s) * 14) % (vh * 0.85));
      const pulse = 0.35 + 0.45 * Math.sin(t * 2.4 + s);
      ctx.fillStyle = s % 3 === 0 ? `rgba(103, 232, 249, ${pulse})` : (s % 3 === 1 ? `rgba(250, 204, 21, ${pulse})` : `rgba(192, 132, 252, ${pulse})`);
      ctx.beginPath(); ctx.arc(sx, sy, 2 + (s % 2), 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.restore();

  // 2. 柔霧白雲 / 地下薄霧
  const cloudSpan = vw + 280;
  for (let i = 0; i < 4; i++) {
    const rawX = i * (cloudSpan / 4) - camX * 0.06 + t * (theme.cloudSpeed + (i % 2) * 3);
    const cx = ((rawX % cloudSpan) + cloudSpan) % cloudSpan - 140;
    const cy = vh * (0.11 + (i % 2) * 0.08) + yShift * 0.25;
    const sc = 0.52 + (i % 2) * 0.14;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(sc, sc);
    ctx.fillStyle = theme.cloudColor;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.arc(30, -8, 38, 0, Math.PI * 2);
    ctx.arc(68, 0, 30, 0, Math.PI * 2);
    ctx.arc(34, 12, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // 3. 關卡主題遠景圓丘／岩陵
  ctx.fillStyle = theme.hillBack;
  ctx.beginPath();
  ctx.moveTo(0, vh);
  for (let x = -40; x <= vw + 60; x += 28) {
    const wx = x + camX * 0.16;
    const hillH = vh * 0.11 + Math.pow(Math.abs(Math.sin(wx * 0.0036 + 0.6)), 0.8) * (vh * 0.09);
    ctx.lineTo(x, vh - hillH + yShift * 0.75);
  }
  ctx.lineTo(vw, vh);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = theme.hillFront;
  ctx.beginPath();
  ctx.moveTo(0, vh);
  for (let x = -40; x <= vw + 60; x += 28) {
    const wx = x + camX * 0.26;
    const hillH = vh * 0.06 + Math.pow(Math.abs(Math.sin(wx * 0.0048 + 2.1)), 0.8) * (vh * 0.06);
    ctx.lineTo(x, vh - hillH + yShift * 0.9);
  }
  ctx.lineTo(vw, vh);
  ctx.closePath();
  ctx.fill();
}

function drawDeluxeTilemap(camX, vw) {
  const cols = game.mapCols || 156;
  const startCol = Math.max(0, Math.floor(camX / TILE) - 1);
  const endCol = Math.min(cols - 1, Math.ceil((camX + vw) / TILE) + 1);
  const wid = (game && game.worldId) || 1;
  const theme = NINTENDO_WORLD_THEMES[wid] || NINTENDO_WORLD_THEMES[1];

  for (let r = 0; r < MAP_ROWS; r++) {
    for (let c = startCol; c <= endCol; c++) {
      const t = game.grid[r][c];
      if (t === 0) continue;
      const x = c * TILE, y = r * TILE;

      if (t === 1) {
        const isGroundBlock = r >= 12;
        const sg = ctx.createLinearGradient(x, y, x, y + TILE);
        if (isGroundBlock) {
          sg.addColorStop(0, r === 12 ? theme.groundTop : theme.groundMid);
          sg.addColorStop(1, r === 12 ? theme.groundMid : theme.groundBot);
        } else {
          sg.addColorStop(0, theme.wallTop);
          sg.addColorStop(1, theme.wallBot);
        }
        ctx.fillStyle = sg;
        ctx.fillRect(x, y, TILE, TILE);
        ctx.strokeStyle = isGroundBlock ? 'rgba(15, 23, 42, 0.24)' : 'rgba(15, 23, 42, 0.38)';
        ctx.lineWidth = 1;
        ctx.strokeRect(x + 0.5, y + 0.5, TILE - 1, TILE - 1);

        if (r > 0 && game.grid[r - 1][c] === 0) {
          ctx.fillStyle = theme.turfMain;
          roundRect(ctx, x - 1, y - 1, TILE + 2, 10, 4);
          ctx.fill();
          ctx.fillStyle = theme.turfLight;
          ctx.fillRect(x + 1, y, TILE - 2, 4);
          if ((c * 7) % 3 === 0) {
            ctx.fillStyle = theme.turfBlade;
            ctx.beginPath();
            ctx.moveTo(x + 12, y); ctx.lineTo(x + 15, y - 5); ctx.lineTo(x + 18, y);
            ctx.fill();
          }
        }
      } else if (t === 2) {
        ctx.fillStyle = 'rgba(15, 23, 42, 0.22)';
        roundRect(ctx, x + 2, y + 15, TILE - 2, 5, 3);
        ctx.fill();
        const wg = ctx.createLinearGradient(x, y, x, y + 16);
        wg.addColorStop(0, theme.woodTop);
        wg.addColorStop(1, theme.woodBot);
        ctx.fillStyle = wg;
        roundRect(ctx, x, y, TILE, 16, 5);
        ctx.fill();
        ctx.strokeStyle = theme.woodRim;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.fillStyle = wid === 5 ? '#67E8F9' : '#FEF08A';
        ctx.beginPath();
        ctx.arc(x + 7, y + 8, 2, 0, Math.PI * 2);
        ctx.arc(x + TILE - 7, y + 8, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }
}

function drawItemIcon(type, cx, cy) {
  ctx.save();
  ctx.translate(cx, cy);
  if (type === 'indigo_herb') {
    ctx.fillStyle = '#15803D'; ctx.beginPath(); ctx.ellipse(-6, 2, 8, 4.5, -0.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#2563EB'; ctx.beginPath(); ctx.ellipse(6, -1, 8, 4.5, 0.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -7, 5.5, 0, Math.PI * 2); ctx.fill();
  } else if (type === 'water_bucket') {
    ctx.fillStyle = '#92400E'; ctx.fillRect(-10, -7, 20, 17);
    ctx.fillStyle = '#38BDF8'; ctx.fillRect(-8, -6, 16, 6);
    ctx.strokeStyle = '#451A03'; ctx.lineWidth = 2; ctx.strokeRect(-10, -7, 20, 17);
  } else if (type === 'ice_block') {
    ctx.fillStyle = '#7DD3FC'; ctx.strokeStyle = '#0284C7'; ctx.lineWidth = 2.2;
    roundRect(ctx, -12, -12, 24, 24, 5); ctx.fill(); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,0.8)'; ctx.fillRect(-8, -8, 7, 7);
  } else if (type === 'straight_wood') {
    ctx.fillStyle = '#A16207'; ctx.strokeStyle = '#451A03'; ctx.lineWidth = 2;
    roundRect(ctx, -16, -4.5, 32, 9, 2.5); ctx.fill(); ctx.stroke();
  } else if (type === 'ink_line') {
    ctx.fillStyle = '#1F2937'; roundRect(ctx, -11, -8, 22, 16, 5); ctx.fill();
    ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 2.2; ctx.beginPath(); ctx.arc(0, 0, 4.5, 0, Math.PI * 2); ctx.stroke();
  } else if (type === 'dull_sword') {
    ctx.rotate(-0.6);
    ctx.fillStyle = '#9CA3AF'; ctx.fillRect(-2.5, -16, 5, 20);
    ctx.fillStyle = '#78350F'; ctx.fillRect(-7, 4, 14, 3.5); ctx.fillRect(-2.5, 7.5, 5, 7);
  } else if (type === 'sharp_sword') {
    ctx.rotate(-0.6);
    ctx.fillStyle = '#FEF08A'; ctx.shadowColor = '#F59E0B'; ctx.shadowBlur = 12;
    ctx.beginPath(); ctx.moveTo(0, -21); ctx.lineTo(5, 4); ctx.lineTo(-5, 4); ctx.closePath(); ctx.fill();
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#B45309'; ctx.fillRect(-8, 4, 16, 3.5); ctx.fillRect(-2.5, 7.5, 5, 7);
  } else if (typeof game?.drawCustomItemIcon === 'function') {
    game.drawCustomItemIcon(ctx, type);
  }
  ctx.restore();
}

function drawDeluxeScholar(p) {
  const cx = p.x + p.w / 2;

  // 腳底柔和投影
  if (p.onGround) {
    ctx.fillStyle = 'rgba(28, 25, 23, 0.22)';
    ctx.beginPath();
    ctx.ellipse(cx, p.y + p.h + 1, 15, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // 動態物理靛青披風（多節飄揚絲帶！）
  if (p.hasIndigoCape && (p.wheelDashTimer || 0) <= 0 && p.capePoints) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(p.capePoints[0].x, p.capePoints[0].y - 3);
    for (let i = 1; i < p.capePoints.length; i++) {
      ctx.lineTo(p.capePoints[i].x, p.capePoints[i].y - (4 - i * 0.6));
    }
    for (let i = p.capePoints.length - 1; i >= 0; i--) {
      ctx.lineTo(p.capePoints[i].x, p.capePoints[i].y + 8 + i * 1.4);
    }
    ctx.closePath();
    const cg = ctx.createLinearGradient(p.capePoints[0].x, p.capePoints[0].y, p.capePoints[4].x, p.capePoints[4].y);
    cg.addColorStop(0, '#1E3A8A'); cg.addColorStop(1, '#3B82F6');
    ctx.fillStyle = cg;
    ctx.strokeStyle = '#172554'; ctx.lineWidth = 2;
    ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  ctx.save();
  ctx.translate(cx, p.y + p.h);
  ctx.scale(p.squashX, p.squashY);
  ctx.translate(0, -p.h / 2);

  // 車輪滾動形態
  if ((p.wheelDashTimer || 0) > 0) {
    ctx.rotate(game.time * 24 * p.facing);
    ctx.fillStyle = '#92400E'; ctx.strokeStyle = '#451A03'; ctx.lineWidth = 4.5;
    ctx.beginPath(); ctx.arc(0, 0, 20, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.beginPath(); ctx.moveTo(-16, 0); ctx.lineTo(16, 0); ctx.stroke();
    }
    ctx.fillStyle = '#FEF3C7'; ctx.beginPath(); ctx.arc(0, 0, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    return;
  }

  // 小鞋步態
  const step = p.onGround ? Math.sin(p.walkPhase) * 4.5 : 3;
  ctx.fillStyle = '#292524';
  ctx.beginPath(); ctx.ellipse(-6 + step, 16, 5.5, 3.2, 0, 0, Math.PI * 2); ctx.ellipse(6 - step, 16, 5.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();

  // 圓潤漸層卡比書生本體
  const bodyG = ctx.createRadialGradient(-4, -5, 3, 0, 1, 17);
  bodyG.addColorStop(0, '#FFFFFF');
  bodyG.addColorStop(0.7, '#FEF9E7');
  bodyG.addColorStop(1, '#E7DCC4');
  ctx.fillStyle = bodyG; ctx.strokeStyle = '#1C1917'; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.arc(0, 1, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  // 領巾／車輪玉帶飾物
  if (p.hasWheelForm) {
    ctx.strokeStyle = '#EA580C'; ctx.lineWidth = 3.2;
    ctx.beginPath(); ctx.arc(0, 1, 15, 0.25, Math.PI - 0.25); ctx.stroke();
  }
  if (p.hasIndigoCape) {
    ctx.fillStyle = '#F59E0B';
    ctx.beginPath(); ctx.arc(p.facing * 2, 10, 3.2, 0, Math.PI * 2); ctx.fill();
  }

  // 精緻書生方巾帽
  ctx.fillStyle = p.hasIndigoCape ? '#1E3A8A' : '#334155';
  ctx.strokeStyle = '#0F172A'; ctx.lineWidth = 2.2;
  roundRect(ctx, -12, -20, 24, 9, 3.5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#F59E0B'; ctx.fillRect(-3, -18, 6, 4);

  // 腮紅＋高光大眼
  const ex = p.facing * 4.5;
  ctx.fillStyle = 'rgba(244, 63, 94, 0.38)';
  ctx.beginPath(); ctx.ellipse(ex - 7.5, 3.5, 3.5, 2.2, 0, 0, Math.PI * 2); ctx.ellipse(ex + 7.5, 3.5, 3.5, 2.2, 0, 0, Math.PI * 2); ctx.fill();

  if (p.blinkTimer < 0) {
    ctx.fillStyle = '#111827';
    ctx.fillRect(ex - 6.5, -1, 4.5, 1.8); ctx.fillRect(ex + 2, -1, 4.5, 1.8);
  } else {
    ctx.fillStyle = '#111827';
    ctx.beginPath(); ctx.ellipse(ex - 4.2, -1, 2.5, 3.6, 0, 0, Math.PI * 2); ctx.ellipse(ex + 4.2, -1, 2.5, 3.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath(); ctx.arc(ex - 4.8, -2.4, 1.1, 0, Math.PI * 2); ctx.arc(ex + 3.6, -2.4, 1.1, 0, Math.PI * 2); ctx.fill();
  }

  // 斬擊水墨金弧
  if ((p.slashTimer || 0) > 0) {
    ctx.strokeStyle = p.heldItem === 'sharp_sword' ? '#F59E0B' : '#9CA3AF';
    ctx.lineWidth = p.heldItem === 'sharp_sword' ? 7 : 3.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    const sa = p.facing > 0 ? -1.1 : Math.PI - 1.1;
    ctx.arc(p.facing * 12, 0, 28, sa, sa + 2.15);
    ctx.stroke();
  }

  if (p.heldItem) drawItemIcon(p.heldItem, p.facing * 15, -15);
  ctx.restore();
}

function drawParticlesAndBubbles() {
  for (const pt of game.particles) {
    ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
    ctx.fillStyle = pt.color;
    ctx.beginPath(); ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x + r, y);
  c.arcTo(x + w, y, x + w, y + h, r);
  c.arcTo(x + w, y + h, x, y + h, r);
  c.arcTo(x, y + h, x, y, r);
  c.arcTo(x, y, x + w, y, r);
  c.closePath();
}

/**
 * =========================================================================
 * 《超級勸學》物理手感、鍵盤／觸控輸入與碰撞判定引擎 (60Hz)
 * =========================================================================
 */

const TILE = 40;
const MAP_ROWS = 15;
const GROUND_Y = 12 * TILE;

let game = null;

const input = {
  left: false,
  right: false,
  jumpHeld: false,
  jumpJustPressed: false,
  actionHeld: false,
  actionJustPressed: false
};

function bindInputEvents() {
  window.addEventListener('keydown', (e) => {
    // 圖鑑打開時支援左右鍵翻頁與 Esc 關閉
    if (!document.getElementById('compendiumModal').classList.contains('hidden')) {
      if (e.key === 'ArrowRight') { e.preventDefault(); navigateDex(1); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); navigateDex(-1); }
      if (e.key === 'Escape') document.getElementById('compendiumModal').classList.add('hidden');
      return;
    }
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Space', ' '].includes(e.key)) {
      if (currentScreen === 'game' && !isModalOpen()) e.preventDefault();
    }
    if (currentScreen !== 'game' || isModalOpen()) return;
    sfx.init();
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') input.left = true;
    if (k === 'arrowright' || k === 'd') input.right = true;
    if (k === ' ' || k === 'arrowup' || k === 'w') {
      if (!input.jumpHeld) input.jumpJustPressed = true;
      input.jumpHeld = true;
    }
    if (k === 'e' || k === 'z' || k === 'j' || k === 'enter') {
      if (!input.actionHeld) input.actionJustPressed = true;
      input.actionHeld = true;
    }
    if (k === 'r') resetCurrentZone();
  });

  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (k === 'arrowleft' || k === 'a') input.left = false;
    if (k === 'arrowright' || k === 'd') input.right = false;
    if (k === ' ' || k === 'arrowup' || k === 'w') input.jumpHeld = false;
    if (k === 'e' || k === 'z' || k === 'j' || k === 'enter') input.actionHeld = false;
  });

  const bindHold = (id, onDown, onUp) => {
    const btn = document.getElementById(id);
    const s = (ev) => { ev.preventDefault(); sfx.init(); btn.classList.add('pressed'); onDown(); };
    const e = (ev) => { ev.preventDefault(); btn.classList.remove('pressed'); onUp(); };
    btn.addEventListener('pointerdown', s);
    btn.addEventListener('pointerup', e);
    btn.addEventListener('pointerleave', e);
    btn.addEventListener('pointercancel', e);
  };
  bindHold('ctrlLeft', () => { input.left = true; }, () => { input.left = false; });
  bindHold('ctrlRight', () => { input.right = true; }, () => { input.right = false; });
  bindHold('ctrlJump', () => { if (!input.jumpHeld) input.jumpJustPressed = true; input.jumpHeld = true; }, () => { input.jumpHeld = false; });
  bindHold('ctrlAction', () => { if (!input.actionHeld) input.actionJustPressed = true; input.actionHeld = true; }, () => { input.actionHeld = false; });
}

function isSolidTile(c, r) {
  if (!game) return false;
  const cols = game.mapCols || 156;
  if (r < 0) return false;
  if (r >= MAP_ROWS || c < 0 || c >= cols) return true;
  if (game.grid[r][c] !== 0) return true;
  if (typeof game.isSolidTileExtra === 'function' && game.isSolidTileExtra(c, r)) return true;
  return false;
}

function distCenter(a, b) {
  return Math.hypot((a.x + (a.w || 0) / 2) - (b.x + (b.w || 0) / 2), (a.y + (a.h || 0) / 2) - (b.y + (b.h || 0) / 2));
}

function updateSimulation(dt) {
  if (!game || game.cleared) return;
  const p = game.player;
  const cols = game.mapCols || 156;
  game.time += dt;

  if (game.shakeTimer > 0) game.shakeTimer = Math.max(0, game.shakeTimer - dt);

  p.blinkTimer -= dt;
  if (p.blinkTimer <= -0.12) p.blinkTimer = 2.1 + Math.random() * 2.4;
  p.squashX += (1 - p.squashX) * Math.min(1, dt * 14);
  p.squashY += (1 - p.squashY) * Math.min(1, dt * 14);

  // 環境花瓣飄移
  if (game.ambientPetals) {
    for (const ap of game.ambientPetals) {
      ap.x -= ap.speed * dt;
      ap.y += Math.sin(game.time * 1.8 + ap.phase) * 12 * dt;
      if (ap.x < 0) ap.x = cols * TILE;
    }
  }

  // 橫向移動與一般步行跳躍（騎乘駑馬時交由 World 4 獨立物理與跳台判定接管）
  if (!p.ridingNugHorse) {
    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (moveDir !== 0 && (p.wheelDashTimer || 0) <= 0) p.facing = moveDir;

    if ((p.wheelDashTimer || 0) > 0) {
      p.wheelDashTimer -= dt;
      p.vx = p.facing * 435;
      if (Math.random() < 0.7) spawnParticles(p.x + p.w / 2, p.y + p.h - 4, '#EA580C', 1, 70, 90, 4.5);
    } else {
      const maxSpeed = 248;
      const accel = p.onGround ? 1950 : 1280;
      if (moveDir !== 0) {
        p.vx += moveDir * accel * dt;
        if (Math.abs(p.vx) > maxSpeed) p.vx = moveDir * maxSpeed;
        if (p.onGround) p.walkPhase += dt * 13;
      } else {
        const fric = p.onGround ? 1900 : 450;
        p.vx = Math.abs(p.vx) <= fric * dt ? 0 : p.vx - Math.sign(p.vx) * fric * dt;
      }
    }

    // Coyote Time + Jump Buffer
    if (p.onGround) {
      p.coyoteTimer = 0.11;
      p.jumpsLeft = p.hasIndigoCape ? 1 : 0;
    } else {
      p.coyoteTimer = Math.max(0, p.coyoteTimer - dt);
    }

    if (input.jumpJustPressed) p.jumpBuffer = 0.12;
    else p.jumpBuffer = Math.max(0, p.jumpBuffer - dt);

    if (p.jumpBuffer > 0) {
      if (p.coyoteTimer > 0) {
        p.vy = -500; // 單跳約 2.15 格，無法直接跨過 3 格高牆
        p.onGround = false;
        p.coyoteTimer = 0;
        p.jumpBuffer = 0;
        p.jumpsLeft = p.hasIndigoCape ? 1 : 0;
        p.squashX = 0.78;
        p.squashY = 1.26;
        sfx.jump();
        spawnParticles(p.x + p.w / 2, p.y + p.h, '#A8A29E', 6, 75, 200, 3.5);
      } else if (p.hasIndigoCape && p.jumpsLeft > 0) {
        p.vy = -475; // 平衡二段跳總高度約 4.1 格：可登 3–4 格高台，但物理上絕不可能跳上 5+ 格山峰與高牆！
        p.jumpBuffer = 0;
        p.jumpsLeft--;
        p.squashX = 0.75;
        p.squashY = 1.3;
        sfx.doubleJump();
        spawnParticles(p.x + p.w / 2, p.y + p.h, '#1E3A8A', 14, 140, 120, 4.5);
        spawnParticles(p.x + p.w / 2, p.y + p.h, '#60A5FA', 8, 120, 80, 3.5);
      }
    }

    if (!input.jumpHeld && p.vy < -220) p.vy *= 0.88;
    p.vy = Math.min(820, p.vy + 1450 * dt);

    p.x += p.vx * dt;
    resolveHorizontalCollision(p);

    const wasOn = p.onGround;
    p.onGround = false;
    p.y += p.vy * dt;
    resolveVerticalCollision(p);
    if (!wasOn && p.onGround) {
      p.squashX = 1.24;
      p.squashY = 0.78;
    }
  }

  // 多節靛青披風絲帶物理追蹤
  if (p.capePoints && p.capePoints.length > 0) {
    const neckX = p.x + p.w / 2 - p.facing * 5;
    const neckY = p.y + 15;
    p.capePoints[0].x = neckX;
    p.capePoints[0].y = neckY;
    for (let i = 1; i < p.capePoints.length; i++) {
      const prev = p.capePoints[i - 1];
      const cur = p.capePoints[i];
      const targetX = prev.x - p.facing * 6.5;
      const targetY = prev.y + 3 + Math.sin(game.time * 12 + i * 0.9) * 1.8;
      cur.x += (targetX - cur.x) * Math.min(1, dt * 18);
      cur.y += (targetY - cur.y) * Math.min(1, dt * 18);
    }
  }

  // 關卡專屬邏輯與互動更新
  if (typeof game.updateLevel === 'function') {
    game.updateLevel(dt);
  }

  for (let i = game.particles.length - 1; i >= 0; i--) {
    const pt = game.particles[i];
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy += pt.gravity * dt;
    pt.life -= dt;
    if (pt.life <= 0) game.particles.splice(i, 1);
  }
  for (let i = game.floatTexts.length - 1; i >= 0; i--) {
    const ft = game.floatTexts[i];
    ft.y -= 22 * dt;
    ft.life -= dt;
    if (ft.life <= 0) game.floatTexts.splice(i, 1);
  }

  input.jumpJustPressed = false;
  input.actionJustPressed = false;
}

function resolveHorizontalCollision(p) {
  const topRow = Math.floor((p.y + 3) / TILE);
  const botRow = Math.floor((p.y + p.h - 3) / TILE);
  if (p.vx > 0) {
    const rc = Math.floor((p.x + p.w) / TILE);
    for (let r = topRow; r <= botRow; r++) {
      if (typeof game.onHorizontalTileHit === 'function' && game.onHorizontalTileHit(rc, r, p)) continue;
      if (isSolidTile(rc, r)) {
        p.x = rc * TILE - p.w - 0.01;
        p.vx = 0;
        if (typeof game.onHorizontalWallStop === 'function') game.onHorizontalWallStop(rc, r, p);
        break;
      }
    }
  } else if (p.vx < 0) {
    const lc = Math.floor(p.x / TILE);
    for (let r = topRow; r <= botRow; r++) {
      if (typeof game.onHorizontalTileHit === 'function' && game.onHorizontalTileHit(lc, r, p)) continue;
      if (isSolidTile(lc, r)) {
        p.x = (lc + 1) * TILE + 0.01;
        p.vx = 0;
        break;
      }
    }
  }
}

function resolveVerticalCollision(p) {
  const lc = Math.floor((p.x + 3) / TILE);
  const rc = Math.floor((p.x + p.w - 3) / TILE);
  if (p.vy > 0) {
    const br = Math.floor((p.y + p.h) / TILE);
    for (let c = lc; c <= rc; c++) {
      if (isSolidTile(c, br)) {
        p.y = br * TILE - p.h;
        p.vy = 0;
        p.onGround = true;
        break;
      }
    }
  } else if (p.vy < 0) {
    const tr = Math.floor(p.y / TILE);
    for (let c = lc; c <= rc; c++) {
      if (isSolidTile(c, tr)) {
        p.y = (tr + 1) * TILE + 0.01;
        p.vy = 0;
        break;
      }
    }
  }
}

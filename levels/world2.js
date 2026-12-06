/**
 * =========================================================================
 * 《超級勸學》World 2：借物奇境（第二段・學習的作用）—— 精裝水墨動畫版
 * 涵蓋靈物：#6 須臾竹卷、#7 博見雲台、#8 高崗旌旗、#9 御風傳音、#10 千里輿馬、#11 橫江輕舟
 * =========================================================================
 */

const WORLD2_COLS = 166;

const WORLD2_ZONES = [
  { id: 1, name: 'Zone 1：思學之門', xStart: 0, spawnX: 3 * TILE, goal: '空想無益！查【📖 原文】搵出點樣勝過「終日而思」？' },
  { id: 2, name: 'Zone 2：登高博見', xStart: 26 * TILE, spawnX: 28 * TILE, goal: '高牆遮目！喺【📖 原文】搵出點樣「博見」兼招呼同伴' },
  { id: 3, name: 'Zone 3：順風而呼', xStart: 64 * TILE, spawnX: 66 * TILE, goal: '石門緊閉！借助邊種自然之勢先可以「聞者彰」？' },
  { id: 4, name: 'Zone 4：千里輿馬', xStart: 96 * TILE, spawnX: 98 * TILE, goal: '千里裂谷！唔靠跑得快，點樣藉外物「致千里」？' },
  { id: 5, name: 'Zone 5：橫江輕舟', xStart: 130 * TILE, spawnX: 131.5 * TILE, goal: '大江阻路！唔識游水點樣先可以「絕江河」？' }
];

const WORLD2_ITEM_LABELS = {
  bamboo_scroll: '📜 須臾竹卷',
  signal_flag: '🚩 高崗旌旗',
  wooden_oar: '🚣 木槳（舟楫）'
};

function createWorld2State() {
  const grid = Array.from({ length: MAP_ROWS }, () => new Uint8Array(WORLD2_COLS));
  const fillRect = (c1, r1, c2, r2, val = 1) => {
    for (let r = r1; r <= r2; r++) {
      for (let c = c1; c <= c2; c++) {
        if (r >= 0 && r < MAP_ROWS && c >= 0 && c < WORLD2_COLS) grid[r][c] = val;
      }
    }
  };

  // 基礎地面與左右邊界
  fillRect(0, 12, WORLD2_COLS - 1, 14, 1);
  fillRect(0, 0, 0, 14, 1);
  fillRect(WORLD2_COLS - 1, 0, WORLD2_COLS - 1, 14, 1);

  // Zone 1：思學之門
  fillRect(19, 0, 19, 6, 1);
  fillRect(11, 9, 15, 9, 2);

  // Zone 2：登高博見雙峰
  fillRect(32, 10, 34, 10, 2);
  fillRect(34, 8, 37, 8, 2);
  fillRect(37, 6, 43, 11, 1);
  fillRect(32, 4, 34, 4, 2);
  fillRect(53, 6, 58, 11, 1);
  fillRect(59, 8, 61, 8, 2);
  fillRect(61, 10, 63, 10, 2);

  // Zone 3：疾風峽谷
  fillRect(70, 9, 73, 9, 2);
  fillRect(75, 7, 81, 7, 2);
  fillRect(86, 0, 86, 3, 1);
  fillRect(86, 7, 86, 7, 1);
  fillRect(88, 9, 90, 9, 2); // 方便回頭拾取第二支竹簡的雲木跳台

  // Zone 4：千里荒原（加設流沙障上方高空封頂，必須乘輿馬衝撞破關）
  fillRect(110, 12, 113, 14, 0);
  fillRect(116, 0, 116, 7, 1);
  fillRect(120, 12, 123, 14, 0);

  // Zone 5：浩瀚大江
  fillRect(137, 12, 156, 14, 0);

  const ambientPetals = Array.from({ length: 30 }, (_, i) => ({
    x: Math.random() * WORLD2_COLS * TILE,
    y: 100 + Math.random() * 340,
    size: 2.5 + Math.random() * 3.5,
    speed: 18 + Math.random() * 24,
    phase: Math.random() * Math.PI * 2,
    tint: i % 2 === 0 ? 'rgba(13, 148, 136, 0.28)' : 'rgba(245, 158, 11, 0.30)'
  }));

  return {
    worldId: 2,
    mapCols: WORLD2_COLS,
    zones: WORLD2_ZONES,
    itemLabels: WORLD2_ITEM_LABELS,
    grid,
    time: 0,
    cameraX: 0,
    cameraY: 120,
    shakeTimer: 0,
    currentZone: 1,
    cleared: false,
    mistakeCount: 0,
    statChecked: false,
    ambientPetals,

    player: {
      x: 3 * TILE,
      y: GROUND_Y - 36,
      w: 30,
      h: 36,
      vx: 0,
      vy: 0,
      facing: 1,
      onGround: false,
      coyoteTimer: 0,
      jumpBuffer: 0,
      jumpsLeft: 2,
      hasIndigoCape: true,
      hasWheelForm: false,
      heldItem: null,
      wheelDashTimer: 0,
      slashTimer: 0,
      blinkTimer: 2.2,
      squashX: 1,
      squashY: 1,
      walkPhase: 0,
      capePoints: Array.from({ length: 5 }, () => ({ x: 3 * TILE, y: GROUND_Y - 20 })),
      meditateTimer: 0,
      tiptoeTimer: 0,
      shoutTimer: 0,
      onChariot: false,
      chariotDashTimer: 0,
      chariotCooldown: 0,
      inBoat: false,
      gallopTimer: 0,
      rowTimer: 0
    },

    pedestals: [
      { id: 'ped_scroll', item: 'bamboo_scroll', x: 13 * TILE, y: 9 * TILE - 36, label: '須臾竹卷' },
      { id: 'ped_flag', item: 'signal_flag', x: 41.6 * TILE, y: 6 * TILE - 36, label: '高崗旌旗' },
      { id: 'ped_oar', item: 'wooden_oar', x: 133.5 * TILE, y: GROUND_Y - 36, label: '木槳（舟楫）' }
    ],

    props: {
      meditateMat: { x: 8 * TILE, y: GROUND_Y - 14, w: 62, h: 14, tried: false },
      mistGate: { col: 19, r1: 7, r2: 11, open: false, dissolveAnim: 0 },

      tiptoeStone: { x: 35.1 * TILE, y: GROUND_Y - 22, w: 46, h: 22 },
      pavilion: { x: 37.3 * TILE, y: 6 * TILE - 68, w: 3.4 * TILE, h: 68, visited: false, blindAlpha: 1, visionAnim: 0 },
      cloudBridge: { x: 44 * TILE, y: 6 * TILE, w: 9 * TILE, lowered: false, anim: 0 },
      companionNpc: {
        x: 56.2 * TILE,
        homeX: 56.2 * TILE,
        edgeX: 53.5 * TILE,
        y: 6 * TILE - 38,
        w: 32,
        h: 38,
        state: 'idle',
        stateTimer: 0,
        carryingLadder: false,
        bubble: '',
        bubbleTimer: 0
      },
      flagSignals: [],
      flagRings: [],

      upwindStone: { x: 68.5 * TILE, y: GROUND_Y - 24, w: 46, h: 24 },
      windVents: [
        { id: 'wv_low', x: 75 * TILE, y: 8 * TILE, w: 5.5 * TILE, h: 4 * TILE, boostAnim: 0 },
        { id: 'wv_high', x: 76 * TILE, y: 3 * TILE, w: 4.5 * TILE, h: 4 * TILE, boostAnim: 0 }
      ],
      resonanceGates: [
        { id: 'rg_main', col: 86, r1: 8, r2: 11, broken: false, shatterAnim: 0 },
        { id: 'rg_secret', col: 86, r1: 4, r2: 6, broken: false, shatterAnim: 0 }
      ],
      sonicWaves: [],

      desertZone: { x: 105 * TILE, y: 0, w: 20 * TILE, h: GROUND_Y },
      chariot: { x: 101.5 * TILE, y: GROUND_Y - 40, w: 72, h: 40, startX: 101.5 * TILE, crossed: false },
      sandBarrier: { col: 116, r1: 8, r2: 11, broken: false },

      river: { x: 137 * TILE, y: GROUND_Y + 6, w: 20 * TILE, h: 3 * TILE },
      boat: { x: 137.3 * TILE, y: GROUND_Y - 6, w: 86, h: 24, startX: 137.3 * TILE, minX: 137.2 * TILE, maxX: 154.6 * TILE, oarPhase: 0, crossed: false },
      stele: { x: 159 * TILE, y: GROUND_Y - 82, w: 52, h: 82, beamAnim: 0 },
      goalFlag: { x: 162.5 * TILE, y: GROUND_Y - 114, w: 46, h: 114 }
    },

    slips: [
      { id: 1, x: 33 * TILE, y: 2.5 * TILE, shard: '君子', collected: false },
      { id: 2, x: 89.5 * TILE, y: 5.2 * TILE, shard: '生非異也，', collected: false },
      { id: 3, x: 146.8 * TILE, y: 7.2 * TILE, shard: '善假', collected: false }
    ],

    particles: [],
    floatTexts: [],

    isSolidTileExtra(c, r) {
      if (!this.props.mistGate.open && c === this.props.mistGate.col && r >= this.props.mistGate.r1 && r <= this.props.mistGate.r2) return true;
      if (this.props.cloudBridge.lowered && r === 6 && c >= 44 && c <= 52) return true;
      for (const rg of this.props.resonanceGates) {
        if (!rg.broken && c === rg.col && r >= rg.r1 && r <= rg.r2) return true;
      }
      if (!this.props.sandBarrier.broken && c === this.props.sandBarrier.col && r >= this.props.sandBarrier.r1 && r <= this.props.sandBarrier.r2) return true;
      return false;
    },

    onHorizontalTileHit(col, row, p) {
      const sb = this.props.sandBarrier;
      if (p.onChariot && p.chariotDashTimer > 0 && !sb.broken && col === sb.col && row >= sb.r1 && row <= sb.r2) {
        sb.broken = true;
        sfx.smash();
        this.shakeTimer = 0.24;
        spawnParticles(col * TILE + 20, 10 * TILE, '#D97706', 28, 260, 420, 6.5);
        spawnParticles(col * TILE + 20, 10 * TILE, '#FDE68A', 16, 210, 260, 5);
        addFloatText(col * TILE, 8.6 * TILE, '🐎 輿馬疾馳撞破流沙障！', '#B45309', 2.4, true);
        return true;
      }
      return false;
    },

    onHorizontalWallStop(col, _row, p) {
      if (col === this.props.mistGate.col && !this.props.mistGate.open) {
        addFloatText(p.x, p.y - 22, '空想過唔到！跳上左上方書案拾取「須臾竹卷」！', '#6D28D9', 2.4);
      } else if (col === 37) {
        addFloatText(p.x, p.y - 22, '高牆遮擋睇唔到後面！跳上啡色木台階登上「博見雲台」！', '#0F766E', 2.5);
      } else if (col === 53 && !this.props.cloudBridge.lowered) {
        addFloatText(p.x, p.y - 22, '高牆太高爬唔上去！先返西峰「博見雲台」揮旗請朋友仔搭雲梯！', '#0F766E', 2.5);
      } else if (col === 86) {
        addFloatText(p.x, p.y - 22, '共鳴石門封閉！企入藍色「順風口」按互動掣大呼！', '#0369A1', 2.4);
      } else if (col === this.props.sandBarrier.col && !this.props.sandBarrier.broken) {
        addFloatText(p.x, p.y - 22, p.onChariot ? '按 [E / Z] 策馬衝刺撞開流沙障！' : '先返驛站乘上「千里輿馬」！', '#B45309', 2.4);
      }
    },

    onTeacherTeleport(zoneNum) {
      const p = this.player;
      p.hasIndigoCape = true;
      p.onChariot = false;
      p.inBoat = false;
      p.chariotDashTimer = 0;
      if (zoneNum === 4) this.props.chariot.x = this.props.chariot.startX;
      else if (zoneNum === 5) this.props.boat.x = this.props.boat.startX;
    },

    updateLevel(dt) {
      const p = this.player;
      if (p.meditateTimer > 0) p.meditateTimer = Math.max(0, p.meditateTimer - dt);
      if (p.tiptoeTimer > 0) p.tiptoeTimer = Math.max(0, p.tiptoeTimer - dt);
      if (p.shoutTimer > 0) p.shoutTimer = Math.max(0, p.shoutTimer - dt);
      if (p.chariotDashTimer > 0) p.chariotDashTimer = Math.max(0, p.chariotDashTimer - dt);
      if (p.chariotCooldown > 0) p.chariotCooldown = Math.max(0, p.chariotCooldown - dt);
      if (this.props.companionNpc.bubbleTimer > 0) {
        this.props.companionNpc.bubbleTimer = Math.max(0, this.props.companionNpc.bubbleTimer - dt);
      }

      // 推進借物水墨動畫計時器
      if (this.props.mistGate.dissolveAnim > 0) this.props.mistGate.dissolveAnim += dt;
      if (this.props.pavilion.visionAnim > 0) this.props.pavilion.visionAnim += dt;
      if (this.props.stele.beamAnim > 0) this.props.stele.beamAnim += dt;
      for (const wv of this.props.windVents) {
        if (wv.boostAnim > 0) wv.boostAnim = Math.max(0, wv.boostAnim - dt);
      }
      for (const rg of this.props.resonanceGates) {
        if (rg.shatterAnim > 0) rg.shatterAnim += dt;
      }
      for (let i = this.props.flagRings.length - 1; i >= 0; i--) {
        this.props.flagRings[i].t += dt * 1.8;
        if (this.props.flagRings[i].t >= 1) this.props.flagRings.splice(i, 1);
      }

      if (this.props.pavilion.visited && this.props.pavilion.blindAlpha > 0) {
        this.props.pavilion.blindAlpha = Math.max(0, this.props.pavilion.blindAlpha - dt * 1.6);
      }

      handleWorld2Interactions(dt);
      updateCompanionAnimation(dt);
      updateWorld2ZoneTracking();
    },

    renderLevelBackdrop(ctx) {
      drawWorld2ZoneSignposts(ctx);
      drawWorld2BackdropScenery(ctx);
    },

    renderLevelProps(ctx) {
      drawWorld2Props(ctx);
      drawWorld2PedestalsAndSlips(ctx);
      drawWorld2Effects(ctx);
    },

    drawCustomItemIcon(ctx, type) {
      if (type === 'bamboo_scroll') {
        ctx.fillStyle = '#F59E0B'; ctx.strokeStyle = '#78350F'; ctx.lineWidth = 2;
        roundRect(ctx, -11, -12, 22, 24, 4); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = '#92400E'; ctx.lineWidth = 1.4;
        ctx.beginPath(); ctx.moveTo(-4, -11); ctx.lineTo(-4, 11); ctx.moveTo(4, -11); ctx.lineTo(4, 11); ctx.stroke();
        ctx.fillStyle = '#DC2626'; ctx.fillRect(-11, -2.5, 22, 5);
      } else if (type === 'signal_flag') {
        ctx.strokeStyle = '#78350F'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(-6, 14); ctx.lineTo(-6, -15); ctx.stroke();
        ctx.fillStyle = '#DC2626'; ctx.strokeStyle = '#7F1D1D'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(-5, -14); ctx.lineTo(15, -7); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
      } else if (type === 'wooden_oar') {
        ctx.rotate(-0.55);
        ctx.fillStyle = '#B45309'; ctx.strokeStyle = '#451A03'; ctx.lineWidth = 1.8;
        ctx.fillRect(-2, -16, 4, 24);
        roundRect(ctx, -5, 6, 10, 14, 3); ctx.fill(); ctx.stroke();
      }
    }
  };
}

function updateCompanionAnimation(dt) {
  const props = game.props;
  const npc = props.companionNpc;
  const cb = props.cloudBridge;

  if (npc.state === 'spotted') {
    npc.stateTimer -= dt;
    if (npc.stateTimer <= 0) {
      npc.state = 'carryLadder';
      npc.carryingLadder = true;
      npc.bubble = '🪜 收到！我即刻扛雲梯過嚟幫你搭橋！';
      npc.bubbleTimer = 2.6;
    }
  } else if (npc.state === 'carryLadder') {
    if (npc.x > npc.edgeX) {
      npc.x = Math.max(npc.edgeX, npc.x - 115 * dt);
    } else {
      npc.state = 'layingBridge';
      npc.carryingLadder = false;
      npc.bubble = '🌉 雲梯架設中——！';
      npc.bubbleTimer = 2.5;
      sfx.inkSnap();
    }
  } else if (npc.state === 'layingBridge') {
    cb.lowered = true;
    cb.anim = Math.min(1, cb.anim + dt * 0.95);
    const tipX = cb.x + cb.w * (1 - cb.anim);
    if (Math.random() < 0.5) {
      spawnParticles(tipX, cb.y + 8, '#F59E0B', 2, 90, 110, 4);
    }
    if (cb.anim >= 1) {
      npc.state = 'done';
      npc.bubble = '🎉 雲梯天橋搭好喇！行過嚟會合啦！';
      npc.bubbleTimer = 3.8;
      game.shakeTimer = 0.14;
      sfx.unlock();
      spawnParticles(48.5 * TILE, cb.y, '#14B8A6', 28, 190, 200, 5.5);
      addFloatText(48 * TILE, 4.4 * TILE, '🚩 登高而招，臂非加長也，而見者遠！朋友架起雲梯天橋！', '#0D9488', 3.1, true);
      unlockMetaphor(8);
      if (typeof scheduleZoneMicroTrial === 'function') scheduleZoneMicroTrial('w2_think_climb', 2.0);
    }
  }
}

function handleWorld2Interactions(dt) {
  const p = game.player;
  const props = game.props;
  const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
  let actionLabel = '互動';

  // 1. 收集隱藏金竹簡
  for (const slip of game.slips) {
    if (!slip.collected && Math.hypot((p.x + p.w / 2) - slip.x, (p.y + p.h / 2) - slip.y) < 38) {
      slip.collected = true;
      sfx.slip();
      spawnParticles(slip.x, slip.y, '#F59E0B', 26, 190, 120, 5.5);
      addFloatText(slip.x, slip.y - 22, slip.shard ? `🎋 拾得竹簡碎片：【${slip.shard}】` : '🎋 獲得隱藏金竹簡！', '#D97706', 2.5, true);
      const total = game.slips.filter(s => s.collected).length;
      if (progress.bestSlipsByWorld) {
        progress.bestSlipsByWorld[2] = Math.max(progress.bestSlipsByWorld[2] || 0, total);
      }
      progress.bestSlips = Math.max(progress.bestSlips || 0, total);
      saveProgress();
      updateHudDisplay();
    }
  }

  // 2. Zone 1：拾取「須臾竹卷」後金光消融迷霧石門
  if (p.heldItem === 'bamboo_scroll' && !props.mistGate.open) {
    props.mistGate.open = true;
    props.mistGate.dissolveAnim = 0.01;
    sfx.inkSnap();
    game.shakeTimer = 0.18;
    for (let ry = 7; ry <= 11; ry++) {
      spawnParticles(props.mistGate.col * TILE + 20, ry * TILE + 20, '#F59E0B', 9, 190, 180, 5);
      spawnParticles(props.mistGate.col * TILE + 20, ry * TILE + 20, '#A855F7', 7, 160, 140, 4.5);
    }
    addFloatText(props.mistGate.col * TILE - 10, 7.2 * TILE, '📜 終日而思，不如須臾之所學！迷霧石門消散！', '#6D28D9', 2.9, true);
    unlockMetaphor(6);
  }

  // 3. Zone 2：登上西峰「博見雲台」(#7 博見雲台)
  const onSummit = p.x + p.w > 37 * TILE && p.x < 44 * TILE && p.y + p.h <= 6.25 * TILE;
  if (onSummit) {
    if (typeof viewWidth !== 'undefined') {
      const lookAheadTarget = Math.min(WORLD2_COLS * TILE - viewWidth, p.x + 250 - viewWidth * 0.35);
      game.cameraX += (lookAheadTarget - game.cameraX) * 0.09;
    }
    if (!props.pavilion.visited) {
      props.pavilion.visited = true;
      props.pavilion.visionAnim = 0.01;
      sfx.unlock();
      spawnParticles(40.5 * TILE, 5.5 * TILE, '#14B8A6', 32, 210, 120, 5.5);
      addFloatText(41.5 * TILE, 3.8 * TILE, '🏔️ 登高之博見！高牆後視野全開，望見對面高台上有朋友仔！', '#0F766E', 3.1, true);
      unlockMetaphor(7);
    }
  }

  // 高崗旌旗紅光飛訊動畫
  for (let i = props.flagSignals.length - 1; i >= 0; i--) {
    const fs = props.flagSignals[i];
    fs.t += dt * 1.4;
    const t = Math.min(1, fs.t);
    fs.x = fs.sx + (fs.ex - fs.sx) * t;
    fs.y = fs.sy + (fs.ey - fs.sy) * t - Math.sin(t * Math.PI) * 70;
    if (Math.random() < 0.75) spawnParticles(fs.x, fs.y, '#EF4444', 1, 50, 20, 4.5);
    if (fs.t >= 1) {
      props.flagSignals.splice(i, 1);
      const npc = props.companionNpc;
      if (npc.state === 'idle') {
        npc.state = 'spotted';
        npc.stateTimer = 0.7;
        npc.bubble = '👋 喂——！高台見到你揮旗喇！';
        npc.bubbleTimer = 2.2;
        sfx.pickup();
        spawnParticles(npc.x + 16, npc.y + 10, '#FACC15', 22, 160, 120, 5);
      }
    }
  }

  // 4. Zone 3：聲波飛行與震碎共鳴石門 (#9 御風傳音)
  for (let i = props.sonicWaves.length - 1; i >= 0; i--) {
    const sw = props.sonicWaves[i];
    sw.x += sw.vx * dt;
    sw.life -= dt;
    if (sw.boosted) sw.radius = Math.min(54, sw.radius + dt * 66);

    for (const rg of props.resonanceGates) {
      if (rg.broken) continue;
      const gx = rg.col * TILE + 20;
      const gt = rg.r1 * TILE;
      const gb = (rg.r2 + 1) * TILE;
      if (Math.abs(sw.x - gx) < 28 && sw.y >= gt - 28 && sw.y <= gb + 28) {
        if (sw.boosted) {
          rg.broken = true;
          rg.shatterAnim = 0.01;
          sfx.smash();
          game.shakeTimer = 0.22;
          spawnParticles(gx, (gt + gb) / 2, '#38BDF8', 32, 260, 320, 6);
          spawnParticles(gx, (gt + gb) / 2, '#FACC15', 18, 220, 220, 4.5);
          addFloatText(gx - 24, gt - 14, rg.id === 'rg_secret' ? '🔊 御風震破上層共鳴門！' : '🔊 順風而呼，聲非加疾也，而聞者彰！', '#0369A1', 2.9, true);
          unlockMetaphor(9);
          sw.life = 0;
          if (rg.id !== 'rg_secret' && typeof scheduleZoneMicroTrial === 'function') scheduleZoneMicroTrial('w2_wind_shout', 2.0);
        } else {
          sfx.bump();
          spawnParticles(gx - 16, sw.y, '#CBD5E1', 8, 90, 120, 3.5);
          addFloatText(p.x + 15, p.y - 26, '無風處聲波太弱！企入藍色「順風口」再呼喊！', '#0369A1', 2.5);
          sw.life = 0;
        }
      }
    }
    if (sw.life <= 0) props.sonicWaves.splice(i, 1);
  }

  // 5. Zone 4：千里荒原逆風阻力 vs 乘上【千里輿馬】(#10 千里輿馬)
  const inDesert = p.x + p.w > props.desertZone.x && p.x < props.desertZone.x + props.desertZone.w;
  if (p.onChariot) {
    const extraSpeed = p.chariotDashTimer > 0 ? 390 : (moveDir !== 0 ? moveDir * 195 : 0);
    if (extraSpeed !== 0) {
      const stepX = extraSpeed * dt;
      const checkCol = Math.floor((p.x + (stepX > 0 ? p.w + stepX : stepX)) / TILE);
      const topR = Math.floor((p.y + 4) / TILE);
      const botR = Math.floor((p.y + p.h - 4) / TILE);
      let blocked = false;
      for (let r = topR; r <= botR; r++) {
        if (p.chariotDashTimer > 0 && game.onHorizontalTileHit(checkCol, r, p)) continue;
        if (isSolidTile(checkCol, r)) { blocked = true; break; }
      }
      if (!blocked) p.x += stepX;
    }
    if (p.onGround && Math.abs(moveDir) > 0) {
      p.gallopTimer -= dt;
      if (p.gallopTimer <= 0) {
        p.gallopTimer = 0.20;
        sfx.pickup();
        spawnParticles(p.x + p.w / 2 - p.facing * 22, p.y + p.h - 2, '#D97706', 4, 115, 160, 4.5);
      }
    }
    if (p.x >= 125.5 * TILE) {
      p.onChariot = false;
      p.chariotDashTimer = 0;
      props.chariot.x = 125.5 * TILE;
      if (!props.chariot.crossed) {
        props.chariot.crossed = true;
        addFloatText(p.x, p.y - 32, '🐎 假輿馬者，非利足也，而致千里！', '#B45309', 2.9, true);
        unlockMetaphor(10);
      }
      updateHudDisplay();
    }
  } else if (inDesert && !props.chariot.crossed) {
    const pushBack = 135 * dt;
    const leftCol = Math.floor((p.x - pushBack) / TILE);
    if (!isSolidTile(leftCol, Math.floor((p.y + p.h - 4) / TILE))) {
      p.x -= pushBack;
    }
    if (Math.random() < 0.25) {
      spawnParticles(p.x + p.w + 18, p.y + 14, '#D97706', 1, 140, 20, 3.5);
    }
    addFloatText(p.x + 15, p.y - 26, '風沙猛烈徒步難行（非利足也）！返驛站乘「千里輿馬」！', '#B45309', 2.5);
  }

  // 6. Zone 5：浩瀚大江落水反彈 vs 登【橫江輕舟】(#11 橫江輕舟)
  const boat = props.boat;
  if (p.inBoat) {
    if (moveDir !== 0) {
      boat.x += moveDir * 225 * dt;
      boat.oarPhase += dt * 10;
      p.rowTimer -= dt;
      if (p.rowTimer <= 0) {
        p.rowTimer = 0.34;
        sfx.splash();
        spawnParticles(boat.x + (moveDir > 0 ? 10 : boat.w - 10), boat.y + 18, '#BAE6FD', 6, 95, 160, 4.5);
      }
    }
    boat.x = Math.max(boat.minX, Math.min(boat.maxX, boat.x));

    if (p.y + p.h < boat.y - 4 || p.vy < 0) {
      boat.x = Math.max(boat.minX, Math.min(boat.maxX, p.x + p.w / 2 - boat.w / 2));
    } else {
      p.x = boat.x + boat.w / 2 - p.w / 2;
      p.y = boat.y - p.h + 4 + Math.sin(game.time * 4.2) * 2;
      p.vy = 0;
      p.onGround = true;
      p.coyoteTimer = 0.12;
      p.jumpsLeft = 2;
    }

    if (boat.x >= boat.maxX - 4 && moveDir > 0) {
      p.inBoat = false;
      p.x = 157.2 * TILE;
      p.y = GROUND_Y - p.h - 4;
      p.vx = 110;
      p.vy = -210;
      if (!boat.crossed) {
        boat.crossed = true;
        addFloatText(p.x, p.y - 30, '⛵ 假舟楫者，非能水也，而絕江河！', '#1D4ED8', 3.0, true);
        unlockMetaphor(11);
      }
      updateHudDisplay();
      if (typeof scheduleZoneMicroTrial === 'function') {
        p.y = GROUND_Y - p.h;
        scheduleZoneMicroTrial('w2_chariot_boat', 1.6);
      }
    }
  } else {
    const overBoat = p.x + p.w > boat.x + 4 && p.x < boat.x + boat.w - 4 && p.y + p.h >= boat.y - 8 && p.y + p.h <= boat.y + 22 && p.vy >= 0;
    if (overBoat && (p.heldItem === 'wooden_oar' || boat.crossed)) {
      p.inBoat = true;
      p.vy = 0;
      sfx.splash();
      spawnParticles(boat.x + boat.w / 2, boat.y + 12, '#93C5FD', 14, 120, 180, 4.5);
      addFloatText(boat.x + boat.w / 2, boat.y - 34, '⛵ 已登輕舟！按 → 划槳渡江（按 Space 可跳起拎竹簡）！', '#1D4ED8', 2.6);
      updateHudDisplay();
    } else if (p.x + p.w > props.river.x + 8 && p.x < props.river.x + props.river.w - 8 && p.y + p.h > GROUND_Y + 10) {
      sfx.splash();
      spawnParticles(p.x + p.w / 2, GROUND_Y + 8, '#38BDF8', 24, 190, 260, 5.5);
      p.x = 135.2 * TILE;
      p.y = GROUND_Y - p.h - 4;
      p.vx = -60;
      p.vy = -250;
      boat.x = boat.startX;
      addFloatText(p.x, p.y - 26, '💦 咕嚕嚕！小書生唔識游水（非能水也），快執「木槳」借舟楫！', '#1D4ED8', 2.9, true);
    }
  }

  // 7. Zone 4 裂谷跌落保護：「祥雲托舉」
  if (p.y + p.h > GROUND_Y + 42) {
    sfx.bump();
    spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#F59E0B', 24, 180, 220, 5.5);
    game.mistakeCount = (game.mistakeCount || 0) + 1;
    p.vx = 0;
    p.vy = -180;
    p.jumpsLeft = 2;
    if (p.x >= 96 * TILE && p.x <= 128 * TILE) {
      p.x = p.x >= 116 * TILE ? 117.5 * TILE : 107.5 * TILE;
      p.y = GROUND_Y - p.h - 14;
      spawnParticles(p.x + p.w / 2, p.y + p.h, '#FDE68A', 20, 140, 160, 5);
      if (!p.onChariot) {
        props.chariot.x = props.chariot.startX;
        addFloatText(p.x, p.y - 28, '☁️ 祥雲托舉！兩條短腿跳唔過千里裂谷，返驛站乘「千里輿馬」！', '#B45309', 2.9, true);
      } else {
        addFloatText(p.x, p.y - 28, '☁️ 祥雲托舉！策馬按住 → 加速再跳，輕鬆飛越裂谷！', '#B45309', 2.5, true);
      }
    } else {
      resetCurrentZone();
      addFloatText(p.x, p.y - 28, '☁️ 祥雲托舉，已送返安全平台！', '#0F766E', 2.2, true);
    }
  }

  // 8. 終點紅旗（必須先集齊全部金竹簡方能衝線進入試煉）
  if (!game.cleared && distCenter(p, props.goalFlag) < 54) {
    if (typeof checkAllSlipsCollectedForGoal === 'function' && !checkAllSlipsCollectedForGoal(p.x + p.w / 2, p.y)) return;
    game.cleared = true;
    sfx.victory();
    spawnParticles(props.goalFlag.x + 22, props.goalFlag.y + 32, '#14B8A6', 40, 260, 180, 6);
    spawnParticles(props.goalFlag.x + 22, props.goalFlag.y + 32, '#F59E0B', 32, 240, 180, 5.5);
    setTimeout(() => openWorldClearModal(2), 650);
    return;
  }

  // -----------------------------------------------------------------------
  // 動態判斷附近互動按鈕文字與按鍵執行
  // -----------------------------------------------------------------------
  const nearPed = game.pedestals.find(ped => Math.hypot((p.x + p.w / 2) - (ped.x + 18), (p.y + p.h / 2) - (ped.y + 18)) < 58 && p.heldItem !== ped.item);
  const nearMat = distCenter(p, props.meditateMat) < 58;
  const nearTiptoe = distCenter(p, props.tiptoeStone) < 62;
  const activeWindVent = props.windVents.find(wv => p.x + p.w > wv.x && p.x < wv.x + wv.w && p.y + p.h > wv.y && p.y < wv.y + wv.h);
  const inWindVent = Boolean(activeWindVent);
  const nearUpwind = distCenter(p, props.upwindStone) < 64;
  const nearChariot = !p.onChariot && !props.chariot.crossed && distCenter(p, props.chariot) < 72;
  const nearDock = !p.inBoat && p.x > 132 * TILE && p.x < 138 * TILE;
  const nearStele = distCenter(p, props.stele) < 68;

  if (nearPed) actionLabel = `執${nearPed.label}`;
  else if (nearMat) actionLabel = '冥想空思';
  else if (onSummit) actionLabel = '高崗揮旗召友！';
  else if (nearTiptoe) actionLabel = '跂腳張望';
  else if (inWindVent) actionLabel = '順風大呼！';
  else if (nearUpwind) actionLabel = '平地呼喊';
  else if (nearChariot) actionLabel = '乘上輿馬！';
  else if (p.onChariot) actionLabel = '策馬衝刺';
  else if (nearDock) actionLabel = '登舟渡江！';
  else if (p.inBoat) actionLabel = '划槳破浪';
  else if (nearStele) actionLabel = '閱讀功德碑';
  setActionBtnLabel(actionLabel);

  if (!input.actionJustPressed) return;

  if (nearPed) {
    p.heldItem = nearPed.item;
    sfx.pickup();
    spawnParticles(nearPed.x + 18, nearPed.y + 18, '#F59E0B', 14, 130, 100, 4.5);
    addFloatText(p.x + 15, p.y - 24, `拾取 ${WORLD2_ITEM_LABELS[nearPed.item]}`, '#1C1917', 1.8);
    if (nearPed.item === 'signal_flag' && onSummit && props.companionNpc.state === 'idle' && props.flagSignals.length === 0) {
      p.shoutTimer = 0.5;
      props.flagRings.push({ x: p.x + p.w / 2, y: p.y - 10, t: 0 });
      props.flagSignals.push({
        sx: p.x + p.w / 2, sy: p.y,
        ex: props.companionNpc.x + 16, ey: props.companionNpc.y + 10,
        x: p.x + p.w / 2, y: p.y, t: 0
      });
      addFloatText(p.x + 15, p.y - 42, '🚩 登高而招！揮動高崗旌旗呼叫對面朋友仔！', '#DC2626', 2.4, true);
    }
    updateHudDisplay();
    return;
  }

  if (nearMat) {
    props.meditateMat.tried = true;
    p.meditateTimer = 1.6;
    sfx.bump();
    addFloatText(props.meditateMat.x + 31, props.meditateMat.y - 36, '⏳ 終日而思……諗咗成日，迷霧石門依然唔開！', '#6D28D9', 2.7);
    return;
  }

  if (onSummit) {
    p.shoutTimer = 0.5;
    sfx.pickup();
    props.flagRings.push({ x: p.x + p.w / 2, y: p.y - 10, t: 0 });
    if (props.companionNpc.state === 'idle' && props.flagSignals.length === 0) {
      props.flagSignals.push({
        sx: p.x + p.w / 2, sy: p.y,
        ex: props.companionNpc.x + 16, ey: props.companionNpc.y + 10,
        x: p.x + p.w / 2, y: p.y, t: 0
      });
      addFloatText(p.x + 15, p.y - 30, '🚩 登高而招！（手臂長度無變，而見者遠！）', '#DC2626', 2.4, true);
    } else {
      addFloatText(p.x + 15, p.y - 30, '🚩 朋友仔已經收到訊號，正扛雲梯過嚟幫你搭橋！', '#0F766E', 2.2);
    }
    return;
  }

  if (nearTiptoe || (p.x >= 27 * TILE && p.x <= 37 * TILE && !onSummit)) {
    p.tiptoeTimer = 0.85;
    sfx.bump();
    addFloatText(p.x + 15, p.y - 30, '吾嘗跂而望矣，不如登高之博見也！高牆擋住睇唔到後面，爬上雲台！', '#0F766E', 2.8);
    return;
  }

  if (inWindVent || (p.x >= 65 * TILE && p.x <= 85 * TILE)) {
    p.shoutTimer = 0.35;
    if (inWindVent) {
      sfx.inkSnap();
      if (activeWindVent) activeWindVent.boostAnim = 0.85;
    } else {
      sfx.bump();
    }
    props.sonicWaves.push({
      x: p.x + p.w + 8,
      y: p.y + p.h / 2,
      vx: inWindVent ? 540 : 210,
      radius: inWindVent ? 24 : 11,
      boosted: inWindVent,
      life: inWindVent ? 1.25 : 0.45
    });
    if (inWindVent) {
      spawnParticles(p.x + p.w + 10, p.y + p.h / 2, '#38BDF8', 22, 210, 50, 4.8);
      addFloatText(p.x + 15, p.y - 28, '🌬️ 順風而呼！聲波借風勢放大傳千里！', '#0369A1', 2.3, true);
    } else {
      addFloatText(p.x + 15, p.y - 26, '「喂——！」（無風處聲波太細…行入藍色順風口！）', '#475569', 2.4);
    }
    return;
  }

  if (nearChariot) {
    p.onChariot = true;
    p.x = props.chariot.x + 16;
    sfx.pickup();
    spawnParticles(p.x + 15, p.y + 18, '#F59E0B', 20, 170, 140, 5);
    addFloatText(p.x + 15, p.y - 32, '🐎 乘上【千里輿馬】！按 → 疾馳飛越裂谷，按 [E/Z] 衝破流沙障！', '#B45309', 2.9, true);
    updateHudDisplay();
    return;
  }

  if (p.onChariot && p.chariotCooldown <= 0) {
    p.chariotDashTimer = 0.36;
    p.chariotCooldown = 0.48;
    sfx.wheelDash();
    spawnParticles(p.x + p.w / 2, p.y + p.h / 2, '#F59E0B', 22, 200, 140, 5.5);
    return;
  }

  if (nearDock) {
    if (p.heldItem !== 'wooden_oar' && !props.boat.crossed) {
      sfx.bump();
      addFloatText(p.x + 15, p.y - 28, '先喺渡口玉台執起「木槳（舟楫）」先可以划船渡江！', '#1D4ED8', 2.6);
      return;
    }
    p.inBoat = true;
    sfx.splash();
    spawnParticles(boat.x + boat.w / 2, boat.y + 12, '#38BDF8', 18, 140, 180, 4.5);
    addFloatText(boat.x + boat.w / 2, boat.y - 34, '⛵ 登舟破浪！按 → 划槳橫渡大江！', '#1D4ED8', 2.6, true);
    updateHudDisplay();
    return;
  }

  if (nearStele) {
    game.statChecked = true;
    props.stele.beamAnim = 0.01;
    sfx.unlock();
    spawnParticles(props.stele.x + 26, props.stele.y + 30, '#14B8A6', 32, 210, 80, 5.5);
    addFloatText(props.stele.x + 26, props.stele.y - 32, '✨ 君子生非異也，善假於物也！', '#0F766E', 3.0, true);
    showToast('✨ 善假於物・第二段主旨', '「君子生非異也，善假於物也！」——先天條件未變（+0），全勝在善於借助學習與外物！');
  }
}

function updateWorld2ZoneTracking() {
  const px = game.player.x;
  let z = 1;
  for (const info of WORLD2_ZONES) if (px >= info.xStart) z = info.id;
  if (z !== game.currentZone) {
    game.currentZone = z;
    updateHudDisplay();
  }
}

function drawWorld2ZoneSignposts(ctx) {
  const signs = [
    { x: 5 * TILE, title: '一・思學之門', sub: '不如須臾之所學' },
    { x: 28 * TILE, title: '二・登高博見', sub: '登高而招見者遠' },
    { x: 66 * TILE, title: '三・御風傳音', sub: '順風而呼聞者彰' },
    { x: 98 * TILE, title: '四・千里輿馬', sub: '假輿馬而致千里' },
    { x: 131.5 * TILE, title: '五・橫江輕舟', sub: '假舟楫而絕江河' }
  ];
  for (const s of signs) {
    const y = GROUND_Y;
    ctx.fillStyle = '#134E4A';
    ctx.fillRect(s.x - 42, y - 78, 7, 78);
    ctx.fillRect(s.x + 35, y - 78, 7, 78);
    ctx.fillStyle = '#1C1917';
    ctx.beginPath();
    ctx.moveTo(s.x - 62, y - 92);
    ctx.quadraticCurveTo(s.x, y - 108, s.x + 62, y - 92);
    ctx.lineTo(s.x + 54, y - 84);
    ctx.lineTo(s.x - 54, y - 84);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#FFFBEB';
    ctx.strokeStyle = '#0F766E';
    ctx.lineWidth = 2.5;
    roundRect(ctx, s.x - 54, y - 88, 108, 40, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 12px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText(s.title, s.x, y - 70);
    ctx.fillStyle = '#0F766E';
    ctx.font = 'bold 11px "Noto Sans TC", sans-serif';
    ctx.fillText(s.sub, s.x, y - 54);
  }
}

function drawWorld2BackdropScenery(ctx) {
  const props = game.props;

  // Zone 2 西峰飛簷觀景亭（博見雲台 + 登高扇形金光博見視野動畫！）
  const pv = props.pavilion;
  const px = pv.x + pv.w / 2;
  const py = 6 * TILE;

  if (pv.visited) {
    const vProg = Math.min(1, (pv.visionAnim || 1) / 0.8);
    ctx.save();
    const beamGrad = ctx.createLinearGradient(px + 20, py - 24, px + 760 * vProg, py + 40);
    beamGrad.addColorStop(0, 'rgba(250, 204, 21, 0.34)');
    beamGrad.addColorStop(1, 'rgba(20, 184, 166, 0.02)');
    ctx.fillStyle = beamGrad;
    ctx.beginPath();
    ctx.moveTo(px + 20, py - 30);
    ctx.lineTo(px + 760 * vProg, py - 140);
    ctx.lineTo(px + 760 * vProg, GROUND_Y);
    ctx.lineTo(px + 20, py);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  ctx.fillStyle = '#78350F';
  ctx.fillRect(px - 36, py - 46, 6, 46);
  ctx.fillRect(px + 30, py - 46, 6, 46);
  ctx.fillStyle = '#991B1B';
  ctx.strokeStyle = '#450A0A';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(px - 54, py - 44);
  ctx.quadraticCurveTo(px, py - 74, px + 54, py - 44);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FEF3C7';
  roundRect(ctx, px - 34, py - 56, 68, 18, 4);
  ctx.fill();
  ctx.fillStyle = '#7F1D1D';
  ctx.font = 'bold 11.5px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.fillText('博見雲台', px, py - 43);

  // Zone 4 千里荒原風沙流線背景
  const dz = props.desertZone;
  const dg = ctx.createLinearGradient(dz.x, 120, dz.x, GROUND_Y);
  dg.addColorStop(0, 'rgba(245, 158, 11, 0.04)');
  dg.addColorStop(1, 'rgba(217, 119, 6, 0.18)');
  ctx.fillStyle = dg;
  ctx.fillRect(dz.x, 120, dz.w, GROUND_Y - 120);
  ctx.strokeStyle = 'rgba(180, 83, 9, 0.32)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 8; i++) {
    const sy = 240 + i * 28;
    const sx = dz.x + dz.w - ((game.time * 160 + i * 95) % dz.w);
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx - 44, sy + 4);
    ctx.stroke();
  }
}

function drawWorld2Props(ctx) {
  const props = game.props;
  const p = game.player;

  // 1. Zone 1：冥思蒲團 & 迷霧石門（含金光破霧消融動畫）
  const mm = props.meditateMat;
  ctx.fillStyle = '#6D28D9';
  ctx.strokeStyle = '#3B0764';
  ctx.lineWidth = 2.5;
  roundRect(ctx, mm.x, mm.y, mm.w, mm.h, 7);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#581C87';
  ctx.font = 'bold 12px "Noto Serif TC", serif';
  ctx.textAlign = 'center';
  ctx.fillText('冥思蒲團', mm.x + mm.w / 2, mm.y - 10);

  const mg = props.mistGate;
  if (!mg.open) {
    const gx = mg.col * TILE;
    const gy = mg.r1 * TILE;
    const gh = (mg.r2 - mg.r1 + 1) * TILE;
    ctx.fillStyle = '#3B0764';
    ctx.strokeStyle = '#1E1B4B';
    ctx.lineWidth = 3;
    ctx.fillRect(gx, gy, TILE, gh);
    ctx.strokeRect(gx, gy, TILE, gh);
    ctx.strokeStyle = 'rgba(216, 180, 254, 0.6)';
    ctx.lineWidth = 2.5;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.arc(gx + 20, gy + 32 + i * 44, 12 + Math.sin(game.time * 4 + i) * 3, 0, Math.PI * 1.5);
      ctx.stroke();
    }
    ctx.fillStyle = '#F3E8FF';
    ctx.font = 'bold 13px "Noto Serif TC", serif';
    ctx.fillText('空', gx + 20, gy + 64);
    ctx.fillText('想', gx + 20, gy + 104);
    ctx.fillText('門', gx + 20, gy + 144);
  } else if (mg.dissolveAnim > 0 && mg.dissolveAnim < 1.1) {
    // 迷霧石門金光漸散動畫
    const alpha = 1 - mg.dissolveAnim / 1.1;
    const gx = mg.col * TILE;
    const gy = mg.r1 * TILE;
    const gh = (mg.r2 - mg.r1 + 1) * TILE;
    ctx.save();
    ctx.globalAlpha = alpha * 0.7;
    ctx.fillStyle = '#FDE68A';
    ctx.fillRect(gx - (1 - alpha) * 14, gy, TILE + (1 - alpha) * 28, gh);
    ctx.restore();
  }

  // 2. Zone 2：平地跂望石 + 高空竹木雲梯天橋 + 東峰守橋朋友仔動畫
  const ts = props.tiptoeStone;
  ctx.fillStyle = '#78716C';
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 2;
  roundRect(ctx, ts.x, ts.y, ts.w, ts.h, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0F766E';
  ctx.font = 'bold 11.5px "Noto Serif TC", serif';
  ctx.fillText('跂望石', ts.x + ts.w / 2, ts.y - 8);

  const cb = props.cloudBridge;
  if (cb.lowered) {
    const bw = cb.w * cb.anim;
    const bx = cb.x + cb.w - bw;
    ctx.fillStyle = '#B45309';
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 2;
    roundRect(ctx, bx, cb.y, bw, 7, 3);
    ctx.fill();
    ctx.stroke();
    roundRect(ctx, bx, cb.y + 13, bw, 6, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FDE68A';
    for (let rx = bx + 12; rx < bx + bw - 8; rx += 22) {
      ctx.fillRect(rx, cb.y + 2, 10, 15);
      ctx.strokeRect(rx, cb.y + 2, 10, 15);
    }
    ctx.strokeStyle = '#0F766E';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(bx, cb.y - 16);
    ctx.lineTo(bx + bw, cb.y - 16);
    ctx.stroke();

    ctx.fillStyle = '#0F766E';
    ctx.font = 'bold 12.5px "Noto Serif TC", serif';
    ctx.fillText('雲梯天橋', cb.x + cb.w / 2, cb.y - 24);
  }

  const npc = props.companionNpc;
  const runBob = npc.state === 'carryLadder' ? Math.abs(Math.sin(game.time * 18)) * 4 : 0;
  ctx.save();
  ctx.translate(npc.x + 16, npc.y + 20 - runBob);
  ctx.fillStyle = '#FEF3C7';
  ctx.strokeStyle = '#1C1917';
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(0, 0, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#0F766E';
  roundRect(ctx, -10, -18, 20, 8, 3);
  ctx.fill();
  ctx.fillStyle = '#111827';
  ctx.beginPath();
  ctx.arc(-5, -1, 2, 0, Math.PI * 2);
  ctx.arc(3, -1, 2, 0, Math.PI * 2);
  ctx.fill();

  if (npc.state === 'spotted') {
    const waveArm = Math.sin(game.time * 18) * 0.6;
    ctx.strokeStyle = '#B91C1C';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-12, -2);
    ctx.lineTo(-22, -16 + waveArm * 8);
    ctx.stroke();
  }

  if (npc.carryingLadder) {
    ctx.fillStyle = '#B45309';
    ctx.strokeStyle = '#451A03';
    ctx.lineWidth = 2;
    roundRect(ctx, -46, -24, 92, 10, 3);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#FDE68A';
    for (let lx = -38; lx <= 34; lx += 18) {
      ctx.fillRect(lx, -22, 8, 6);
    }
  }
  ctx.restore();

  ctx.fillStyle = '#0F766E';
  ctx.font = 'bold 11.5px "Noto Sans TC", sans-serif';
  ctx.fillText('守橋朋友仔', npc.x + 16, npc.y - 6);
  if (npc.bubbleTimer > 0 && npc.bubble) {
    ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
    const tw = ctx.measureText(npc.bubble).width;
    ctx.fillStyle = '#FFFBEB';
    ctx.strokeStyle = '#0F766E';
    ctx.lineWidth = 2;
    roundRect(ctx, npc.x + 16 - tw / 2 - 10, npc.y - 48, tw + 20, 24, 10);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = '#0F766E';
    ctx.fillText(npc.bubble, npc.x + 16, npc.y - 32);
  }

  if (props.pavilion.blindAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha = props.pavilion.blindAlpha;
    ctx.fillStyle = '#F6F1E3';
    ctx.fillRect(44 * TILE, 0, 22 * TILE, GROUND_Y);

    const fadeG = ctx.createLinearGradient(44 * TILE, 0, 45.2 * TILE, 0);
    fadeG.addColorStop(0, 'rgba(28, 25, 23, 0.28)');
    fadeG.addColorStop(1, 'rgba(246, 241, 227, 0)');
    ctx.fillStyle = fadeG;
    ctx.fillRect(44 * TILE, 0, 1.2 * TILE, GROUND_Y);

    ctx.fillStyle = '#78716C';
    ctx.font = 'bold 14px "Noto Serif TC", serif';
    ctx.textAlign = 'center';
    ctx.fillText('？ 高牆遮蔽視線', 49.5 * TILE, GROUND_Y - 120);
    ctx.restore();
  }

  // 3. Zone 3：逆風石 + 藍色順風口氣流柱（大呼時氣流加速龍捲動畫！）
  const us = props.upwindStone;
  ctx.fillStyle = '#94A3B8';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 2;
  roundRect(ctx, us.x, us.y, us.w, us.h, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#475569';
  ctx.font = 'bold 11.5px "Noto Serif TC", serif';
  ctx.fillText('無風處', us.x + us.w / 2, us.y - 8);

  for (const wv of props.windVents) {
    const isBoosting = wv.boostAnim > 0;
    const wg = ctx.createLinearGradient(wv.x, wv.y, wv.x + wv.w, wv.y);
    wg.addColorStop(0, isBoosting ? 'rgba(14, 165, 233, 0.55)' : 'rgba(56, 189, 248, 0.32)');
    wg.addColorStop(1, 'rgba(14, 165, 233, 0.05)');
    ctx.fillStyle = wg;
    roundRect(ctx, wv.x, wv.y, wv.w, wv.h, 12);
    ctx.fill();
    ctx.strokeStyle = isBoosting ? '#0369A1' : 'rgba(2, 132, 199, 0.72)';
    ctx.lineWidth = isBoosting ? 3.5 : 2.5;
    const speedMult = isBoosting ? 360 : 145;
    for (let i = 0; i < 5; i++) {
      const wy = wv.y + 18 + i * 28;
      const wx = wv.x + ((game.time * speedMult + i * 38) % Math.max(20, wv.w - 38));
      ctx.beginPath();
      ctx.moveTo(wx, wy);
      ctx.quadraticCurveTo(wx + 18, wy + Math.sin(game.time * 12 + i) * 6, wx + 36, wy);
      ctx.stroke();
    }
    ctx.fillStyle = '#0369A1';
    ctx.font = 'bold 12.5px "Noto Serif TC", serif';
    ctx.fillText('🌬️ 順風口', wv.x + wv.w / 2, wv.y - 8);
  }

  for (const rg of props.resonanceGates) {
    if (rg.broken) continue;
    const x = rg.col * TILE;
    const y = rg.r1 * TILE;
    const h = (rg.r2 - rg.r1 + 1) * TILE;
    const cg = ctx.createLinearGradient(x, y, x + TILE, y + h);
    cg.addColorStop(0, '#BAE6FD');
    cg.addColorStop(0.5, '#0284C7');
    cg.addColorStop(1, '#0C4A6E');
    ctx.fillStyle = cg;
    ctx.strokeStyle = '#082F49';
    ctx.lineWidth = 2.5;
    ctx.fillRect(x + 2, y, TILE - 4, h);
    ctx.strokeRect(x + 2, y, TILE - 4, h);
    ctx.fillStyle = '#F0F9FF';
    ctx.font = 'bold 12px "Noto Serif TC", serif';
    ctx.fillText('共鳴', x + 20, y + h / 2 + 4);
  }

  // 4. Zone 4：千里輿馬（含策馬衝刺「御風金翼殘影」動畫）+ 荒原流沙障
  const ch = props.chariot;
  if (!p.onChariot) {
    drawWorld2Chariot(ctx, ch.x + ch.w / 2, ch.y + ch.h, 1, 0, false);
    if (!ch.crossed) {
      ctx.fillStyle = '#B45309';
      ctx.font = 'bold 12.5px "Noto Serif TC", serif';
      ctx.fillText('🐎 千里輿馬 [E/Z 上車]', ch.x + ch.w / 2, ch.y - 16);
    }
  } else {
    const isDashing = p.chariotDashTimer > 0;
    if (isDashing) {
      // 策馬衝刺三道金色流線殘影
      ctx.save();
      ctx.strokeStyle = 'rgba(245, 158, 11, 0.72)';
      ctx.lineWidth = 3.5;
      for (let s = 0; s < 3; s++) {
        const sy = p.y + 8 + s * 11;
        const sx = p.x + p.w / 2 - p.facing * (28 + s * 14);
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.lineTo(sx - p.facing * 48, sy);
        ctx.stroke();
      }
      ctx.restore();
    }
    drawWorld2Chariot(ctx, p.x + p.w / 2 + p.facing * 12, p.y + p.h + 4, p.facing, p.walkPhase * 1.4, isDashing);
  }

  const sb = props.sandBarrier;
  if (!sb.broken) {
    const x = sb.col * TILE;
    const y = sb.r1 * TILE;
    const h = (sb.r2 - sb.r1 + 1) * TILE;
    ctx.fillStyle = '#D97706';
    ctx.strokeStyle = '#78350F';
    ctx.lineWidth = 2.5;
    ctx.fillRect(x + 2, y, TILE - 4, h);
    ctx.strokeRect(x + 2, y, TILE - 4, h);
    ctx.fillStyle = '#FEF3C7';
    ctx.font = 'bold 12px "Noto Serif TC", serif';
    ctx.fillText('沙障', x + 20, y + h / 2 + 4);
  }

  // 5. Zone 5：浩瀚大江波浪 + 橫江輕舟（含破浪人字形水紋動畫）
  const rv = props.river;
  const rg = ctx.createLinearGradient(rv.x, rv.y, rv.x, rv.y + rv.h);
  rg.addColorStop(0, '#2563EB');
  rg.addColorStop(0.5, '#1D4ED8');
  rg.addColorStop(1, '#1E3A8A');
  ctx.fillStyle = rg;
  ctx.fillRect(rv.x, rv.y, rv.w, rv.h);
  ctx.strokeStyle = 'rgba(186, 230, 253, 0.72)';
  ctx.lineWidth = 2.5;
  for (let i = 0; i < 16; i++) {
    const wx = rv.x + i * 50 + ((game.time * 26) % 50) - 20;
    const wy = rv.y + 10 + (i % 2) * 14;
    ctx.beginPath();
    ctx.moveTo(wx, wy);
    ctx.quadraticCurveTo(wx + 12, wy - 5, wx + 24, wy);
    ctx.stroke();
  }
  ctx.fillStyle = '#DBEAFE';
  ctx.font = 'bold 13px "Noto Serif TC", serif';
  ctx.fillText('🌊 浩瀚大江（非能水也，需借舟楫）', rv.x + rv.w / 2, rv.y + 42);

  const bt = props.boat;
  const bob = Math.sin(game.time * 4.2) * 2;
  ctx.save();
  ctx.translate(bt.x + bt.w / 2, bt.y + 12 + bob);

  // 划船時船身前後水墨漣漪
  if (p.inBoat) {
    ctx.strokeStyle = 'rgba(224, 242, 254, 0.85)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 12, 48 + Math.sin(game.time * 8) * 6, 0.1 * Math.PI, 0.9 * Math.PI);
    ctx.stroke();
  }

  ctx.fillStyle = '#92400E';
  ctx.strokeStyle = '#451A03';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-44, -6);
  ctx.lineTo(44, -6);
  ctx.lineTo(31, 12);
  ctx.lineTo(-31, 12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.strokeStyle = '#451A03';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-14, -6);
  ctx.lineTo(-14, -48);
  ctx.stroke();
  ctx.fillStyle = '#FFFBEB';
  ctx.strokeStyle = '#B45309';
  ctx.lineWidth = 2;
  const sailBulge = p.inBoat ? 24 : 18;
  ctx.beginPath();
  ctx.moveTo(-12, -46);
  ctx.quadraticCurveTo(sailBulge, -32, 12, -12);
  ctx.lineTo(-12, -12);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const oarAng = Math.sin(bt.oarPhase) * 0.55;
  ctx.save();
  ctx.translate(8, 2);
  ctx.rotate(oarAng);
  ctx.strokeStyle = '#F59E0B';
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(0, 22);
  ctx.stroke();
  ctx.restore();
  ctx.restore();

  if (!p.inBoat && !bt.crossed) {
    ctx.fillStyle = '#1D4ED8';
    ctx.font = 'bold 12px "Noto Serif TC", serif';
    ctx.fillText('⛵ 橫江輕舟 [E/Z 登舟]', bt.x + bt.w / 2, bt.y - 44);
  }

  // 6. 「善假於物」青石功德碑（參拜後升起青金色直通天際聖光光柱！）
  const st = props.stele;
  const scx = st.x + 26;
  const scy = st.y + 38;
  if (game.statChecked) {
    ctx.save();
    const beamGrad = ctx.createLinearGradient(scx, GROUND_Y, scx, GROUND_Y - 260);
    beamGrad.addColorStop(0, 'rgba(20, 184, 166, 0.45)');
    beamGrad.addColorStop(1, 'rgba(20, 184, 166, 0)');
    ctx.fillStyle = beamGrad;
    ctx.fillRect(scx - 28, GROUND_Y - 260, 56, 260);
    ctx.restore();
  }

  const stGlow = ctx.createRadialGradient(scx, scy, 6, scx, scy, 48);
  stGlow.addColorStop(0, game.statChecked ? 'rgba(20, 184, 166, 0.58)' : 'rgba(245, 158, 11, 0.42)');
  stGlow.addColorStop(1, 'rgba(20, 184, 166, 0)');
  ctx.fillStyle = stGlow;
  ctx.beginPath();
  ctx.arc(scx, scy, 48, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#1C1917';
  ctx.strokeStyle = game.statChecked ? '#14B8A6' : '#D97706';
  ctx.lineWidth = 3.5;
  roundRect(ctx, st.x + 6, st.y + 6, 40, 74, 8);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#FEF3C7';
  ctx.font = 'bold 12.5px "Noto Serif TC", serif';
  ctx.fillText('善', scx, st.y + 26);
  ctx.fillText('假', scx, st.y + 42);
  ctx.fillText('於', scx, st.y + 58);
  ctx.fillText('物', scx, st.y + 74);

  // 7. 終點紅旗（「善假於物」）
  const gf = props.goalFlag;
  ctx.fillStyle = '#78350F';
  ctx.fillRect(gf.x + 6, gf.y, 7, gf.h);
  ctx.fillStyle = '#F59E0B';
  ctx.beginPath();
  ctx.arc(gf.x + 9.5, gf.y, 7, 0, Math.PI * 2);
  ctx.fill();
  const wave = Math.sin(game.time * 5.5) * 4.5;
  ctx.fillStyle = '#B91C1C';
  ctx.beginPath();
  ctx.moveTo(gf.x + 13, gf.y + 8);
  ctx.lineTo(gf.x + 78, gf.y + 20 + wave);
  ctx.lineTo(gf.x + 13, gf.y + 48);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#FEF3C7';
  ctx.font = 'bold 14px "Noto Serif TC", serif';
  ctx.fillText('善假於物', gf.x + 40, gf.y + 32 + wave * 0.4);
}

function drawWorld2Chariot(ctx, cx, bottomY, facing, phase, isDashing) {
  ctx.save();
  ctx.translate(cx, bottomY);
  ctx.scale(facing, 1);

  if (isDashing) {
    // 策馬衝刺金色御風護罩弧線
    ctx.strokeStyle = 'rgba(250, 204, 21, 0.85)';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(16, -24, 34, -0.75, 0.75);
    ctx.stroke();
  }

  const bounce = Math.abs(Math.sin(phase)) * 4;
  ctx.fillStyle = '#78350F';
  ctx.strokeStyle = '#292524';
  ctx.lineWidth = 2;
  roundRect(ctx, 4, -28 - bounce, 28, 14, 6);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(26, -26 - bounce);
  ctx.lineTo(37, -38 - bounce);
  ctx.lineTo(43, -32 - bounce);
  ctx.lineTo(34, -20 - bounce);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  const leg = Math.sin(phase) * 6;
  ctx.strokeStyle = '#451A03';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(10, -16 - bounce);
  ctx.lineTo(8 + leg, -2);
  ctx.moveTo(24, -16 - bounce);
  ctx.lineTo(26 - leg, -2);
  ctx.stroke();

  ctx.fillStyle = '#B45309';
  ctx.strokeStyle = '#451A03';
  ctx.lineWidth = 2.5;
  roundRect(ctx, -36, -32, 36, 20, 5);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#B91C1C';
  ctx.beginPath();
  ctx.moveTo(-38, -32);
  ctx.quadraticCurveTo(-18, -46, 2, -32);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.save();
  ctx.translate(-18, -12);
  ctx.rotate(phase * 0.85);
  ctx.fillStyle = '#FEF3C7';
  ctx.strokeStyle = '#78350F';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-10, 0);
  ctx.lineTo(10, 0);
  ctx.moveTo(0, -10);
  ctx.lineTo(0, 10);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

function drawWorld2PedestalsAndSlips(ctx) {
  for (const ped of game.pedestals) {
    const pg = ctx.createRadialGradient(ped.x + 18, ped.y + 8, 2, ped.x + 18, ped.y + 8, 26);
    pg.addColorStop(0, 'rgba(20, 184, 166, 0.28)');
    pg.addColorStop(1, 'rgba(20, 184, 166, 0)');
    ctx.fillStyle = pg;
    ctx.beginPath();
    ctx.arc(ped.x + 18, ped.y + 8, 26, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#E7E5E4';
    ctx.strokeStyle = '#57534E';
    ctx.lineWidth = 2;
    roundRect(ctx, ped.x, ped.y + 22, 36, 14, 4);
    ctx.fill();
    ctx.stroke();

    const bob = Math.sin(game.time * 4 + ped.x) * 4;
    drawItemIcon(ped.item, ped.x + 18, ped.y + 5 + bob);

    ctx.fillStyle = '#1C1917';
    ctx.font = 'bold 12px "Noto Sans TC", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ped.label, ped.x + 18, ped.y - 16);
  }

  for (const slip of game.slips) {
    if (slip.collected) continue;
    const bob = Math.sin(game.time * 3.5 + slip.id) * 5;
    ctx.save();
    ctx.translate(slip.x, slip.y + bob);
    ctx.fillStyle = 'rgba(245, 158, 11, 0.32)';
    ctx.beginPath();
    ctx.arc(0, 0, 23 + Math.sin(game.time * 6) * 3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#F59E0B';
    ctx.strokeStyle = '#92400E';
    ctx.lineWidth = 2.2;
    roundRect(ctx, -12, -14, 24, 28, 5);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#B45309';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(-4, -13);
    ctx.lineTo(-4, 13);
    ctx.moveTo(4, -13);
    ctx.lineTo(4, 13);
    ctx.stroke();
    ctx.fillStyle = '#DC2626';
    ctx.fillRect(-12, -2.5, 24, 5);
    ctx.restore();
  }
}

function drawWorld2Effects(ctx) {
  const props = game.props;
  const p = game.player;

  // 高崗旌旗赤霞雷達光環
  for (const fr of props.flagRings) {
    ctx.save();
    ctx.strokeStyle = `rgba(220, 38, 38, ${1 - fr.t})`;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(fr.x, fr.y, 16 + fr.t * 85, -0.6, 0.6);
    ctx.stroke();
    ctx.restore();
  }

  // 高崗旌旗飛訊
  for (const fs of props.flagSignals) {
    ctx.fillStyle = '#EF4444';
    ctx.beginPath();
    ctx.arc(fs.x, fs.y, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FACC15';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(fs.x, fs.y, 16, 0, Math.PI * 2);
    ctx.stroke();
  }

  // 御風聲波
  for (const sw of props.sonicWaves) {
    ctx.save();
    ctx.strokeStyle = sw.boosted ? '#0284C7' : '#64748B';
    ctx.lineWidth = sw.boosted ? 6 : 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(sw.x - sw.radius * 0.4, sw.y, sw.radius, -0.75, 0.75);
    ctx.stroke();
    if (sw.boosted) {
      ctx.strokeStyle = '#FACC15';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(sw.x - sw.radius * 0.6, sw.y, sw.radius * 0.7, -0.65, 0.65);
      ctx.stroke();
    }
    ctx.restore();
  }

  // 冥思時鐘特效
  if (p.meditateTimer > 0) {
    const cx = p.x + p.w / 2;
    const cy = p.y - 34;
    ctx.save();
    ctx.fillStyle = '#FFFBEB';
    ctx.strokeStyle = '#6D28D9';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 18, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.translate(cx, cy);
    ctx.strokeStyle = '#DC2626';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(game.time * 22) * 12, Math.sin(game.time * 22) * 12);
    ctx.stroke();
    ctx.restore();
  }
}

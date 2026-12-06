/**
 * =========================================================================
 * 《超級勸學》2–4 人實時連線競速引擎（學生 iPad 單人畫面 × 老師端 2 分割 / 2×2 四分割直播牆）
 * 支援雙通道：
 *   1. Supabase Realtime (Broadcast) —— 真正跨裝置 iPad / 手機 / 課室電腦掃 QR Code 連線
 *   2. BroadcastChannel (本機同機模擬) —— 單部電腦開多視窗／分頁即時測試，免設定立即可試
 * =========================================================================
 */
(function () {
  const SUPABASE_CFG_KEY = 'super_qunxue_supabase_cfg_v1';

  const SLOT_COLORS = [
    { name: 'P1 紅隊', hex: '#EF4444', bg: 'bg-rose-500', border: 'border-rose-300', dot: '🔴' },
    { name: 'P2 藍隊', hex: '#3B82F6', bg: 'bg-sky-500', border: 'border-sky-300', dot: '🔵' },
    { name: 'P3 綠隊', hex: '#10B981', bg: 'bg-emerald-500', border: 'border-emerald-300', dot: '🟢' },
    { name: 'P4 黃隊', hex: '#F59E0B', bg: 'bg-amber-500', border: 'border-amber-300', dot: '🟡' }
  ];

  const WORLD_NAMES = {
    1: 'World 1：質變工坊（第一段）',
    2: 'World 2：借物奇境（第二段）',
    3: 'World 3：積累山海（第三段上）',
    4: 'World 4：恆心試煉（第三段中）',
    5: 'World 5：專一迷宮（第三段下）'
  };

  function getStoredSupabaseConfig() {
    try {
      const raw = localStorage.getItem(SUPABASE_CFG_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return { url: String(parsed.url || '').trim(), anonKey: String(parsed.anonKey || '').trim() };
      }
    } catch (e) {}
    // 後備：讀取 data/supabase-config.js 共用設定（全班 iPad 掃碼即自動連線，免逐部輸入）
    const shared = window.SUPABASE_CONFIG || {};
    return { url: String(shared.url || '').trim(), anonKey: String(shared.anonKey || '').trim() };
  }

  function saveSupabaseConfig(url, anonKey) {
    try {
      localStorage.setItem(SUPABASE_CFG_KEY, JSON.stringify({
        url: String(url || '').trim(),
        anonKey: String(anonKey || '').trim()
      }));
    } catch (e) {}
  }

  function makePlayerId() {
    // 每次開新分頁／學生加入時確保唯一識別碼，避免 window.open 同源分頁複製 sessionStorage 撞 ID
    return 'p_' + Math.random().toString(36).slice(2, 9) + '_' + (Date.now() % 100000).toString(36);
  }

  // =========================================================================
  // 1. 雙通道通訊抽象層 (Supabase Realtime Broadcast + Local BroadcastChannel)
  // =========================================================================
  function createTransport(roomCode, mode /* 'supabase' | 'local' */, onMessage, onStatus) {
    let closed = false;
    let bc = null;
    let sbClient = null;
    let sbChannel = null;

    if (mode === 'local') {
      if (typeof BroadcastChannel !== 'undefined') {
        bc = new BroadcastChannel(`super_qunxue_race_${roomCode}`);
        bc.onmessage = (ev) => {
          if (!closed && ev.data && typeof onMessage === 'function') {
            onMessage(ev.data.event, ev.data.payload);
          }
        };
        if (onStatus) setTimeout(() => { if (!closed) onStatus('CONNECTED_LOCAL'); }, 0);
      } else if (onStatus) {
        setTimeout(() => { if (!closed) onStatus('ERROR_NO_BC'); }, 0);
      }
      return {
        send(event, payload) {
          if (closed || !bc) return;
          bc.postMessage({ event, payload });
        },
        close() {
          closed = true;
          if (bc) bc.close();
        }
      };
    }

    // Supabase Realtime 模式
    const cfg = getStoredSupabaseConfig();
    if (!cfg.url || !cfg.anonKey || typeof window.supabase === 'undefined' || !window.supabase.createClient) {
      if (onStatus) setTimeout(() => { if (!closed) onStatus('ERROR_SUPABASE_CONFIG'); }, 0);
      return { send() {}, close() { closed = true; } };
    }

    try {
      sbClient = window.supabase.createClient(cfg.url, cfg.anonKey, {
        realtime: { params: { eventsPerSecond: 20 } }
      });
      sbChannel = sbClient.channel(`qunxue-room-${roomCode}`, {
        config: { broadcast: { self: false } }
      });
      sbChannel
        .on('broadcast', { event: 'race_msg' }, (msg) => {
          if (!closed && msg && msg.payload && typeof onMessage === 'function') {
            onMessage(msg.payload.event, msg.payload.payload);
          }
        })
        .subscribe((status) => {
          if (closed) return;
          if (status === 'SUBSCRIBED' && onStatus) onStatus('CONNECTED_SUPABASE');
          else if ((status === 'CHANNEL_ERROR' || status === 'TIMED_OUT') && onStatus) onStatus('ERROR_SUPABASE_CONN');
        });
    } catch (e) {
      if (onStatus) onStatus('ERROR_SUPABASE_CONN');
    }

    return {
      send(event, payload) {
        if (closed || !sbChannel) return;
        sbChannel.send({ type: 'broadcast', event: 'race_msg', payload: { event, payload } });
      },
      close() {
        closed = true;
        if (sbChannel && sbClient) {
          try { sbClient.removeChannel(sbChannel); } catch (e) {}
        }
      }
    };
  }

  // =========================================================================
  // 2. 遊戲狀態快照擷取與老師端重構（輕量 10Hz 同步，支援全部五關視覺特效）
  // =========================================================================
  function getStudentStageInfo() {
    if (!game) return { stage: 'running', stageDetail: '跑關中' };
    if (game.runFinished) return { stage: 'finished', stageDetail: '已完成破陣' };
    const zModal = document.getElementById('zoneTrialModal');
    if (zModal && !zModal.classList.contains('hidden')) {
      return { stage: 'micro_trial', stageDetail: '作答關卡微試煉中' };
    }
    const cModal = document.getElementById('worldClearModal');
    if (cModal && !cModal.classList.contains('hidden')) {
      const statusTxt = document.getElementById('clearQuizStatus')?.textContent || '終局破陣中';
      return { stage: 'clear_trial', stageDetail: statusTxt };
    }
    const zObj = (game.zones || []).find(z => z.id === game.currentZone);
    return { stage: 'running', stageDetail: zObj ? zObj.name : `Zone ${game.currentZone || 1}` };
  }

  function extractRaceSnapshot() {
    if (!game || !game.player) return null;
    const p = game.player;
    const wid = game.worldId || 1;
    const pr = game.props || {};
    const stageInfo = getStudentStageInfo();

    const flags = {};
    if (wid === 1) {
      flags.dyeUsed = !!pr.dyeVat?.used;
      flags.lavaFrozen = !!pr.lavaPit?.frozen;
      flags.cw1 = !!pr.crackedWalls?.[0]?.broken;
      flags.cw2 = !!pr.crackedWalls?.[1]?.broken;
      flags.bridge = !!pr.bridge?.straightened;
      flags.tg1 = !!pr.thornGates?.[0]?.cut;
      flags.tg2 = !!pr.thornGates?.[1]?.cut;
    } else if (wid === 2) {
      flags.mistOpen = !!pr.mistGate?.open;
      flags.cloudLowered = !!pr.cloudBridge?.lowered;
      flags.rg1 = !!pr.resonanceGates?.[0]?.broken;
      flags.rg2 = !!pr.resonanceGates?.[1]?.broken;
      flags.chariotX = pr.chariot?.x || 0;
      flags.sandBroken = !!pr.sandBarrier?.broken;
      flags.boatX = pr.boat?.x || 0;
    } else if (wid === 3) {
      flags.soilLayers = pr.soilMound?.layers || 0;
      flags.waterLevel = pr.abyssPool?.waterLevel || 0;
      flags.dragonAwake = !!pr.abyssPool?.dragonAwake;
      flags.dragonX = pr.dragonRide?.x || 0;
      flags.dragonY = pr.dragonRide?.y || 0;
      flags.mileOpen = !!pr.mileGate?.open;
      flags.sluices = (pr.sluices || []).map(s => !!s.opened);
      flags.oceanFormed = !!pr.ocean?.formed;
      flags.raftX = pr.raft?.x || 0;
    } else if (wid === 4) {
      flags.nugX = pr.nugHorse?.x || 0;
      flags.nugY = pr.nugHorse?.y || 0;
      flags.nugMounted = !!pr.nugHorse?.mounted;
      flags.qijiX = pr.qijiHorse?.x || 0;
      flags.qijiY = pr.qijiHorse?.y || 0;
      flags.qijiState = pr.qijiHorse?.state || 'ready';
      flags.milestones = (pr.milestones || []).map(m => !!m.passed);
      flags.steedOpen = !!pr.steedGate?.open;
      flags.steedAnim = pr.steedGate?.openAnim || 0;
      flags.rottenBroken = !!pr.rottenDoor?.broken;
      flags.rottenHp = pr.rottenDoor?.hp ?? 100;
      flags.metalCarved = !!pr.metalGate?.carved;
      flags.metalProg = pr.metalGate?.progress || 0;
    } else if (wid === 5) {
      flags.tempted = (pr.temptations || []).map(t => !!t.triggered);
    }

    const slipsMask = (game.slips || []).map(s => !!s.collected);
    const slipsGot = slipsMask.filter(Boolean).length;
    const slipsTotal = slipsMask.length || 3;
    const netTime = (typeof getRunTotalSeconds === 'function')
      ? getRunTotalSeconds()
      : ((game.runElapsed || 0) + (game.penaltySeconds || 0));

    return {
      wid,
      x: Math.round(p.x),
      y: Math.round(p.y),
      facing: p.facing || 1,
      mapCols: game.mapCols || 156,
      zone: game.currentZone || 1,
      progressPct: Math.min(100, Math.max(0, Math.round((p.x / ((game.mapCols || 156) * TILE - 120)) * 100))),
      cape: !!p.hasIndigoCape,
      wheel: !!p.hasWheelForm,
      chariot: !!p.onChariot,
      boat: !!p.inBoat,
      dragon: !!p.ridingDragon,
      raft: !!p.inRaft,
      horse: !!p.ridingNugHorse,
      crab: !!p.isCrabForm,
      heldItem: p.heldItem || null,
      slipsMask,
      slipsGot,
      slipsTotal,
      stage: stageInfo.stage,
      stageDetail: stageInfo.stageDetail,
      elapsed: Number((game.runElapsed || 0).toFixed(1)),
      penalty: game.penaltySeconds || 0,
      mistakes: game.mistakeCount || 0,
      netTime: Number(netTime.toFixed(1)),
      finished: !!game.runFinished,
      medalTier: game.lastRunTelemetry?.medalTier || null,
      activeQuestion: (stageInfo.stage === 'micro_trial' || stageInfo.stage === 'clear_trial') ? currentActiveQuestion : null,
      flags
    };
  }

  function createSpectatorWorldState(wid) {
    let st;
    if (wid === 5 && typeof createWorld5State === 'function') st = createWorld5State();
    else if (wid === 4 && typeof createWorld4State === 'function') st = createWorld4State();
    else if (wid === 3 && typeof createWorld3State === 'function') st = createWorld3State();
    else if (wid === 2 && typeof createWorld2State === 'function') st = createWorld2State();
    else st = createWorld1State();
    st.ambientPetals = []; // 直播牆保持畫面簡潔流暢
    return st;
  }

  function applySnapshotToSpectator(specState, snap, dt) {
    if (!specState || !snap) return;
    const p = specState.player;
    const alpha = Math.min(1, dt * 16);
    if (typeof snap.x === 'number') {
      if (Math.abs(snap.x - p.x) > 400) p.x = snap.x;
      else p.x += (snap.x - p.x) * alpha;
    }
    if (typeof snap.y === 'number') {
      if (Math.abs(snap.y - p.y) > 250) p.y = snap.y;
      else p.y += (snap.y - p.y) * alpha;
    }
    p.facing = snap.facing || 1;
    p.hasIndigoCape = !!snap.cape;
    p.hasWheelForm = !!snap.wheel;
    p.onChariot = !!snap.chariot;
    p.inBoat = !!snap.boat;
    p.ridingDragon = !!snap.dragon;
    p.inRaft = !!snap.raft;
    p.ridingNugHorse = !!snap.horse;
    p.isCrabForm = !!snap.crab;
    p.heldItem = snap.heldItem || null;
    if (p.isCrabForm) { p.w = 64; p.h = 86; }
    else { p.w = 30; p.h = 38; }

    if (p.capePoints && p.capePoints.length) {
      p.capePoints[0].x = p.x + p.w / 2 - p.facing * 5;
      p.capePoints[0].y = p.y + 15;
      for (let i = 1; i < p.capePoints.length; i++) {
        p.capePoints[i].x = p.capePoints[i - 1].x - p.facing * 6;
        p.capePoints[i].y = p.capePoints[i - 1].y + 2.5;
      }
    }

    if (Array.isArray(snap.slipsMask) && specState.slips) {
      snap.slipsMask.forEach((got, idx) => {
        if (specState.slips[idx]) specState.slips[idx].collected = !!got;
      });
    }

    const pr = specState.props || {};
    const f = snap.flags || {};
    const wid = specState.worldId || snap.wid;
    if (wid === 1) {
      if (pr.dyeVat) pr.dyeVat.used = !!f.dyeUsed;
      if (pr.lavaPit) pr.lavaPit.frozen = !!f.lavaFrozen;
      if (pr.crackedWalls?.[0]) pr.crackedWalls[0].broken = !!f.cw1;
      if (pr.crackedWalls?.[1]) pr.crackedWalls[1].broken = !!f.cw2;
      if (pr.bridge) pr.bridge.straightened = !!f.bridge;
      if (pr.thornGates?.[0]) pr.thornGates[0].cut = !!f.tg1;
      if (pr.thornGates?.[1]) pr.thornGates[1].cut = !!f.tg2;
    } else if (wid === 2) {
      if (pr.mistGate) pr.mistGate.open = !!f.mistOpen;
      if (pr.cloudBridge) pr.cloudBridge.lowered = !!f.cloudLowered;
      if (pr.resonanceGates?.[0]) pr.resonanceGates[0].broken = !!f.rg1;
      if (pr.resonanceGates?.[1]) pr.resonanceGates[1].broken = !!f.rg2;
      if (pr.chariot && typeof f.chariotX === 'number') pr.chariot.x = f.chariotX;
      if (pr.sandBarrier) pr.sandBarrier.broken = !!f.sandBroken;
      if (pr.boat && typeof f.boatX === 'number') pr.boat.x = f.boatX;
    } else if (wid === 3) {
      if (pr.soilMound) pr.soilMound.layers = f.soilLayers || 0;
      if (pr.abyssPool) {
        pr.abyssPool.waterLevel = f.waterLevel || 0;
        pr.abyssPool.dragonAwake = !!f.dragonAwake;
      }
      if (pr.dragonRide) {
        if (typeof f.dragonX === 'number') pr.dragonRide.x = f.dragonX;
        if (typeof f.dragonY === 'number') pr.dragonRide.y = f.dragonY;
      }
      if (pr.mileGate) pr.mileGate.open = !!f.mileOpen;
      if (Array.isArray(f.sluices) && pr.sluices) {
        f.sluices.forEach((v, i) => { if (pr.sluices[i]) pr.sluices[i].opened = !!v; });
      }
      if (pr.ocean) pr.ocean.formed = !!f.oceanFormed;
      if (pr.raft && typeof f.raftX === 'number') pr.raft.x = f.raftX;
    } else if (wid === 4) {
      if (pr.nugHorse) {
        if (typeof f.nugX === 'number') pr.nugHorse.x = f.nugX;
        if (typeof f.nugY === 'number') pr.nugHorse.y = f.nugY;
        pr.nugHorse.mounted = !!f.nugMounted;
      }
      if (pr.qijiHorse) {
        if (typeof f.qijiX === 'number') pr.qijiHorse.x = f.qijiX;
        if (typeof f.qijiY === 'number') pr.qijiHorse.y = f.qijiY;
        pr.qijiHorse.state = f.qijiState || 'ready';
      }
      if (Array.isArray(f.milestones) && pr.milestones) {
        f.milestones.forEach((v, i) => { if (pr.milestones[i]) pr.milestones[i].passed = !!v; });
      }
      if (pr.steedGate) {
        pr.steedGate.open = !!f.steedOpen;
        pr.steedGate.openAnim = f.steedAnim || (f.steedOpen ? 1 : 0);
      }
      if (pr.rottenDoor) {
        pr.rottenDoor.broken = !!f.rottenBroken;
        pr.rottenDoor.hp = f.rottenHp ?? 100;
      }
      if (pr.metalGate) {
        pr.metalGate.carved = !!f.metalCarved;
        pr.metalGate.progress = f.metalProg || 0;
      }
    } else if (wid === 5) {
      if (Array.isArray(f.tempted) && pr.temptations) {
        f.tempted.forEach((v, i) => { if (pr.temptations[i]) pr.temptations[i].triggered = !!v; });
      }
    }
    specState.time += dt;
  }

  // =========================================================================
  // 3. 排序邏輯與 QR Code 產生器
  // =========================================================================
  function sortStandings(playersList) {
    return playersList.slice().sort((a, b) => {
      const aFin = !!(a.finished);
      const bFin = !!(b.finished);
      if (aFin && bFin) return (a.netTime || 9999) - (b.netTime || 9999);
      if (aFin !== bFin) return aFin ? -1 : 1;
      const aProg = (a.progressPct || 0) + (a.slipsGot || 0) * 5;
      const bProg = (b.progressPct || 0) + (b.slipsGot || 0) * 5;
      if (bProg !== aProg) return bProg - aProg;
      return (a.slot || 0) - (b.slot || 0);
    });
  }

  function renderQRCodeBox(containerEl, url) {
    if (!containerEl) return;
    if (typeof window.qrcode === 'function') {
      try {
        const qr = window.qrcode(0, 'M');
        qr.addData(url);
        qr.make();
        containerEl.innerHTML = qr.createSvgTag({ cellSize: 5, margin: 2 });
        const svg = containerEl.querySelector('svg');
        if (svg) {
          svg.style.width = '148px';
          svg.style.height = '148px';
          svg.className = 'mx-auto rounded-xl border-4 border-white shadow bg-white p-1';
        }
        return;
      } catch (e) {}
    }
    containerEl.innerHTML = `
      <div class="w-36 h-36 mx-auto rounded-2xl bg-slate-100 border-2 border-dashed border-sky-400 flex flex-col items-center justify-center p-2 text-center">
        <span class="text-2xl mb-1">🔗</span>
        <span class="text-[11px] font-black text-sky-900">請複製右側連結或房號</span>
      </div>
    `;
  }

  // =========================================================================
  // 4. 全域多人狀態與 UI 建置
  // =========================================================================
  const myPlayerId = makePlayerId();
  let transport = null;
  let role = null; // 'host' | 'student' | null

  // 房務狀態（Host 權威維護，Student 同步接收）
  let roomState = {
    roomCode: '',
    transportMode: 'local', // 'local' | 'supabase'
    worldId: 1,
    format: '4p', // '2p' | '4p'
    status: 'idle', // 'idle' | 'lobby' | 'countdown' | 'racing' | 'ended'
    countdownValue: 3,
    raceElapsed: 0,
    suddenDeathActive: false,
    suddenDeathLeft: 60,
    players: [] // [{ playerId, name, slot, joinedAt, ...snap, penaltyAlertTimer, lastPenaltyText }]
  };

  let hostSpectatorWorlds = {}; // slot -> spectatorWorldState
  let studentSyncTimer = 0;
  let studentLocalSlot = 0;
  let currentActiveQuestion = null; // 僅包含題目與中性選項，絕對不傳送正確答案或學生所選結果
  let airplayQuestionsEnabled = true;
  let lastQuestionDockSignature = '';

  function escHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildStudentJoinUrl(roomCode, tMode) {
    const base = `${window.location.origin}${window.location.pathname}`;
    const q = new URLSearchParams();
    q.set('room', roomCode);
    q.set('transport', tMode === 'local' ? 'local' : 'supabase');
    return `${base}?${q.toString()}`;
  }

  function ensureMultiplayerDom() {
    if (document.getElementById('raceLobbyModal')) return;

    // 1. 多人開房／入房大廳 Modal
    const lobby = document.createElement('div');
    lobby.id = 'raceLobbyModal';
    lobby.className = 'hidden fixed inset-0 z-[68] bg-sky-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-5';
    lobby.innerHTML = `
      <div class="w-full max-w-3xl max-h-[92vh] rounded-3xl bg-gradient-to-b from-sky-50 via-white to-sky-50 border-4 border-white shadow-2xl flex flex-col overflow-hidden">
        <div class="shrink-0 px-5 py-3.5 bg-gradient-to-r from-rose-500 via-amber-500 to-sky-500 text-white border-b-4 border-white flex items-center justify-between gap-2">
          <div>
            <span class="inline-block text-[11px] font-black bg-white/95 text-rose-800 px-2.5 py-0.5 rounded-full mb-1 shadow-sm">
              🏎️ 模式二・多人即時競速（2人對決 / 4人 2×2 四分割）
            </span>
            <h2 class="text-lg sm:text-xl font-black drop-shadow">《勸學》課室競速大廳</h2>
          </div>
          <button id="btnCloseRaceLobby" type="button" class="w-10 h-10 rounded-full bg-rose-600 hover:bg-rose-400 text-white font-black text-lg border-2 border-white shadow-md cursor-pointer shrink-0">✕</button>
        </div>

        <div class="shrink-0 px-5 pt-3 flex gap-2 border-b border-sky-200 bg-sky-50/80">
          <button id="tabBtnHost" type="button" class="px-4 py-2 rounded-t-2xl font-black text-xs sm:text-sm bg-white text-sky-900 border-2 border-b-0 border-sky-200 cursor-pointer">
            🖥️ 老師開房（投影機分割直播）
          </button>
          <button id="tabBtnStudent" type="button" class="px-4 py-2 rounded-t-2xl font-black text-xs sm:text-sm bg-sky-100/70 text-slate-600 border-2 border-b-0 border-transparent hover:bg-white/70 cursor-pointer">
            📱 學生加入（iPad 單人競速）
          </button>
        </div>

        <div class="flex-1 overflow-y-auto custom-scroll p-4 sm:p-6">
          <!-- 老師端設定＆待機室 -->
          <div id="raceHostPane" class="space-y-4">
            <div id="hostSetupCard" class="space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div class="rounded-2xl bg-sky-50 border-2 border-sky-200 p-3.5 space-y-2">
                  <div class="text-xs font-black text-sky-900">1. 選擇人數賽制（投影機排版）</div>
                  <div class="grid grid-cols-2 gap-2" id="hostFormatBtns">
                    <button type="button" data-fmt="2p" class="host-fmt-btn px-3 py-2 rounded-xl border-2 border-slate-200 bg-white text-xs font-black text-slate-700 cursor-pointer">
                      ⚔️ 2 人對決<br><span class="text-[10px] font-bold text-slate-500">左右雙分割</span>
                    </button>
                    <button type="button" data-fmt="4p" class="host-fmt-btn px-3 py-2 rounded-xl border-2 border-amber-400 bg-amber-50 text-xs font-black text-amber-900 cursor-pointer">
                      🏆 3–4 人大戰<br><span class="text-[10px] font-bold text-amber-700">2×2 四分割</span>
                    </button>
                  </div>
                </div>

                <div class="rounded-2xl bg-amber-50 border-2 border-amber-200 p-3.5 space-y-2">
                  <div class="text-xs font-black text-amber-900">2. 選擇連線通道</div>
                  <div class="grid grid-cols-2 gap-2" id="hostTransportBtns">
                    <button type="button" data-tr="local" class="host-tr-btn px-3 py-2 rounded-xl border-2 border-emerald-400 bg-emerald-50 text-xs font-black text-emerald-900 cursor-pointer">
                      🖥️ 本機分頁模擬<br><span class="text-[10px] font-bold text-emerald-700">免 Key 即時試玩</span>
                    </button>
                    <button type="button" data-tr="supabase" class="host-tr-btn px-3 py-2 rounded-xl border-2 border-slate-200 bg-white text-xs font-black text-slate-700 cursor-pointer">
                      ☁️ Supabase 雲端<br><span class="text-[10px] font-bold text-slate-500">跨裝置 iPad QR</span>
                    </button>
                  </div>
                </div>
              </div>

              <!-- Supabase 金鑰摺疊設定區 -->
              <div id="supabaseConfigPanel" class="hidden rounded-2xl bg-indigo-50/90 border-2 border-indigo-200 p-4 space-y-2.5 text-xs">
                <div class="flex flex-wrap items-center justify-between gap-2">
                  <span class="font-black text-indigo-950">🔑 Supabase 雲端即時連線設定（儲存於本機瀏覽器）</span>
                  <span id="sbConfigStatus" class="px-2 py-0.5 rounded-full bg-white text-indigo-800 font-bold">尚未填入</span>
                </div>
                <p class="text-slate-600 font-bold leading-relaxed">
                  於免費 Supabase 專案的 <em>Project Settings → API</em> 複製 Project URL 與 anon public key 貼入下方，即可支援全校 iPad 掃 QR Code 跨網連線（無須建置任何伺服器或資料庫表）：
                </p>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input id="sbUrlInput" type="url" placeholder="https://xxxx.supabase.co" class="px-3 py-2 rounded-xl border-2 border-indigo-200 bg-white font-bold text-slate-800 w-full">
                  <input id="sbKeyInput" type="text" placeholder="eyJ... (anon public key)" class="px-3 py-2 rounded-xl border-2 border-indigo-200 bg-white font-bold text-slate-800 w-full">
                </div>
                <button id="btnSaveSbConfig" type="button" class="px-4 py-1.5 rounded-full bg-indigo-600 hover:bg-indigo-500 text-white font-black cursor-pointer">
                  💾 儲存雲端設定
                </button>
              </div>

              <div class="rounded-2xl bg-white border-2 border-sky-200 p-3.5 space-y-2">
                <div class="text-xs font-black text-sky-900">3. 選擇比賽關卡（單局鬥快集齊竹簡＋破陣）</div>
                <div id="hostWorldSelectBtns" class="flex flex-wrap gap-2"></div>
              </div>

              <div class="flex justify-center pt-1">
                <button id="btnCreateRaceRoom" type="button" class="nintendo-pill-btn btn-gold px-8 py-3.5 text-base sm:text-lg">
                  🚩 建立比賽房間並產生 QR Code！
                </button>
              </div>
            </div>

            <!-- 老師端：房間已開啟・QR Code 待機室 -->
            <div id="hostWaitingCard" class="hidden space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center rounded-2xl bg-sky-50 border-2 border-sky-200 p-4">
                <div class="text-center space-y-1">
                  <div class="text-[11px] font-black text-sky-800">📱 iPad 相機掃碼入房</div>
                  <div id="hostQrBox" class="flex justify-center"></div>
                </div>
                <div class="sm:col-span-2 space-y-2.5">
                  <div class="flex flex-wrap items-center gap-2">
                    <span class="px-3 py-1 rounded-full bg-amber-400 text-amber-950 font-black text-xs">房號：<span id="hostRoomCodeText" class="text-base tracking-widest">----</span></span>
                    <span id="hostRoomInfoPill" class="px-3 py-1 rounded-full bg-white border border-sky-200 text-sky-900 font-black text-xs">World 1 • 4人</span>
                    <span id="hostChannelPill" class="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 font-bold text-[11px]">待機中</span>
                  </div>
                  <div class="flex flex-wrap gap-2">
                    <button id="btnCopyRoomUrl" type="button" class="px-3.5 py-1.5 rounded-full bg-white hover:bg-sky-100 border-2 border-sky-300 text-xs font-black text-sky-900 cursor-pointer">
                      📋 複製學生加入連結
                    </button>
                    <button id="btnOpenSimTab" type="button" class="px-3.5 py-1.5 rounded-full bg-indigo-100 hover:bg-indigo-200 border-2 border-indigo-300 text-xs font-black text-indigo-900 cursor-pointer">
                      ➕ 新開模擬學生分頁
                    </button>
                  </div>
                  <p class="text-[11px] font-bold text-slate-500">規則：全體須集齊本關所有金竹簡方可衝線；第 1 名破陣完成後啟動 60 秒埋尾倒數！</p>
                </div>
              </div>

              <div class="space-y-2">
                <div class="flex items-center justify-between">
                  <span class="text-xs font-black text-slate-800">👥 已加入參賽同學（<span id="hostJoinedCount">0</span> / <span id="hostMaxCount">4</span>）</span>
                  <button id="btnHostCloseRoom" type="button" class="text-xs font-bold text-rose-600 hover:underline cursor-pointer">解散房間重新設定</button>
                </div>
                <div id="hostPlayerRoster" class="grid grid-cols-2 sm:grid-cols-4 gap-2.5"></div>
              </div>

              <div class="flex justify-center pt-1">
                <button id="btnHostStartRace" type="button" class="nintendo-pill-btn btn-gold px-8 py-3.5 text-base sm:text-lg opacity-50 pointer-events-none">
                  🚀 等候學生加入中…
                </button>
              </div>
            </div>
          </div>

          <!-- 學生端：輸入房號加入／等候開波 -->
          <div id="raceStudentPane" class="hidden space-y-4">
            <div id="studentJoinFormCard" class="max-w-md mx-auto space-y-3.5 rounded-2xl bg-sky-50 border-2 border-sky-200 p-5">
              <div class="space-y-1">
                <label class="text-xs font-black text-sky-900">1. 輸入 4 位數房間號碼</label>
                <input id="stuRoomInput" type="text" maxlength="6" placeholder="例如：3842" class="w-full px-4 py-2.5 rounded-xl border-2 border-sky-300 bg-white font-black text-xl tracking-widest text-center text-slate-900">
              </div>
              <div class="space-y-1">
                <label class="text-xs font-black text-sky-900">2. 輸入你的姓名／學號</label>
                <input id="stuNameInput" type="text" maxlength="14" placeholder="例如：陳大文 (3A)" class="w-full px-4 py-2.5 rounded-xl border-2 border-sky-300 bg-white font-bold text-base text-slate-900">
              </div>
              <div class="space-y-1">
                <label class="text-xs font-black text-sky-900">3. 連線方式（掃碼通常已自動選定）</label>
                <div class="grid grid-cols-2 gap-2">
                  <button type="button" data-str="local" class="stu-tr-btn px-3 py-2 rounded-xl border-2 border-emerald-400 bg-emerald-50 text-xs font-black text-emerald-900 cursor-pointer">🖥️ 本機模擬房</button>
                  <button type="button" data-str="supabase" class="stu-tr-btn px-3 py-2 rounded-xl border-2 border-slate-200 bg-white text-xs font-black text-slate-700 cursor-pointer">☁️ Supabase 雲端房</button>
                </div>
              </div>
              <p id="stuJoinError" class="hidden text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2"></p>
              <button id="btnStudentJoinRoom" type="button" class="nintendo-pill-btn btn-gold w-full py-3 text-base">
                🎮 加入比賽房間！
              </button>
            </div>

            <div id="studentWaitingCard" class="hidden max-w-md mx-auto rounded-2xl bg-emerald-50 border-2 border-emerald-300 p-6 text-center space-y-3">
              <div class="text-4xl">⏳</div>
              <div id="stuWaitSlotBadge" class="inline-block px-3 py-1 rounded-full bg-emerald-600 text-white text-xs font-black">P1 • 連線成功</div>
              <h3 id="stuWaitTitle" class="text-lg font-black text-slate-900">已進入 0000 號房！</h3>
              <p id="stuWaitDesc" class="text-xs sm:text-sm font-bold text-slate-600">
                準備好即可用單人模式熟悉界面，老師大螢幕撳「開始比賽」後將同步倒數 3-2-1 出發！
              </p>
              <button id="btnStudentLeaveRoom" type="button" class="px-4 py-1.5 rounded-full bg-white hover:bg-rose-50 border-2 border-rose-200 text-xs font-black text-rose-600 cursor-pointer">
                離開房間
              </button>
            </div>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(lobby);

    // 2. 3-2-1 同步倒數遮罩
    const cdOverlay = document.createElement('div');
    cdOverlay.id = 'raceCountdownOverlay';
    cdOverlay.className = 'hidden fixed inset-0 z-[85] bg-sky-950/70 backdrop-blur-sm flex flex-col items-center justify-center select-none pointer-events-auto';
    cdOverlay.innerHTML = `
      <div class="text-amber-300 font-black text-lg sm:text-2xl tracking-widest mb-3 drop-shadow">《勸學》即時競速即將開始！</div>
      <div id="raceCountdownNum" class="pk-title-logo text-8xl sm:text-9xl font-black leading-none">3</div>
      <div id="raceCountdownWorld" class="mt-4 px-5 py-1.5 rounded-full bg-white/95 text-sky-900 font-black text-sm shadow-xl">World 1：質變工坊</div>
    `;
    document.body.appendChild(cdOverlay);

    // 3. 學生端比賽中輕量浮標（貼齊頂部右側／中間，保留全螢幕單人體驗）
    const stuBar = document.createElement('div');
    stuBar.id = 'raceStudentBar';
    stuBar.className = 'hidden fixed bottom-16 left-3 sm:bottom-3 sm:left-1/2 sm:-translate-x-1/2 z-30 flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/90 text-white border-2 border-amber-400 shadow-xl text-xs font-black pointer-events-none';
    stuBar.innerHTML = `
      <span id="stuBarRankPill" class="px-2 py-0.5 rounded-full bg-amber-400 text-amber-950">🏁 第 1 名</span>
      <span id="stuBarRoomText">房號 ----</span>
      <span id="stuBarSuddenDeath" class="hidden px-2 py-0.5 rounded-full bg-rose-500 text-white animate-pulse">⏳ 最後衝線：60s</span>
    `;
    document.body.appendChild(stuBar);

    // 4. 老師端全螢幕分割直播牆（2 人左右分割 / 3-4 人 2×2 四分割）
    const arena = document.createElement('div');
    arena.id = 'hostArenaView';
    arena.className = 'hidden fixed inset-0 z-[45] bg-slate-950 flex flex-col select-none';
    arena.innerHTML = `
      <div class="shrink-0 px-4 py-2 bg-gradient-to-r from-indigo-700 via-sky-600 to-rose-600 text-white border-b-2 border-white/80 flex flex-wrap items-center justify-between gap-2 shadow-lg">
        <div class="flex items-center gap-2.5 flex-wrap">
          <span class="px-3 py-0.5 rounded-full bg-amber-400 text-amber-950 font-black text-xs shadow">📡 課室競速直播 • 房號 <span id="arenaRoomCode">----</span></span>
          <span id="arenaWorldTitle" class="font-black text-xs sm:text-sm drop-shadow">World 1</span>
        </div>
        <div class="flex items-center gap-2.5 flex-wrap">
          <span id="arenaClockPill" class="px-3 py-0.5 rounded-full bg-white text-slate-900 font-mono font-black text-xs sm:text-sm shadow">⏱️ 00:00.0</span>
          <span id="arenaSuddenDeathPill" class="hidden px-3 py-0.5 rounded-full bg-rose-500 text-white font-black text-xs border border-white animate-pulse">🚨 首名已衝線！最後倒數 60s</span>
          <button id="btnToggleAirplayQuestions" type="button" class="px-3 py-1 rounded-full bg-sky-100 hover:bg-white text-sky-950 font-black text-xs border border-white shadow cursor-pointer" title="投影機顯示同學現正面對的思考題目（不洩漏作答選擇）">
            📝 投影思考題：開
          </button>
          <button id="btnArenaForceEnd" type="button" class="px-3 py-1 rounded-full bg-amber-400 hover:bg-amber-300 text-amber-950 font-black text-xs border border-white shadow cursor-pointer">
            🏁 立即結算頒獎
          </button>
          <button id="btnArenaExit" type="button" class="px-3 py-1 rounded-full bg-rose-600 hover:bg-rose-500 text-white font-black text-xs border border-white shadow cursor-pointer">
            ✕ 離開直播
          </button>
        </div>
      </div>
      <div class="flex-1 relative overflow-hidden bg-slate-900">
        <canvas id="hostArenaCanvas" class="block w-full h-full"></canvas>
      </div>
      <!-- AirPlay 課堂共學思考題投影欄（當有學生答題時自動展開，絕不顯示學生選項及答案） -->
      <div id="hostQuestionDock" class="hidden shrink-0 bg-slate-950/95 border-t-4 border-amber-400 px-3 sm:px-5 py-2.5 shadow-2xl">
        <div class="max-w-7xl mx-auto space-y-2">
          <div class="flex items-center justify-between gap-2 text-xs font-black text-amber-300">
            <span>💡 課堂共學思考題（AirPlay 實時同步：隱藏學生作答，全班一齊思考！）</span>
            <span id="hostQuestionActiveCount" class="text-[11px] bg-amber-400/20 border border-amber-300/40 px-2.5 py-0.5 rounded-full"></span>
          </div>
          <div id="hostQuestionCards" class="grid grid-cols-1 md:grid-cols-2 gap-2.5"></div>
        </div>
      </div>
    `;
    document.body.appendChild(arena);

    // 5. 終局 1st–4th 頒獎台結算 Modal
    const podium = document.createElement('div');
    podium.id = 'racePodiumModal';
    podium.className = 'hidden fixed inset-0 z-[80] bg-sky-950/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6';
    podium.innerHTML = `
      <div class="w-full max-w-2xl max-h-[90vh] rounded-3xl bg-gradient-to-b from-amber-50 via-white to-sky-50 border-4 border-white shadow-2xl flex flex-col overflow-hidden">
        <div class="shrink-0 px-5 py-4 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500 text-white border-b-4 border-white text-center">
          <div class="text-xs font-black tracking-widest bg-white/95 text-amber-900 px-3 py-0.5 rounded-full inline-block mb-1 shadow">
            🏆 比賽圓滿結束・官方成績頒獎台
          </div>
          <h2 id="podiumTitle" class="text-xl sm:text-2xl font-black drop-shadow">《勸學》競速 1st–4th 排名總結</h2>
        </div>
        <div id="podiumList" class="flex-1 overflow-y-auto custom-scroll p-4 sm:p-6 space-y-3"></div>
        <div class="shrink-0 bg-sky-50 border-t-2 border-sky-200 px-5 py-3.5 flex flex-wrap items-center justify-center gap-3">
          <button id="btnPodiumPlayAgain" type="button" class="hidden nintendo-pill-btn btn-gold px-6 py-2.5 text-sm">
            🔄 老師再開新一局
          </button>
          <button id="btnPodiumExit" type="button" class="nintendo-pill-btn btn-sky px-6 py-2.5 text-sm">
            🏠 返回主畫面
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(podium);

    bindMultiplayerEvents();
  }

  // =========================================================================
  // 5. 大廳互動與房務同步控制
  // =========================================================================
  let selectedFormat = '4p';
  let selectedWorld = 1;
  let selectedHostTransport = 'local';
  let selectedStuTransport = 'local';

  function bindMultiplayerEvents() {
    document.getElementById('btnCloseRaceLobby').addEventListener('click', () => {
      document.getElementById('raceLobbyModal').classList.add('hidden');
    });

    const switchTab = (tab) => {
      const hostBtn = document.getElementById('tabBtnHost');
      const stuBtn = document.getElementById('tabBtnStudent');
      const hostPane = document.getElementById('raceHostPane');
      const stuPane = document.getElementById('raceStudentPane');
      if (tab === 'host') {
        hostPane.classList.remove('hidden'); stuPane.classList.add('hidden');
        hostBtn.className = 'px-4 py-2 rounded-t-2xl font-black text-xs sm:text-sm bg-white text-sky-900 border-2 border-b-0 border-sky-200 cursor-pointer';
        stuBtn.className = 'px-4 py-2 rounded-t-2xl font-black text-xs sm:text-sm bg-sky-100/70 text-slate-600 border-2 border-b-0 border-transparent hover:bg-white/70 cursor-pointer';
      } else {
        stuPane.classList.remove('hidden'); hostPane.classList.add('hidden');
        stuBtn.className = 'px-4 py-2 rounded-t-2xl font-black text-xs sm:text-sm bg-white text-sky-900 border-2 border-b-0 border-sky-200 cursor-pointer';
        hostBtn.className = 'px-4 py-2 rounded-t-2xl font-black text-xs sm:text-sm bg-sky-100/70 text-slate-600 border-2 border-b-0 border-transparent hover:bg-white/70 cursor-pointer';
      }
    };
    window._switchRaceLobbyTab = switchTab;
    document.getElementById('tabBtnHost').addEventListener('click', () => switchTab('host'));
    document.getElementById('tabBtnStudent').addEventListener('click', () => switchTab('student'));

    // 賽制選擇 (2p vs 4p)
    document.querySelectorAll('.host-fmt-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedFormat = btn.dataset.fmt;
        document.querySelectorAll('.host-fmt-btn').forEach(b => {
          b.className = b.dataset.fmt === selectedFormat
            ? 'host-fmt-btn px-3 py-2 rounded-xl border-2 border-amber-400 bg-amber-50 text-xs font-black text-amber-900 cursor-pointer'
            : 'host-fmt-btn px-3 py-2 rounded-xl border-2 border-slate-200 bg-white text-xs font-black text-slate-700 cursor-pointer';
        });
      });
    });

    // Host 通道選擇 & Supabase 設定讀取
    const sbPanel = document.getElementById('supabaseConfigPanel');
    const sbCfg = getStoredSupabaseConfig();
    if (sbCfg.url) document.getElementById('sbUrlInput').value = sbCfg.url;
    if (sbCfg.anonKey) document.getElementById('sbKeyInput').value = sbCfg.anonKey;
    const refreshSbStatus = () => {
      const c = getStoredSupabaseConfig();
      const st = document.getElementById('sbConfigStatus');
      st.textContent = (c.url && c.anonKey) ? '✅ 已設定雲端金鑰' : '⚠️ 尚未設定（將無法跨網連線）';
      st.className = (c.url && c.anonKey)
        ? 'px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-900 font-bold'
        : 'px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 font-bold';
    };
    refreshSbStatus();

    const setHostTransport = (tr) => {
      selectedHostTransport = tr;
      sbPanel.classList.toggle('hidden', tr !== 'supabase');
      document.querySelectorAll('.host-tr-btn').forEach(b => {
        b.className = b.dataset.tr === tr
          ? 'host-tr-btn px-3 py-2 rounded-xl border-2 border-emerald-400 bg-emerald-50 text-xs font-black text-emerald-900 cursor-pointer'
          : 'host-tr-btn px-3 py-2 rounded-xl border-2 border-slate-200 bg-white text-xs font-black text-slate-700 cursor-pointer';
      });
    };
    document.querySelectorAll('.host-tr-btn').forEach(btn => {
      btn.addEventListener('click', () => setHostTransport(btn.dataset.tr));
    });
    // 若已有雲端設定（共用設定檔或本機已儲存），老師開房預設直接用 Supabase 跨裝置連線
    if (sbCfg.url && sbCfg.anonKey) setHostTransport('supabase');

    document.getElementById('btnSaveSbConfig').addEventListener('click', () => {
      const u = document.getElementById('sbUrlInput').value;
      const k = document.getElementById('sbKeyInput').value;
      saveSupabaseConfig(u, k);
      refreshSbStatus();
      if (typeof showToast === 'function') showToast('💾 已儲存 Supabase 設定', '可立即建立跨裝置雲端比賽房間');
    });

    // Student 通道選擇
    const setStuTransport = (tr) => {
      selectedStuTransport = tr;
      document.querySelectorAll('.stu-tr-btn').forEach(b => {
        b.className = b.dataset.str === tr
          ? 'stu-tr-btn px-3 py-2 rounded-xl border-2 border-emerald-400 bg-emerald-50 text-xs font-black text-emerald-900 cursor-pointer'
          : 'stu-tr-btn px-3 py-2 rounded-xl border-2 border-slate-200 bg-white text-xs font-black text-slate-700 cursor-pointer';
      });
    };
    window._setStuTransportUI = setStuTransport;
    document.querySelectorAll('.stu-tr-btn').forEach(btn => {
      btn.addEventListener('click', () => setStuTransport(btn.dataset.str));
    });

    // 關卡選擇按鈕
    const wWrap = document.getElementById('hostWorldSelectBtns');
    wWrap.innerHTML = [1, 2, 3, 4, 5].map(id => `
      <button type="button" data-wid="${id}" class="host-wid-btn px-3.5 py-1.5 rounded-full border-2 ${id === 1 ? 'border-amber-400 bg-amber-100 text-amber-950' : 'border-slate-200 bg-slate-50 text-slate-700'} text-xs font-black cursor-pointer">
        W${id}
      </button>
    `).join('');
    wWrap.querySelectorAll('.host-wid-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        selectedWorld = Number(btn.dataset.wid);
        wWrap.querySelectorAll('.host-wid-btn').forEach(b => {
          const active = Number(b.dataset.wid) === selectedWorld;
          b.className = `host-wid-btn px-3.5 py-1.5 rounded-full border-2 ${active ? 'border-amber-400 bg-amber-100 text-amber-950' : 'border-slate-200 bg-slate-50 text-slate-700'} text-xs font-black cursor-pointer`;
        });
      });
    });

    // 建立房間（Host）
    document.getElementById('btnCreateRaceRoom').addEventListener('click', () => {
      if (selectedHostTransport === 'supabase') {
        const cfg = getStoredSupabaseConfig();
        if (!cfg.url || !cfg.anonKey) {
          if (typeof showToast === 'function') showToast('⚠️ 請先填寫 Supabase URL 及 Key', '或改選「本機分頁模擬」立即單機試玩');
          sbPanel.classList.remove('hidden');
          return;
        }
      }
      startHostingRoom();
    });

    document.getElementById('btnHostCloseRoom').addEventListener('click', resetMultiplayerSession);
    document.getElementById('btnCopyRoomUrl').addEventListener('click', () => {
      const url = buildStudentJoinUrl(roomState.roomCode, roomState.transportMode);
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(url).then(() => {
          if (typeof showToast === 'function') showToast('📋 已複製學生入房連結', url);
        });
      }
    });
    document.getElementById('btnOpenSimTab').addEventListener('click', () => {
      const url = buildStudentJoinUrl(roomState.roomCode, roomState.transportMode);
      window.open(url, '_blank', 'noopener');
    });
    document.getElementById('btnHostStartRace').addEventListener('click', triggerHostStartRace);

    // 學生加入／離開房間
    document.getElementById('btnStudentJoinRoom').addEventListener('click', joinRoomAsStudent);
    document.getElementById('btnStudentLeaveRoom').addEventListener('click', resetMultiplayerSession);

    // 老師直播牆控制按鈕
    document.getElementById('btnToggleAirplayQuestions').addEventListener('click', () => {
      airplayQuestionsEnabled = !airplayQuestionsEnabled;
      const btn = document.getElementById('btnToggleAirplayQuestions');
      if (btn) {
        btn.textContent = airplayQuestionsEnabled ? '📝 投影思考題：開' : '🙈 投影思考題：關';
        btn.className = airplayQuestionsEnabled
          ? 'px-3 py-1 rounded-full bg-sky-100 hover:bg-white text-sky-950 font-black text-xs border border-white shadow cursor-pointer'
          : 'px-3 py-1 rounded-full bg-slate-700 hover:bg-slate-600 text-slate-200 font-black text-xs border border-slate-500 shadow cursor-pointer';
      }
      lastQuestionDockSignature = '';
      updateHostQuestionDock();
    });
    document.getElementById('btnArenaForceEnd').addEventListener('click', () => {
      if (role === 'host') finalizeHostRace();
    });
    document.getElementById('btnArenaExit').addEventListener('click', () => {
      resetMultiplayerSession();
    });

    // 頒獎台按鈕
    document.getElementById('btnPodiumExit').addEventListener('click', () => {
      document.getElementById('racePodiumModal').classList.add('hidden');
      resetMultiplayerSession();
    });
    document.getElementById('btnPodiumPlayAgain').addEventListener('click', () => {
      document.getElementById('racePodiumModal').classList.add('hidden');
      if (role === 'host') {
        document.getElementById('hostArenaView').classList.add('hidden');
        roomState.status = 'lobby';
        roomState.raceElapsed = 0;
        roomState.suddenDeathActive = false;
        roomState.suddenDeathLeft = 60;
        roomState.players.forEach(pl => {
          pl.finished = false; pl.x = 120; pl.y = GROUND_Y - 38;
          pl.progressPct = 0; pl.slipsGot = 0; pl.mistakes = 0; pl.penalty = 0; pl.netTime = 0;
          pl.stage = 'running'; pl.stageDetail = '準備就緒';
          hostSpectatorWorlds[pl.slot] = createSpectatorWorldState(roomState.worldId);
        });
        document.getElementById('raceLobbyModal').classList.remove('hidden');
        renderHostRoster();
        broadcastHostState();
      }
    });
  }

  function renderHostRoster() {
    const maxN = roomState.format === '2p' ? 2 : 4;
    const countEl = document.getElementById('hostJoinedCount');
    const maxEl = document.getElementById('hostMaxCount');
    const wrap = document.getElementById('hostPlayerRoster');
    const startBtn = document.getElementById('btnHostStartRace');
    if (countEl) countEl.textContent = String(roomState.players.length);
    if (maxEl) maxEl.textContent = String(maxN);
    if (!wrap) return;

    const cards = [];
    for (let i = 0; i < maxN; i++) {
      const pl = roomState.players.find(item => item.slot === i);
      const sc = SLOT_COLORS[i];
      if (pl) {
        cards.push(`
          <div class="rounded-2xl bg-white border-2 ${sc.border} p-3 text-center shadow-sm space-y-1">
            <div class="text-xl">${sc.dot}</div>
            <div class="text-xs font-black text-slate-900 truncate">${pl.name}</div>
            <div class="text-[10px] font-bold text-emerald-700">✅ 已入座 (${sc.name})</div>
          </div>
        `);
      } else {
        cards.push(`
          <div class="rounded-2xl bg-slate-100/80 border-2 border-dashed border-slate-300 p-3 text-center space-y-1">
            <div class="text-xl opacity-40">${sc.dot}</div>
            <div class="text-xs font-bold text-slate-400">等候學生 ${i + 1}…</div>
            <div class="text-[10px] text-slate-400">掃 QR Code 加入</div>
          </div>
        `);
      }
    }
    wrap.innerHTML = cards.join('');

    if (startBtn) {
      if (roomState.players.length >= 1) {
        startBtn.classList.remove('opacity-50', 'pointer-events-none');
        startBtn.textContent = `🚀 全員準備好！開始 3-2-1 倒數（${roomState.players.length} 人）`;
      } else {
        startBtn.classList.add('opacity-50', 'pointer-events-none');
        startBtn.textContent = '🚀 等候最少 1 位學生加入…';
      }
    }
  }

  function broadcastHostState() {
    if (role !== 'host' || !transport) return;
    transport.send('host_state', {
      roomCode: roomState.roomCode,
      worldId: roomState.worldId,
      format: roomState.format,
      status: roomState.status,
      countdownValue: roomState.countdownValue,
      raceElapsed: roomState.raceElapsed,
      suddenDeathActive: roomState.suddenDeathActive,
      suddenDeathLeft: Math.ceil(roomState.suddenDeathLeft),
      players: roomState.players.map(pl => ({
        playerId: pl.playerId,
        name: pl.name,
        slot: pl.slot,
        progressPct: pl.progressPct || 0,
        slipsGot: pl.slipsGot || 0,
        slipsTotal: pl.slipsTotal || 3,
        finished: !!pl.finished,
        netTime: pl.netTime || 0,
        penalty: pl.penalty || 0,
        mistakes: pl.mistakes || 0,
        medalTier: pl.medalTier || null,
        stageDetail: pl.stageDetail || ''
      }))
    });
  }

  function startHostingRoom() {
    if (transport) transport.close();
    role = 'host';
    const code = String(Math.floor(1000 + Math.random() * 9000));
    roomState = {
      roomCode: code,
      transportMode: selectedHostTransport,
      worldId: selectedWorld,
      format: selectedFormat,
      status: 'lobby',
      countdownValue: 3,
      raceElapsed: 0,
      suddenDeathActive: false,
      suddenDeathLeft: 60,
      players: []
    };
    hostSpectatorWorlds = {};

    document.getElementById('hostSetupCard').classList.add('hidden');
    document.getElementById('hostWaitingCard').classList.remove('hidden');
    document.getElementById('hostRoomCodeText').textContent = code;
    document.getElementById('hostRoomInfoPill').textContent = `World ${selectedWorld} • ${selectedFormat === '2p' ? '2人對決' : '4人 2×2'}`;
    document.getElementById('btnOpenSimTab').classList.toggle('hidden', selectedHostTransport !== 'local');

    const joinUrl = buildStudentJoinUrl(code, selectedHostTransport);
    renderQRCodeBox(document.getElementById('hostQrBox'), joinUrl);
    renderHostRoster();

    const pill = document.getElementById('hostChannelPill');
    transport = createTransport(code, selectedHostTransport, handleHostIncoming, (st) => {
      if (!pill) return;
      if (st === 'CONNECTED_LOCAL') pill.textContent = '🟢 本機模擬連線中';
      else if (st === 'CONNECTED_SUPABASE') pill.textContent = '🟢 Supabase 雲端待機中';
      else pill.textContent = `⚠️ 連線異常 (${st})`;
    });
  }

  function handleHostIncoming(event, payload) {
    if (role !== 'host' || !payload) return;
    const maxN = roomState.format === '2p' ? 2 : 4;

    if (event === 'player_join') {
      let existing = roomState.players.find(pl => pl.playerId === payload.playerId);
      if (!existing) {
        if (roomState.players.length >= maxN) {
          transport.send('room_full', { targetId: payload.playerId });
          return;
        }
        let slot = 0;
        while (roomState.players.some(pl => pl.slot === slot)) slot++;
        existing = {
          playerId: payload.playerId,
          name: String(payload.name || `學生 ${slot + 1}`).slice(0, 14),
          slot,
          x: 120, y: GROUND_Y - 38,
          progressPct: 0,
          slipsGot: 0, slipsTotal: 3,
          stage: 'running', stageDetail: '準備就緒',
          finished: false, netTime: 0, penalty: 0, mistakes: 0,
          penaltyAlertTimer: 0, lastPenaltyText: ''
        };
        roomState.players.push(existing);
        hostSpectatorWorlds[slot] = createSpectatorWorldState(roomState.worldId);
        if (typeof sfx !== 'undefined' && typeof sfx.pickup === 'function') sfx.pickup();
      } else {
        existing.name = String(payload.name || existing.name).slice(0, 14);
      }
      renderHostRoster();
      broadcastHostState();
    } else if (event === 'player_sync') {
      const pl = roomState.players.find(item => item.playerId === payload.playerId);
      if (!pl) return;
      Object.assign(pl, payload);
      if (hostSpectatorWorlds[pl.slot]) {
        applySnapshotToSpectator(hostSpectatorWorlds[pl.slot], payload, 0.1);
      }
      updateHostQuestionDock();
    } else if (event === 'player_penalty') {
      const pl = roomState.players.find(item => item.playerId === payload.playerId);
      if (pl) {
        pl.penaltyAlertTimer = 2.0;
        pl.lastPenaltyText = `❌ 答錯 +${payload.seconds || 8}s`;
      }
    } else if (event === 'player_finish') {
      const pl = roomState.players.find(item => item.playerId === payload.playerId);
      if (pl) {
        pl.finished = true;
        pl.activeQuestion = null;
        pl.netTime = payload.netTime;
        pl.penalty = payload.penaltySeconds;
        pl.mistakes = payload.mistakes;
        pl.medalTier = payload.medalTier;
        pl.slipsGot = payload.slipsGot;
        pl.slipsTotal = payload.slipsTotal;
        pl.stage = 'finished';
        pl.stageDetail = '已衝線破陣！';
        if (typeof sfx !== 'undefined' && typeof sfx.victory === 'function') sfx.victory();
      }
      updateHostQuestionDock();
      if (!roomState.suddenDeathActive) {
        roomState.suddenDeathActive = true;
        roomState.suddenDeathLeft = 60;
      }
      broadcastHostState();
      if (roomState.players.length > 0 && roomState.players.every(item => item.finished)) {
        finalizeHostRace();
      }
    }
  }

  function triggerHostStartRace() {
    if (role !== 'host' || roomState.players.length < 1) return;
    roomState.status = 'countdown';
    roomState.countdownValue = 3;
    roomState.raceElapsed = 0;
    roomState.suddenDeathActive = false;
    roomState.suddenDeathLeft = 60;
    roomState.players.forEach(pl => {
      hostSpectatorWorlds[pl.slot] = createSpectatorWorldState(roomState.worldId);
    });

    document.getElementById('raceLobbyModal').classList.add('hidden');
    const titleOverlay = document.getElementById('nintendoTitleOverlay');
    if (titleOverlay) titleOverlay.style.display = 'none';

    openHostArenaScreen();
    showCountdownOverlay(3, roomState.worldId);
    broadcastHostState();

    const stepCountdown = (val) => {
      setTimeout(() => {
        if (role !== 'host' || roomState.status !== 'countdown') return;
        if (val > 1) {
          roomState.countdownValue = val - 1;
          showCountdownOverlay(val - 1, roomState.worldId);
          broadcastHostState();
          stepCountdown(val - 1);
        } else {
          roomState.status = 'racing';
          roomState.countdownValue = 0;
          hideCountdownOverlay();
          broadcastHostState();
        }
      }, 1000);
    };
    stepCountdown(3);
  }

  function openHostArenaScreen() {
    if (typeof currentScreen !== 'undefined') window._savedPreArenaScreen = currentScreen;
    currentScreen = 'host_arena';
    document.getElementById('hostArenaView').classList.remove('hidden');
    document.getElementById('arenaRoomCode').textContent = roomState.roomCode;
    document.getElementById('arenaWorldTitle').textContent = WORLD_NAMES[roomState.worldId] || `World ${roomState.worldId}`;
    document.getElementById('arenaSuddenDeathPill').classList.add('hidden');
    resizeHostArenaCanvas();
  }

  function resizeHostArenaCanvas() {
    const c = document.getElementById('hostArenaCanvas');
    if (!c || !c.parentElement) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    c.width = Math.floor(c.parentElement.clientWidth * dpr);
    c.height = Math.floor(c.parentElement.clientHeight * dpr);
  }

  function finalizeHostRace() {
    if (role !== 'host' || roomState.status === 'ended') return;
    roomState.status = 'ended';
    roomState.players.forEach(pl => { pl.activeQuestion = null; });
    updateHostQuestionDock();
    broadcastHostState();
    renderPodiumModal(true);
  }

  function updateHostQuestionDock() {
    const dock = document.getElementById('hostQuestionDock');
    const cardsEl = document.getElementById('hostQuestionCards');
    const countEl = document.getElementById('hostQuestionActiveCount');
    if (!dock || !cardsEl) return;

    if (role !== 'host' || !airplayQuestionsEnabled || roomState.status !== 'racing') {
      if (!dock.classList.contains('hidden')) {
        dock.classList.add('hidden');
        lastQuestionDockSignature = '';
      }
      return;
    }

    const activePlayers = roomState.players.filter(pl => !pl.finished && pl.activeQuestion && pl.activeQuestion.prompt);
    if (activePlayers.length === 0) {
      if (!dock.classList.contains('hidden')) {
        dock.classList.add('hidden');
        lastQuestionDockSignature = '';
      }
      return;
    }

    // 將目前正在思考同一道題目的學生合併顯示，畫面更簡潔清晰
    const grouped = [];
    const keyMap = new Map();
    for (const pl of activePlayers) {
      const q = pl.activeQuestion;
      const gKey = `${q.badge || ''}||${q.prompt || ''}||${(q.quotes || []).join('|')}`;
      if (keyMap.has(gKey)) {
        keyMap.get(gKey).players.push(pl);
      } else {
        const entry = { gKey, question: q, players: [pl] };
        keyMap.set(gKey, entry);
        grouped.push(entry);
      }
    }

    const visibleGroups = grouped.slice(0, 2);
    const sig = visibleGroups.map(g => `${g.gKey}#${g.players.map(p => p.slot + ':' + p.name).join(',')}`).join(';;') + `|tot:${activePlayers.length}`;
    if (sig === lastQuestionDockSignature && !dock.classList.contains('hidden')) return;
    lastQuestionDockSignature = sig;

    if (countEl) {
      countEl.textContent = `現有 ${activePlayers.length} 位同學思考題目中`;
    }
    cardsEl.className = visibleGroups.length === 1
      ? 'grid grid-cols-1 gap-2.5'
      : 'grid grid-cols-1 md:grid-cols-2 gap-2.5';

    cardsEl.innerHTML = visibleGroups.map(({ question: q, players }) => {
      const whoBadges = players.map(pl => {
        const sc = SLOT_COLORS[pl.slot] || SLOT_COLORS[0];
        return `<span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-900 text-white text-[11px] font-black">${sc.dot} ${escHtml(pl.name)}</span>`;
      }).join(' ');
      const quoteBadges = (q.quotes || []).slice(0, 2).map(qt => (
        `<span class="font-serif-tc text-xs font-black bg-amber-100 text-amber-950 border border-amber-300 px-2.5 py-0.5 rounded-lg">${escHtml(qt)}</span>`
      )).join(' ');
      const opts = Array.isArray(q.options) ? q.options : [];
      const optsHtml = opts.length > 0 ? `
        <div class="flex flex-wrap gap-1.5 pt-0.5">
          ${opts.map((opt, idx) => {
            const label = q.kind === 'slip_puzzle'
              ? `🎋 ${escHtml(opt)}`
              : `${String.fromCharCode(65 + idx)}. ${escHtml(opt)}`;
            return `<span class="px-2.5 py-1 rounded-xl bg-slate-100 border border-slate-300 text-xs font-bold text-slate-800">${label}</span>`;
          }).join('')}
        </div>
      ` : '';
      return `
        <div class="rounded-2xl bg-white/95 border-2 border-amber-300 px-3.5 py-2.5 shadow-md space-y-1.5">
          <div class="flex flex-wrap items-center justify-between gap-1.5">
            <div class="flex flex-wrap items-center gap-1.5">
              ${whoBadges}
              <span class="px-2 py-0.5 rounded-full bg-sky-100 text-sky-900 text-[11px] font-black">${escHtml(q.badge || '思辨試煉')}</span>
            </div>
            <span class="text-[11px] font-bold text-slate-400">🔒 已隱藏學生選擇</span>
          </div>
          ${quoteBadges ? `<div class="flex flex-wrap gap-1.5">${quoteBadges}</div>` : ''}
          <div class="text-sm sm:text-base font-black text-slate-900 leading-snug">${escHtml(q.prompt)}</div>
          ${optsHtml}
        </div>
      `;
    }).join('');

    dock.classList.remove('hidden');
  }

  // =========================================================================
  // 6. 學生端：加入房間、3-2-1 同步倒數、單人模式遊玩＋輕量排名同步
  // =========================================================================
  function joinRoomAsStudent() {
    const code = (document.getElementById('stuRoomInput').value || '').trim();
    const stuName = (document.getElementById('stuNameInput').value || '').trim();
    const errEl = document.getElementById('stuJoinError');
    if (!/^\d{4,6}$/.test(code)) {
      errEl.textContent = '請輸入有效的 4 位數房號！';
      errEl.classList.remove('hidden');
      return;
    }
    if (!stuName) {
      errEl.textContent = '請先輸入你的姓名或學號！';
      errEl.classList.remove('hidden');
      return;
    }
    if (selectedStuTransport === 'supabase') {
      const cfg = getStoredSupabaseConfig();
      if (!cfg.url || !cfg.anonKey) {
        errEl.textContent = '此裝置尚未填入 Supabase 雲端設定，或請老師確認使用模式！';
        errEl.classList.remove('hidden');
        return;
      }
    }
    errEl.classList.add('hidden');

    if (transport) { transport.close(); transport = null; }
    role = 'student';
    roomState.roomCode = code;
    roomState.transportMode = selectedStuTransport;
    roomState.status = 'lobby';

    document.getElementById('studentJoinFormCard').classList.add('hidden');
    document.getElementById('studentWaitingCard').classList.remove('hidden');
    document.getElementById('stuWaitTitle').textContent = `正連線至 ${code} 號房…`;

    transport = createTransport(code, selectedStuTransport, handleStudentIncoming, (st) => {
      if ((st === 'CONNECTED_LOCAL' || st === 'CONNECTED_SUPABASE') && transport) {
        transport.send('player_join', { playerId: myPlayerId, name: stuName });
      }
    });
    // 重送一次 join 以防剛連接瞬間漏包
    setTimeout(() => {
      if (role === 'student' && transport && roomState.status === 'lobby') {
        transport.send('player_join', { playerId: myPlayerId, name: stuName });
      }
    }, 350);
  }

  function handleStudentIncoming(event, payload) {
    if (role !== 'student' || !payload) return;
    if (event === 'room_full' && payload.targetId === myPlayerId) {
      resetMultiplayerSession();
      if (typeof showToast === 'function') showToast('⚠️ 房間已滿員', '請向老師確認房號或等候下一局');
      return;
    }
    if (event === 'host_state') {
      const prevStatus = roomState.status;
      roomState.worldId = payload.worldId;
      roomState.format = payload.format;
      roomState.status = payload.status;
      roomState.countdownValue = payload.countdownValue;
      roomState.raceElapsed = payload.raceElapsed;
      roomState.suddenDeathActive = payload.suddenDeathActive;
      roomState.suddenDeathLeft = payload.suddenDeathLeft;
      roomState.players = payload.players || [];

      const me = roomState.players.find(pl => pl.playerId === myPlayerId);
      if (me) {
        studentLocalSlot = me.slot;
        const sc = SLOT_COLORS[me.slot] || SLOT_COLORS[0];
        document.getElementById('stuWaitSlotBadge').textContent = `${sc.dot} ${sc.name}・已就座`;
        document.getElementById('stuWaitTitle').textContent = `已進入 ${roomState.roomCode} 號房！`;
      }

      if (payload.status === 'countdown') {
        if (prevStatus !== 'countdown') {
          document.getElementById('raceLobbyModal').classList.add('hidden');
          const titleOverlay = document.getElementById('nintendoTitleOverlay');
          if (titleOverlay) titleOverlay.style.display = 'none';
          if (typeof startWorld === 'function') startWorld(payload.worldId);
        }
        showCountdownOverlay(payload.countdownValue, payload.worldId);
      } else if (payload.status === 'racing') {
        if (prevStatus === 'countdown' || prevStatus === 'lobby') {
          document.getElementById('raceLobbyModal').classList.add('hidden');
          const titleOverlay = document.getElementById('nintendoTitleOverlay');
          if (titleOverlay) titleOverlay.style.display = 'none';
          if (prevStatus === 'lobby' && typeof startWorld === 'function') startWorld(payload.worldId);
          hideCountdownOverlay();
          if (game) { game.runElapsed = 0; game.penaltySeconds = 0; game.runFinished = false; }
        }
        updateStudentRaceHud();
      } else if (payload.status === 'ended') {
        hideCountdownOverlay();
        document.getElementById('raceStudentBar').classList.add('hidden');
        if (game) game.runFinished = true;
        ['zoneTrialModal', 'worldClearModal', 'passageModal'].forEach(id => {
          document.getElementById(id)?.classList.add('hidden');
        });
        renderPodiumModal(false);
      }
    }
  }

  function updateStudentRaceHud() {
    const bar = document.getElementById('raceStudentBar');
    if (!bar || role !== 'student' || roomState.status !== 'racing') return;
    bar.classList.remove('hidden');

    const sorted = sortStandings(roomState.players);
    const myRank = Math.max(1, sorted.findIndex(pl => pl.playerId === myPlayerId) + 1);
    const totalP = Math.max(1, sorted.length);
    const sc = SLOT_COLORS[studentLocalSlot] || SLOT_COLORS[0];

    document.getElementById('stuBarRankPill').textContent = `🏁 第 ${myRank} / ${totalP} 名`;
    document.getElementById('stuBarRoomText').textContent = `${roomState.roomCode}房 • ${sc.dot}`;

    const sdPill = document.getElementById('stuBarSuddenDeath');
    if (roomState.suddenDeathActive) {
      sdPill.textContent = `⏳ 最後衝線：${Math.max(0, roomState.suddenDeathLeft)}s`;
      sdPill.classList.remove('hidden');
    } else {
      sdPill.classList.add('hidden');
    }
  }

  function showCountdownOverlay(num, wid) {
    const ov = document.getElementById('raceCountdownOverlay');
    const nEl = document.getElementById('raceCountdownNum');
    const wEl = document.getElementById('raceCountdownWorld');
    if (!ov || !nEl) return;
    nEl.textContent = String(num);
    if (wEl) wEl.textContent = WORLD_NAMES[wid] || `World ${wid}`;
    ov.classList.remove('hidden');
    if (typeof sfx !== 'undefined' && typeof sfx.pickup === 'function') sfx.pickup();
  }

  function hideCountdownOverlay() {
    document.getElementById('raceCountdownOverlay')?.classList.add('hidden');
  }

  function renderPodiumModal(isHostView) {
    const modal = document.getElementById('racePodiumModal');
    const list = document.getElementById('podiumList');
    const againBtn = document.getElementById('btnPodiumPlayAgain');
    if (!modal || !list) return;

    const ranked = sortStandings(roomState.players);
    const rankLabels = ['🥇 第 1 名', '🥈 第 2 名', '🥉 第 3 名', '4️⃣ 第 4 名'];
    const rankThemes = [
      'border-amber-400 bg-gradient-to-r from-amber-50 to-yellow-100',
      'border-slate-300 bg-gradient-to-r from-slate-50 to-sky-50',
      'border-orange-300 bg-gradient-to-r from-orange-50 to-amber-50',
      'border-slate-200 bg-white'
    ];

    list.innerHTML = ranked.map((pl, idx) => {
      const sc = SLOT_COLORS[pl.slot] || SLOT_COLORS[0];
      const timeTxt = pl.finished
        ? (typeof formatSpeedrunTime === 'function' ? formatSpeedrunTime(pl.netTime) : `${pl.netTime}s`)
        : `未衝線（進度 ${pl.progressPct || 0}%）`;
      const isMe = role === 'student' && pl.playerId === myPlayerId;
      return `
        <div class="rounded-2xl border-2 ${rankThemes[idx] || rankThemes[3]} p-3.5 flex flex-wrap items-center justify-between gap-2 shadow-sm">
          <div class="flex items-center gap-3">
            <span class="px-3 py-1 rounded-full bg-white border border-amber-300 font-black text-xs sm:text-sm text-slate-900 shadow-sm">${rankLabels[idx] || `第 ${idx + 1} 名`}</span>
            <div>
              <div class="font-black text-sm sm:text-base text-slate-900">${sc.dot} ${pl.name} ${isMe ? '<span class="text-xs text-rose-600">(你)</span>' : ''}</div>
              <div class="text-[11px] font-bold text-slate-600">🎋 ${pl.slipsGot || 0}/${pl.slipsTotal || 3} • 答錯 ${pl.mistakes || 0} 次（+${pl.penalty || 0}s 罰時）</div>
            </div>
          </div>
          <div class="text-right">
            <div class="font-mono font-black text-sm sm:text-base ${pl.finished ? 'text-emerald-700' : 'text-slate-500'}">${timeTxt}</div>
            <div class="text-[11px] font-bold text-slate-500">${pl.stageDetail || ''}</div>
          </div>
        </div>
      `;
    }).join('');

    if (againBtn) againBtn.classList.toggle('hidden', !isHostView);
    modal.classList.remove('hidden');
  }

  function resetMultiplayerSession() {
    if (transport) { transport.close(); transport = null; }
    role = null;
    currentActiveQuestion = null;
    lastQuestionDockSignature = '';
    roomState.status = 'idle';
    roomState.players = [];
    hostSpectatorWorlds = {};

    document.getElementById('hostArenaView')?.classList.add('hidden');
    document.getElementById('hostQuestionDock')?.classList.add('hidden');
    document.getElementById('raceStudentBar')?.classList.add('hidden');
    document.getElementById('raceCountdownOverlay')?.classList.add('hidden');
    document.getElementById('racePodiumModal')?.classList.add('hidden');
    document.getElementById('hostSetupCard')?.classList.remove('hidden');
    document.getElementById('hostWaitingCard')?.classList.add('hidden');
    document.getElementById('studentJoinFormCard')?.classList.remove('hidden');
    document.getElementById('studentWaitingCard')?.classList.add('hidden');
    document.getElementById('raceLobbyModal')?.classList.add('hidden');

    if (typeof returnToMap === 'function' && currentScreen === 'host_arena') {
      returnToMap();
    }
    const titleOverlay = document.getElementById('nintendoTitleOverlay');
    if (titleOverlay) {
      titleOverlay.style.display = 'flex';
      titleOverlay.style.opacity = '1';
    }
  }

  // =========================================================================
  // 7. 老師端 2 分割 / 2×2 四分割直播牆實時繪圖
  // =========================================================================
  function renderHostArenaFrame(dt) {
    if (role !== 'host') return;
    const arenaCanvas = document.getElementById('hostArenaCanvas');
    if (!arenaCanvas) return;
    const hCtx = arenaCanvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const parent = arenaCanvas.parentElement;
    if (parent && parent.clientWidth > 0 && parent.clientHeight > 0) {
      const targetW = Math.floor(parent.clientWidth * dpr);
      const targetH = Math.floor(parent.clientHeight * dpr);
      if (Math.abs(targetW - arenaCanvas.width) > 2 || Math.abs(targetH - arenaCanvas.height) > 2) {
        arenaCanvas.width = targetW;
        arenaCanvas.height = targetH;
      }
    }
    const totalW = arenaCanvas.width / dpr;
    const totalH = arenaCanvas.height / dpr;

    if (roomState.status === 'racing') {
      roomState.raceElapsed += dt;
      if (roomState.suddenDeathActive) {
        roomState.suddenDeathLeft = Math.max(0, roomState.suddenDeathLeft - dt);
        const sdPill = document.getElementById('arenaSuddenDeathPill');
        if (sdPill) {
          sdPill.textContent = `🚨 首名已衝線！最後倒數 ${Math.ceil(roomState.suddenDeathLeft)}s`;
          sdPill.classList.remove('hidden');
        }
        if (roomState.suddenDeathLeft <= 0) {
          finalizeHostRace();
          return;
        }
      }
      const clockPill = document.getElementById('arenaClockPill');
      if (clockPill && typeof formatSpeedrunTime === 'function') {
        clockPill.textContent = `⏱️ ${formatSpeedrunTime(roomState.raceElapsed)}`;
      }
      // 每 1 秒廣播最新倒數／名次狀態俾學生機
      roomState._hostSyncAcc = (roomState._hostSyncAcc || 0) + dt;
      if (roomState._hostSyncAcc >= 0.9) {
        roomState._hostSyncAcc = 0;
        broadcastHostState();
      }
    }

    hCtx.save();
    hCtx.scale(dpr, dpr);
    hCtx.fillStyle = '#0F172A';
    hCtx.fillRect(0, 0, totalW, totalH);

    const is2P = roomState.format === '2p';
    const slotsCount = is2P ? 2 : 4;
    const rankings = sortStandings(roomState.players);

    // 暫存全域渲染器狀態
    const savedGame = typeof game !== 'undefined' ? game : null;
    const savedCtx = ctx;
    const savedVW = viewWidth;
    const savedVH = viewHeight;

    try {
      for (let slotIdx = 0; slotIdx < slotsCount; slotIdx++) {
        const qx = is2P ? (slotIdx * totalW / 2) : ((slotIdx % 2) * totalW / 2);
        const qy = is2P ? 0 : (Math.floor(slotIdx / 2) * totalH / 2);
        const qw = totalW / 2;
        const qh = is2P ? totalH : (totalH / 2);

        const pl = roomState.players.find(item => item.slot === slotIdx);
        const sc = SLOT_COLORS[slotIdx];

        // 3 人於 4 人房時，第 4 格自動變成即時榜單戰況格
        if (!pl && !is2P && slotIdx === 3 && roomState.players.length > 0 && roomState.players.length <= 3) {
          drawHostLeaderboardQuadrant(hCtx, qx, qy, qw, qh, rankings);
          continue;
        }

        hCtx.save();
        hCtx.beginPath();
        hCtx.rect(qx, qy, qw, qh);
        hCtx.clip();

        if (!pl || !hostSpectatorWorlds[slotIdx]) {
          hCtx.fillStyle = '#1E293B';
          hCtx.fillRect(qx, qy, qw, qh);
          hCtx.fillStyle = '#94A3B8';
          hCtx.font = '900 18px "Noto Sans TC", sans-serif';
          hCtx.textAlign = 'center';
          hCtx.fillText(`${sc.dot} ${sc.name}・空席`, qx + qw / 2, qy + qh / 2);
          hCtx.restore();
          continue;
        }

        if (pl.penaltyAlertTimer > 0) pl.penaltyAlertTimer = Math.max(0, pl.penaltyAlertTimer - dt);

        const specWorld = hostSpectatorWorlds[slotIdx];
        specWorld.time += dt;
        const qScale = Math.max(0.45, Math.min(qh / 500, qw / 520));
        const lVW = qw / qScale;
        const lVH = qh / qScale;

        const targetCamX = specWorld.player.x + specWorld.player.facing * 45 - lVW * 0.43;
        const maxCamX = Math.max(0, (specWorld.mapCols || 156) * TILE - lVW);
        specWorld.cameraX += (Math.max(0, Math.min(maxCamX, targetCamX)) - specWorld.cameraX) * Math.min(1, dt * 12);
        const idealRestY = Math.max(0, GROUND_Y + 62 - lVH);
        const focusY = specWorld.player.y - lVH * 0.56;
        specWorld.cameraY += (Math.min(idealRestY, Math.max(0, focusY)) - specWorld.cameraY) * Math.min(1, dt * 10);

        // 注入此分鏡視口的全域變數並繪出真實關卡畫面
        game = specWorld;
        ctx = hCtx;
        viewWidth = lVW;
        viewHeight = lVH;

        hCtx.translate(qx, qy);
        hCtx.scale(qScale, qScale);

        drawNintendoWorldBackdrop(specWorld.cameraX, specWorld.cameraY, lVW, lVH);
        hCtx.save();
        hCtx.translate(-Math.floor(specWorld.cameraX), -Math.floor(specWorld.cameraY));
        if (typeof specWorld.renderLevelBackdrop === 'function') specWorld.renderLevelBackdrop(hCtx);
        drawDeluxeTilemap(specWorld.cameraX, lVW);
        if (typeof specWorld.renderLevelProps === 'function') specWorld.renderLevelProps(hCtx);
        drawDeluxeScholar(specWorld.player);
        hCtx.restore();
        hCtx.restore(); // 結束此象限 clip / scale

        // 繪製分鏡上層賽況 HUD 標籤
        const rankNum = Math.max(1, rankings.findIndex(r => r.playerId === pl.playerId) + 1);
        const rankStr = ['🥇 1ST', '🥈 2ND', '🥉 3RD', '4TH'][rankNum - 1] || `${rankNum}TH`;
        const tDisp = typeof formatSpeedrunTime === 'function' ? formatSpeedrunTime(pl.finished ? pl.netTime : (pl.elapsed + (pl.penalty || 0))) : '00:00';

        // 左上角名字與名次
        hCtx.fillStyle = 'rgba(15, 23, 42, 0.85)';
        hCtx.strokeStyle = sc.hex;
        hCtx.lineWidth = 2.5;
        roundRect(hCtx, qx + 10, qy + 10, Math.min(qw - 20, 260), 34, 17);
        hCtx.fill(); hCtx.stroke();
        hCtx.fillStyle = '#FFFFFF';
        hCtx.font = '900 13px "Noto Sans TC", sans-serif';
        hCtx.textAlign = 'left';
        hCtx.fillText(`${sc.dot} ${pl.name}  •  ${rankStr}  •  🎋 ${pl.slipsGot || 0}/${pl.slipsTotal || 3}`, qx + 22, qy + 32);

        // 右上角個人計時
        hCtx.fillStyle = pl.penaltyAlertTimer > 0 ? '#DC2626' : (pl.finished ? '#059669' : 'rgba(255,255,255,0.92)');
        roundRect(hCtx, qx + qw - 118, qy + 10, 108, 28, 14);
        hCtx.fill();
        hCtx.fillStyle = (pl.penaltyAlertTimer > 0 || pl.finished) ? '#FFFFFF' : '#0F172A';
        hCtx.font = '900 12.5px monospace';
        hCtx.textAlign = 'center';
        hCtx.fillText(pl.penaltyAlertTimer > 0 ? pl.lastPenaltyText : `⏱ ${tDisp}`, qx + qw - 64, qy + 29);

        // 答題／完賽狀態橫幅
        if (pl.finished || (pl.stage && pl.stage !== 'running')) {
          const bannerTxt = pl.finished ? `🏆 已衝線破陣！總成績 ${tDisp}` : `⚔️ ${pl.stageDetail}`;
          hCtx.fillStyle = pl.finished ? 'rgba(5, 150, 105, 0.92)' : 'rgba(30, 41, 59, 0.85)';
          hCtx.strokeStyle = '#FACC15';
          hCtx.lineWidth = 2;
          roundRect(hCtx, qx + qw / 2 - 125, qy + qh - 46, 250, 32, 16);
          hCtx.fill(); hCtx.stroke();
          hCtx.fillStyle = '#FFFFFF';
          hCtx.font = '900 12.5px "Noto Sans TC", sans-serif';
          hCtx.textAlign = 'center';
          hCtx.fillText(bannerTxt, qx + qw / 2, qy + qh - 25);
        }
      }
    } finally {
      game = savedGame;
      ctx = savedCtx;
      viewWidth = savedVW;
      viewHeight = savedVH;
    }

    // 繪製 Nintendo 白色分鏡格線
    hCtx.strokeStyle = '#FFFFFF';
    hCtx.lineWidth = 4;
    hCtx.beginPath();
    hCtx.moveTo(totalW / 2, 0);
    hCtx.lineTo(totalW / 2, totalH);
    if (!is2P) {
      hCtx.moveTo(0, totalH / 2);
      hCtx.lineTo(totalW, totalH / 2);
    }
    hCtx.stroke();
    hCtx.restore();
  }

  function drawHostLeaderboardQuadrant(hCtx, qx, qy, qw, qh, rankings) {
    hCtx.fillStyle = '#0F172A';
    hCtx.fillRect(qx, qy, qw, qh);
    hCtx.fillStyle = '#FACC15';
    hCtx.font = '900 16px "Noto Sans TC", sans-serif';
    hCtx.textAlign = 'center';
    hCtx.fillText('📊 即時戰況排行榜', qx + qw / 2, qy + 34);

    rankings.forEach((pl, idx) => {
      const sc = SLOT_COLORS[pl.slot] || SLOT_COLORS[0];
      const ry = qy + 56 + idx * 54;
      if (ry + 44 > qy + qh) return;
      hCtx.fillStyle = 'rgba(255,255,255,0.95)';
      roundRect(hCtx, qx + 20, ry, qw - 40, 44, 12);
      hCtx.fill();
      hCtx.fillStyle = '#0F172A';
      hCtx.font = '900 13px "Noto Sans TC", sans-serif';
      hCtx.textAlign = 'left';
      hCtx.fillText(`第${idx + 1}名 ${sc.dot} ${pl.name}`, qx + 32, ry + 20);
      hCtx.fillStyle = '#475569';
      hCtx.font = 'bold 11px "Noto Sans TC", sans-serif';
      hCtx.fillText(`進度 ${pl.progressPct || 0}% • 🎋${pl.slipsGot || 0}/${pl.slipsTotal || 3} • 錯${pl.mistakes || 0}題(+${pl.penalty || 0}s)`, qx + 32, ry + 36);
    });
  }

  // =========================================================================
  // 8. 公開介面與自動偵測 QR Code URL 参数
  // =========================================================================
  window.openMultiplayerLobby = function (initialTab = 'host') {
    ensureMultiplayerDom();
    document.getElementById('raceLobbyModal').classList.remove('hidden');
    if (window._switchRaceLobbyTab) window._switchRaceLobbyTab(initialTab);
  };

  window.HostArena = {
    isActive: () => role === 'host' && (roomState.status === 'countdown' || roomState.status === 'racing'),
    renderFrame: renderHostArenaFrame,
    resize: resizeHostArenaCanvas
  };

  window.RaceClient = {
    isStudentRacing: () => role === 'student' && roomState.status === 'racing',
    isCountdownLocked: () => role === 'student' && roomState.status === 'countdown',
    setActiveQuestion(qPayload) {
      if (!qPayload || !qPayload.prompt) {
        currentActiveQuestion = null;
      } else {
        currentActiveQuestion = {
          kind: String(qPayload.kind || 'trial'),
          badge: String(qPayload.badge || '思辨試煉'),
          quotes: Array.isArray(qPayload.quotes) ? qPayload.quotes.slice(0, 3).map(String) : [],
          prompt: String(qPayload.prompt),
          options: Array.isArray(qPayload.options) ? qPayload.options.slice(0, 8).map(String) : []
        };
      }
      if (role === 'student' && roomState.status === 'racing' && transport) {
        studentSyncTimer = 0;
        const snap = extractRaceSnapshot();
        if (snap) {
          snap.playerId = myPlayerId;
          transport.send('player_sync', snap);
        }
      }
    },
    clearActiveQuestion() {
      currentActiveQuestion = null;
      if (role === 'student' && roomState.status === 'racing' && transport) {
        studentSyncTimer = 0;
        const snap = extractRaceSnapshot();
        if (snap) {
          snap.playerId = myPlayerId;
          transport.send('player_sync', snap);
        }
      }
    },
    tickSync(dt) {
      if (role !== 'student' || roomState.status !== 'racing' || !transport) return;
      studentSyncTimer += dt;
      if (studentSyncTimer >= 0.1) {
        studentSyncTimer = 0;
        const snap = extractRaceSnapshot();
        if (snap) {
          snap.playerId = myPlayerId;
          transport.send('player_sync', snap);
        }
      }
    },
    reportPenalty(seconds) {
      if (role !== 'student' || roomState.status !== 'racing' || !transport) return;
      transport.send('player_penalty', { playerId: myPlayerId, seconds });
    },
    reportFinish(telemetry) {
      if (role !== 'student' || roomState.status !== 'racing' || !transport || !telemetry) return;
      transport.send('player_finish', {
        playerId: myPlayerId,
        netTime: telemetry.netTimeSec,
        penaltySeconds: telemetry.penaltySeconds,
        mistakes: telemetry.mistakes,
        medalTier: telemetry.medalTier,
        slipsGot: telemetry.slipsCollected,
        slipsTotal: telemetry.slipsTotal
      });
    }
  };

  function bootMultiplayer() {
    ensureMultiplayerDom();
    window.addEventListener('resize', () => {
      if (role === 'host' && currentScreen === 'host_arena') resizeHostArenaCanvas();
    });
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    const trParam = params.get('transport');
    if (roomParam) {
      window.openMultiplayerLobby('student');
      document.getElementById('stuRoomInput').value = roomParam;
      if (trParam === 'local' && window._setStuTransportUI) window._setStuTransportUI('local');
      else if (trParam === 'supabase' && window._setStuTransportUI) window._setStuTransportUI('supabase');
      else if (window._setStuTransportUI) {
        const cfg = getStoredSupabaseConfig();
        window._setStuTransportUI((cfg.url && cfg.anonKey) ? 'supabase' : 'local');
      }
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bootMultiplayer);
  else bootMultiplayer();
})();

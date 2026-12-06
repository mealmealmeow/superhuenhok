/**
 * =========================================================================
 * 《超級勸學》任天堂《星之卡比 × Super Mario》全螢幕奇幻標題畫面 ＋ 互動五島大地圖
 * 完美保留你鍾意嘅全屏彩虹浮空島標題畫面，並精準對接 startWorld(id) 直接入關！
 * =========================================================================
 */
(function initNintendoFullExperience() {
  if (typeof document === 'undefined') return;

  // 1. 注入任天堂級動畫、明亮遊戲外框與無邊框立體按鈕樣式
  const style = document.createElement('style');
  style.id = 'nintendo-master-style';
  style.textContent = `
    body {
      background: linear-gradient(180deg, #E0F2FE 0%, #BAE6FD 55%, #DCFCE7 100%) !important;
      font-family: "Noto Sans TC", sans-serif !important;
    }
    @keyframes logoFloat {
      0%, 100% { transform: translateY(0px) scale(1); }
      50%      { transform: translateY(-10px) scale(1.02); }
    }
    @keyframes shineGlide {
      0%   { left: -60%; }
      45%  { left: 130%; }
      100% { left: 130%; }
    }
    .pk-title-logo {
      font-family: "Noto Serif TC", "Noto Sans TC", serif;
      font-weight: 900;
      background: linear-gradient(180deg, #FFFFFF 0%, #FEF08A 48%, #F59E0B 82%, #EA580C 100%);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      filter:
        drop-shadow(0 4px 0 #7C2D12)
        drop-shadow(0 8px 0 #1E1B4B)
        drop-shadow(0 16px 28px rgba(0, 0, 0, 0.55));
      animation: logoFloat 3.6s ease-in-out infinite;
    }
    .nintendo-pill-btn {
      position: relative;
      overflow: hidden;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 10px;
      border-radius: 9999px;
      font-weight: 900;
      border: 4px solid #FFFFFF;
      transition: transform 0.14s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.14s;
      cursor: pointer;
    }
    .nintendo-pill-btn.hidden {
      display: none !important;
    }
    .nintendo-pill-btn::after {
      content: '';
      position: absolute;
      top: -20%;
      left: -60%;
      width: 35%;
      height: 140%;
      background: linear-gradient(90deg, transparent, rgba(255,255,255,0.75), transparent);
      transform: skewX(-22deg);
      animation: shineGlide 3.4s infinite ease-in-out;
    }
    .nintendo-pill-btn:hover {
      transform: translateY(-4px) scale(1.05);
    }
    .nintendo-pill-btn:active {
      transform: translateY(3px) scale(0.97);
    }
    .btn-gold {
      background: linear-gradient(180deg, #FDE047 0%, #F59E0B 100%);
      color: #451A03;
      box-shadow: 0 7px 0 #B45309, 0 16px 32px rgba(0, 0, 0, 0.35);
    }
    .btn-sky {
      background: linear-gradient(180deg, #38BDF8 0%, #0284C7 100%);
      color: #FFFFFF;
      text-shadow: 0 2px 0 #0C4A6E;
      box-shadow: 0 7px 0 #075985, 0 16px 32px rgba(0, 0, 0, 0.35);
    }
  `;
  document.head.appendChild(style);

  const OVERWORLD_NODES = [
    { id: 1, name: 'W1 靛藍染布島', tag: '質變工坊', x: 140, y: 355, color: '#2563EB', icon: '🎨', desc: '跳上雲朵染缸、溜過寒冰滑梯、駕馭火焰金輪衝刺！' },
    { id: 2, name: 'W2 順風浮空島', tag: '借物奇境', x: 325, y: 205, color: '#0D9488', icon: '⛵', desc: '乘順風飛上雲端、駕千里駿馬與輕舟橫渡大江！' },
    { id: 3, name: 'W3 青龍山海島', tag: '積累山海', x: 525, y: 345, color: '#D97706', icon: '🐉', desc: '收集蹞步星石堆成高山，喚醒深淵神龍飛天！' },
    { id: 4, name: 'W4 雷電試煉塔', tag: '恆心試煉', x: 715, y: 195, color: '#E11D48', icon: '⚡', desc: '超越半途瞓覺嘅閃電駿馬，雕刻金石大門！' },
    { id: 5, name: 'W5 黃泉聖泉城', tag: '專一迷宮', x: 880, y: 330, color: '#7C3AED', icon: '👑', desc: '避開誘惑變蟹陷阱，華麗變身成德君子大結局！' }
  ];

  function isWorldUnlocked(worldId) {
    if (worldId <= 1) return true;
    if (typeof teacherUnlocked !== 'undefined' && teacherUnlocked) return true;
    if (typeof progress !== 'undefined' && progress) {
      return !!progress[`world${worldId - 1}Cleared`];
    }
    return false;
  }

  // 精準呼叫你 index.html 真正入關嘅函數 startWorld(id)！
  function launchRealGameWorld(worldId) {
    if (typeof startWorld === 'function') {
      startWorld(worldId);
    } else {
      // 後備：自動搵頁面上對應「進入關卡」或 W1~W5 嘅按鈕觸發
      const btns = Array.from(document.querySelectorAll('button'));
      const targetBtn = btns.find(b => b.getAttribute('onclick') && b.getAttribute('onclick').includes(`startWorld(${worldId})`));
      if (targetBtn) targetBtn.click();
    }
  }

  // =========================================================================
  // A. 你最鍾意嘅全螢幕《星之卡比 × Super Mario》奇幻動態標題畫面
  // =========================================================================
  function createFullTitleScreen() {
    if (document.getElementById('nintendoTitleOverlay')) return;

    const overlay = document.createElement('div');
    overlay.id = 'nintendoTitleOverlay';
    overlay.className = 'fixed inset-0 z-40 flex flex-col justify-between overflow-hidden select-none transition-opacity duration-500';
    overlay.innerHTML = `
      <canvas id="titleWorldCanvas" class="absolute inset-0 w-full h-full block"></canvas>

      <!-- 頂部極簡懸浮水晶導覽 -->
      <div class="relative z-10 flex items-center justify-between px-5 sm:px-8 pt-5">
        <div class="flex items-center gap-2.5 px-4 py-2 rounded-full bg-white/90 backdrop-blur-md border-2 border-white shadow-lg">
          <button id="titleSecretSeal" type="button" class="w-7 h-7 rounded-full bg-amber-500 text-white font-black text-sm flex items-center justify-center shadow cursor-pointer active:scale-95 transition">勸</button>
          <span class="font-black text-slate-900 text-sm sm:text-base tracking-wide">SUPER 勸學 • DSE 奇幻版</span>
        </div>

        <div class="flex items-center gap-2.5">
          <button onclick="openNintendoOverworldMap()"
            class="px-4 py-2 rounded-full bg-white/95 hover:bg-white text-sky-900 font-black text-xs sm:text-sm border-2 border-white shadow-lg transition hover:scale-105 cursor-pointer">
            🗺️ 奇幻大地圖
          </button>
          <button onclick="if(typeof openDex==='function'){openDex();}"
            class="px-4 py-2 rounded-full bg-gradient-to-r from-amber-400 to-yellow-300 text-amber-950 font-black text-xs sm:text-sm border-2 border-white shadow-lg transition hover:scale-105 cursor-pointer">
            ✨ 靈物閃咭圖鑑
          </button>
        </div>
      </div>

      <!-- 中央無邊框懸浮 3D 遊戲大 LOGO ＋ 雙核心模式選擇區 -->
      <div class="relative z-10 flex-1 overflow-y-auto custom-scroll flex flex-col items-center justify-center text-center px-4 py-2">
        <div class="inline-flex items-center gap-2 px-4 py-1 rounded-full bg-indigo-950/65 backdrop-blur-md text-amber-300 text-xs sm:text-sm font-black border border-amber-300/50 shadow-lg mb-2">
          <span>★</span>
          <span>荀子《勸學》五大浮空秘境 × 二十全息閃咭大冒險</span>
          <span>★</span>
        </div>

        <h1 class="pk-title-logo text-5xl sm:text-7xl tracking-wider leading-none mb-2">
          超級勸學
        </h1>

        <p class="text-white font-black text-xs sm:text-base drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)] max-w-2xl mb-5">
          一人一機收集金竹簡闖關、突破「微試煉」與三重古籍破陣；下一階段更將全面開放 QR Code 四人 2×2 競速對決！
        </p>

        <!-- 雙核心模式卡片：1.個人通關（開放中） 2.四人競賽（下一階段開發） -->
        <div class="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 text-left">
          <!-- 模式一：個人通關 -->
          <div class="rounded-3xl bg-white/95 backdrop-blur-md border-4 border-amber-300 shadow-2xl p-5 flex flex-col justify-between gap-4">
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[11px] font-black shadow-sm">✅ 即時開放遊玩</span>
                <span class="text-xs font-black text-amber-700">1 人 1 機・速通計時</span>
              </div>
              <h2 class="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                <span class="text-2xl">🧘</span><span>模式一：個人通關</span>
              </h2>
              <p class="text-xs sm:text-sm font-bold text-slate-600 leading-relaxed">
                單人挑戰《勸學》五大秘境，須集齊全關金竹簡方能衝線，並以連擊破印、論證拆招及拼句解密衝刺 GTA 金牌紀錄！
              </p>
            </div>
            <div class="flex flex-wrap gap-2.5 pt-1">
              <button onclick="enterGameFromTitle(1)" class="nintendo-pill-btn btn-gold flex-1 px-5 py-3 text-sm sm:text-base">
                <span>▶</span><span>開始冒險！</span>
              </button>
              <button onclick="openNintendoOverworldMap()" class="nintendo-pill-btn btn-sky px-4 py-3 text-xs sm:text-sm">
                <span>🗺️</span><span>選關地圖</span>
              </button>
            </div>
          </div>

          <!-- 模式二：多人競賽模式 -->
          <div class="rounded-3xl bg-white/92 backdrop-blur-md border-4 border-rose-200 shadow-2xl p-5 flex flex-col justify-between gap-4">
            <div class="space-y-2">
              <div class="flex items-center justify-between gap-2">
                <span class="px-2.5 py-0.5 rounded-full bg-rose-500 text-white text-[11px] font-black shadow-sm">✅ 即時開戰（2 / 4 人）</span>
                <span class="text-xs font-black text-rose-700">QR Code • 投影機直播</span>
              </div>
              <h2 class="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
                <span class="text-2xl">🏎️</span><span>模式二：多人競賽</span>
              </h2>
              <p class="text-xs sm:text-sm font-bold text-slate-600 leading-relaxed">
                支援「2 人左右分割」或「3–4 人 2×2 四分割」課室投影機直播！同學用 iPad 掃碼即入單人全螢幕畫面，集齊竹簡破關鬥快衝線！
              </p>
            </div>
            <div class="flex flex-wrap gap-2">
              <button onclick="if(typeof openMultiplayerLobby==='function'){openMultiplayerLobby('host');}" class="nintendo-pill-btn btn-gold flex-1 px-4 py-3 text-xs sm:text-sm">
                <span>🏁</span><span>老師開房直播</span>
              </button>
              <button onclick="if(typeof openMultiplayerLobby==='function'){openMultiplayerLobby('student');}" class="nintendo-pill-btn btn-sky px-4 py-3 text-xs sm:text-sm">
                <span>📱</span><span>學生入房</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <!-- 底部五座島嶼快速傳送星徽列 -->
      <div class="relative z-10 pb-6 px-4 flex flex-col items-center gap-2">
        <div id="titleWorldPills" class="flex flex-wrap items-center justify-center gap-2.5"></div>
        <span class="text-white/95 text-xs font-bold drop-shadow">按「開始冒險」由第一關出發，逐關擊破原文解鎖新島嶼！</span>
      </div>
    `;
    document.body.appendChild(overlay);

    function renderTitleWorldPills() {
      const wrap = document.getElementById('titleWorldPills');
      if (!wrap) return;
      wrap.innerHTML = OVERWORLD_NODES.map(n => {
        const unlocked = isWorldUnlocked(n.id);
        return `
          <button onclick="enterGameFromTitle(${n.id})"
            class="px-4 py-2 rounded-full ${unlocked ? 'bg-white/90 hover:bg-yellow-200 text-slate-900 cursor-pointer hover:-translate-y-1' : 'bg-slate-200/80 text-slate-500 cursor-not-allowed'} backdrop-blur-md border-2 border-white shadow-lg flex items-center gap-2 text-xs sm:text-sm font-black transition">
            <span class="text-base">${unlocked ? n.icon : '🔒'}</span>
            <span>W${n.id} ${n.tag}</span>
          </button>`;
      }).join('');
    }
    window.refreshTitleWorldPills = renderTitleWorldPills;
    setTimeout(renderTitleWorldPills, 0);

    let titleSealCount = 0, titleSealTimer = null;
    const titleSealBtn = document.getElementById('titleSecretSeal');
    if (titleSealBtn) {
      titleSealBtn.addEventListener('click', () => {
        titleSealCount++;
        if (titleSealTimer) clearTimeout(titleSealTimer);
        titleSealTimer = setTimeout(() => { titleSealCount = 0; }, 2200);
        if (titleSealCount >= 5) {
          titleSealCount = 0;
          if (typeof window.unlockTeacherDemoMode === 'function') window.unlockTeacherDemoMode();
          renderTitleWorldPills();
        }
      });
    }

    const canvas = document.getElementById('titleWorldCanvas');
    let t = 0;
    let titleAnimId = null;

    function drawTitleWorld() {
      if (!document.getElementById('nintendoTitleOverlay') || overlay.style.display === 'none') return;
      t += 0.016;
      const w = canvas.width = window.innerWidth;
      const h = canvas.height = window.innerHeight;
      const ctx = canvas.getContext('2d');

      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#0284C7');
      sky.addColorStop(0.45, '#38BDF8');
      sky.addColorStop(0.82, '#BAE6FD');
      sky.addColorStop(1, '#FEF3C7');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      const rainbowColors = ['rgba(244,63,94,0.22)', 'rgba(251,146,60,0.22)', 'rgba(250,204,21,0.24)', 'rgba(74,222,128,0.22)', 'rgba(56,189,248,0.22)'];
      rainbowColors.forEach((col, idx) => {
        ctx.strokeStyle = col;
        ctx.lineWidth = 18;
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.88, Math.min(w, h) * (0.68 - idx * 0.025), Math.PI, 0);
        ctx.stroke();
      });
      ctx.restore();

      function drawCloud(cx, cy, scale) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(scale, scale);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.beginPath();
        ctx.arc(0, 0, 34, 0, Math.PI * 2);
        ctx.arc(32, -8, 42, 0, Math.PI * 2);
        ctx.arc(72, 0, 34, 0, Math.PI * 2);
        ctx.arc(36, 14, 32, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      drawCloud(((w * 0.15 + t * 18) % (w + 200)) - 100, h * 0.18, 1.1);
      drawCloud(((w * 0.72 + t * 12) % (w + 200)) - 100, h * 0.24, 0.9);
      drawCloud(((w * 0.45 + t * 15) % (w + 200)) - 100, h * 0.13, 0.75);

      function drawFloatingIsland(ix, iy, rx, ry, hasWaterfall) {
        const bob = Math.sin(t * 1.8 + ix) * 8;
        ctx.save();
        ctx.translate(ix, iy + bob);
        ctx.fillStyle = '#B45309';
        ctx.beginPath();
        ctx.moveTo(-rx * 0.85, 0);
        ctx.lineTo(rx * 0.85, 0);
        ctx.lineTo(0, ry * 2.3);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#22C55E';
        ctx.beginPath();
        ctx.ellipse(0, 0, rx, ry * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#86EFAC';
        ctx.beginPath();
        ctx.ellipse(0, -3, rx * 0.85, ry * 0.3, 0, 0, Math.PI * 2);
        ctx.fill();
        if (hasWaterfall) {
          ctx.fillStyle = 'rgba(186, 230, 253, 0.82)';
          ctx.fillRect(-12, 4, 24, ry * 3.5);
        }
        ctx.restore();
      }
      drawFloatingIsland(w * 0.16, h * 0.46, 85, 42, true);
      drawFloatingIsland(w * 0.84, h * 0.42, 95, 46, true);

      ctx.fillStyle = '#16A34A';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.78);
      ctx.quadraticCurveTo(w * 0.25, h * 0.65, w * 0.52, h * 0.80);
      ctx.quadraticCurveTo(w * 0.78, h * 0.92, w, h * 0.74);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = '#4ADE80';
      ctx.beginPath();
      ctx.moveTo(0, h);
      ctx.lineTo(0, h * 0.86);
      ctx.quadraticCurveTo(w * 0.35, h * 0.76, w * 0.68, h * 0.88);
      ctx.quadraticCurveTo(w * 0.86, h * 0.94, w, h * 0.83);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      const runnerX = ((t * 110) % (w + 120)) - 60;
      const runnerY = h * 0.81 - Math.abs(Math.sin(t * 7)) * 22;
      ctx.save();
      ctx.translate(runnerX, runnerY);
      ctx.fillStyle = '#2563EB';
      ctx.beginPath();
      ctx.moveTo(-6, 4);
      ctx.lineTo(-34, -4 + Math.sin(t * 14) * 6);
      ctx.lineTo(-28, 18);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#FDE68A';
      ctx.strokeStyle = '#1E3A8A';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#1E3A8A';
      ctx.fillRect(-10, -24, 20, 9);
      ctx.fillStyle = '#FACC15';
      ctx.fillRect(-15, -17, 30, 3.5);
      ctx.fillStyle = '#111827';
      ctx.beginPath();
      ctx.arc(7, -2, 2.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      for (let i = 0; i < 14; i++) {
        const sx = ((i * 197 + t * 25) % w);
        const sy = ((i * 113 + Math.sin(t * 2 + i) * 30) % (h * 0.75));
        const alpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 3 + i));
        ctx.fillStyle = `rgba(254, 240, 138, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      titleAnimId = requestAnimationFrame(drawTitleWorld);
    }

    drawTitleWorld();

    window.enterGameFromTitle = function (worldId = 1) {
      if (!isWorldUnlocked(worldId)) {
        if (typeof sfx !== 'undefined') sfx.bump();
        if (typeof showToast === 'function') {
          showToast(`🔒 World ${worldId} 尚未解鎖`, `請先通關 World ${worldId - 1} 並完成原文雙重擊破試煉！`);
        }
        return;
      }
      // 先立即啟動關卡遊戲畫面，再平滑淡出標題遮罩，絕對唔會見到舊版選關頁面！
      launchRealGameWorld(worldId);
      overlay.style.opacity = '0';
      setTimeout(() => {
        overlay.style.display = 'none';
        if (titleAnimId) cancelAnimationFrame(titleAnimId);
      }, 380);
    };
  }

  // =========================================================================
  // B. 真正《Super Mario World》可移動小書生五島互動大地圖
  // =========================================================================
  function createOverworldModal() {
    if (document.getElementById('nintendoOverworldModal')) return;
    const modal = document.createElement('div');
    modal.id = 'nintendoOverworldModal';
    modal.className = 'fixed inset-0 z-50 hidden items-center justify-center bg-sky-950/80 backdrop-blur-md p-3 sm:p-5';
    modal.innerHTML = `
      <div class="relative w-full max-w-5xl rounded-3xl bg-gradient-to-b from-sky-400 to-sky-200 border-4 border-white shadow-2xl overflow-hidden flex flex-col">
        <div class="flex items-center justify-between px-5 py-3 bg-gradient-to-r from-indigo-600 via-sky-500 to-teal-500 text-white border-b-4 border-white">
          <div class="flex items-center gap-2.5">
            <span class="text-2xl">🗺️</span>
            <div>
              <h3 class="font-black text-lg sm:text-xl tracking-wide drop-shadow">《勸學》奇幻群島大地圖 • WORLD MAP</h3>
              <p class="text-[11px] font-bold text-sky-100">按 ← → 方向鍵移動小書生，或直接點擊島嶼飛過去！</p>
            </div>
          </div>
          <button onclick="closeNintendoOverworldMap()" class="w-10 h-10 rounded-full bg-rose-500 hover:bg-rose-400 text-white font-black text-lg border-2 border-white shadow-md cursor-pointer">✕</button>
        </div>

        <div class="relative w-full aspect-[16/9] max-h-[54vh] bg-sky-300 select-none">
          <canvas id="overworldCanvas" class="w-full h-full block cursor-pointer"></canvas>
        </div>

        <div class="shrink-0 bg-white/95 border-t-4 border-amber-400 p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div class="flex items-center gap-3 text-center sm:text-left">
            <div id="owNodeIcon" class="w-12 h-12 rounded-2xl bg-amber-100 border-2 border-amber-400 flex items-center justify-center text-2xl shrink-0">🎨</div>
            <div>
              <div class="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <span id="owNodeTitle" class="font-black text-base sm:text-lg text-slate-900">W1 靛藍染布島</span>
                <span id="owNodeTag" class="px-2 py-0.5 rounded-full bg-sky-100 text-sky-800 text-xs font-black">質變工坊</span>
                <span id="owNodeProgress" class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-black">未通關 • 🎋 0/3</span>
              </div>
              <p id="owNodeDesc" class="text-xs sm:text-sm font-bold text-slate-600 mt-0.5">跳上雲朵染缸、溜過寒冰滑梯、駕馭火焰金輪衝刺！</p>
            </div>
          </div>
          <button id="owEnterBtn" class="nintendo-pill-btn btn-gold px-6 py-2.5 text-sm sm:text-base shrink-0">
            <span>🚀 進入此關卡！</span>
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(modal);

    let selectedIdx = 0, walkerX = OVERWORLD_NODES[0].x, walkerY = OVERWORLD_NODES[0].y, animId = null, mapTime = 0;

    function getWorldProgress(worldId) {
      const p = (typeof progress !== 'undefined' && progress) ? progress : null;
      return {
        cleared: !!(p && p[`world${worldId}Cleared`]),
        flawless: !!(p && p.flawlessWorlds && p.flawlessWorlds[worldId]),
        slips: p && p.bestSlipsByWorld ? (Number(p.bestSlipsByWorld[worldId]) || 0) : 0,
        bestTime: p && p.bestTimesByWorld ? p.bestTimesByWorld[worldId] : null,
        medal: p && p.medalsByWorld ? p.medalsByWorld[worldId] : null
      };
    }

    function launchSelectedWorld(worldId) {
      if (!isWorldUnlocked(worldId)) {
        if (typeof sfx !== 'undefined') sfx.bump();
        if (typeof showToast === 'function') {
          showToast(`🔒 World ${worldId} 尚未解鎖`, `須先完成 World ${worldId - 1} 嘅原文與論證雙重擊破！`);
        }
        return;
      }
      closeNintendoOverworldMap();
      const clearModal = document.getElementById('worldClearModal');
      if (clearModal) clearModal.classList.add('hidden');
      const titleOverlay = document.getElementById('nintendoTitleOverlay');
      if (titleOverlay) titleOverlay.style.display = 'none';
      launchRealGameWorld(worldId);
    }

    function updateInfoCard() {
      const node = OVERWORLD_NODES[selectedIdx];
      const wp = getWorldProgress(node.id);
      const unlocked = isWorldUnlocked(node.id);
      document.getElementById('owNodeIcon').textContent = unlocked ? node.icon : '🔒';
      document.getElementById('owNodeTitle').textContent = node.name;
      document.getElementById('owNodeTag').textContent = node.tag;
      document.getElementById('owNodeDesc').textContent = unlocked ? node.desc : `完成 World ${node.id - 1} 嘅「原文逐字」及「論證手法」雙重擊破後解鎖！`;
      const progEl = document.getElementById('owNodeProgress');
      if (progEl) {
        const medalMap = { GOLD: '🥇', SILVER: '🥈', BRONZE: '🥉' };
        const medalIcon = wp.medal ? (medalMap[wp.medal] || '🏅') : '';
        const timeBadge = (wp.bestTime && typeof formatSpeedrunTime === 'function')
          ? ` • ${medalIcon} ${formatSpeedrunTime(wp.bestTime)}`
          : '';
        const statusText = !unlocked
          ? `🔒 需先通過 W${node.id - 1}`
          : wp.flawless ? '🏅 SSR 聖心無暇' : (wp.cleared ? '⭐ 已通關' : '已開放挑戰');
        progEl.textContent = unlocked ? `${statusText} • 🎋 ${wp.slips}/3${timeBadge}` : statusText;
        progEl.className = !unlocked
          ? 'px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-600 text-xs font-black'
          : wp.flawless
            ? 'px-2.5 py-0.5 rounded-full bg-yellow-300 text-amber-950 border border-amber-500 text-xs font-black'
            : wp.cleared
              ? 'px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-900 border border-emerald-300 text-xs font-black'
              : 'px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800 text-xs font-bold';
      }
      const enterBtn = document.getElementById('owEnterBtn');
      if (enterBtn) {
        enterBtn.classList.toggle('opacity-55', !unlocked);
        enterBtn.classList.toggle('cursor-not-allowed', !unlocked);
        enterBtn.innerHTML = unlocked
          ? '<span>🚀 進入此關卡！</span>'
          : `<span>🔒 需先完成 W${node.id - 1}</span>`;
        enterBtn.onclick = () => launchSelectedWorld(node.id);
      }
    }

    function selectNode(idx) {
      selectedIdx = Math.max(0, Math.min(OVERWORLD_NODES.length - 1, idx));
      updateInfoCard();
    }

    const canvas = document.getElementById('overworldCanvas');
    canvas.addEventListener('click', (e) => {
      const rect = canvas.getBoundingClientRect();
      const clickX = ((e.clientX - rect.left) / rect.width) * 1000;
      const clickY = ((e.clientY - rect.top) / rect.height) * 520;
      OVERWORLD_NODES.forEach((node, idx) => {
        if (Math.hypot(clickX - node.x, clickY - node.y) < 62) {
          if (selectedIdx === idx) launchSelectedWorld(node.id);
          else selectNode(idx);
        }
      });
    });

    window.addEventListener('keydown', (e) => {
      const m = document.getElementById('nintendoOverworldModal');
      if (!m || m.classList.contains('hidden')) return;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') selectNode(selectedIdx + 1);
      else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') selectNode(selectedIdx - 1);
      else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        launchSelectedWorld(OVERWORLD_NODES[selectedIdx].id);
      } else if (e.key === 'Escape') closeNintendoOverworldMap();
    });

    function renderOverworldFrame() {
      const m = document.getElementById('nintendoOverworldModal');
      if (!m || m.classList.contains('hidden')) return;
      mapTime += 0.03;
      canvas.width = 1000; canvas.height = 520;
      const ctx = canvas.getContext('2d');

      const seaGrad = ctx.createLinearGradient(0, 0, 0, 520);
      seaGrad.addColorStop(0, '#38BDF8'); seaGrad.addColorStop(0.55, '#0EA5E9'); seaGrad.addColorStop(1, '#0284C7');
      ctx.fillStyle = seaGrad; ctx.fillRect(0, 0, 1000, 520);

      ctx.strokeStyle = 'rgba(255,255,255,0.38)'; ctx.lineWidth = 3;
      for (let r = 0; r < 6; r++) {
        for (let c = 0; c < 7; c++) {
          ctx.beginPath();
          ctx.arc(c * 155 + (r % 2) * 70 + Math.sin(mapTime + r) * 12, 70 + r * 72, 14, 0.15 * Math.PI, 0.85 * Math.PI);
          ctx.stroke();
        }
      }

      ctx.save();
      ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 10; ctx.lineCap = 'round';
      ctx.setLineDash([16, 16]); ctx.lineDashOffset = -mapTime * 28;
      ctx.beginPath();
      OVERWORLD_NODES.forEach((n, i) => i === 0 ? ctx.moveTo(n.x, n.y) : ctx.lineTo(n.x, n.y));
      ctx.stroke();
      ctx.strokeStyle = '#F59E0B'; ctx.lineWidth = 5; ctx.stroke();
      ctx.restore();

      // 《勸學》全篇總分層遞脈絡橫幅
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.strokeStyle = '#F59E0B';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(120, 18, 760, 38, 19);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#0F172A';
      ctx.font = '900 14px "Noto Sans TC", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('📜 全篇脈絡：為何學（W1 意義） ➔ 如何借力（W2 作用） ➔ 怎樣修煉（W3 積累・W4 恆心・W5 專一）', 500, 42);
      ctx.restore();

      OVERWORLD_NODES.forEach((n, idx) => {
        const bob = Math.sin(mapTime * 2 + idx) * 4;
        const wp = getWorldProgress(n.id);
        const unlocked = isWorldUnlocked(n.id);
        ctx.save();
        ctx.translate(n.x, n.y + bob);
        if (idx === selectedIdx) {
          ctx.strokeStyle = unlocked ? '#FDE047' : '#CBD5E1'; ctx.lineWidth = 5;
          ctx.beginPath();
          ctx.ellipse(0, 12, 68 + Math.sin(mapTime * 5) * 4, 38 + Math.sin(mapTime * 5) * 2, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = unlocked ? '#92400E' : '#64748B';
        ctx.beginPath(); ctx.moveTo(-54, 10); ctx.lineTo(54, 10); ctx.lineTo(34, 42); ctx.lineTo(-34, 42); ctx.closePath(); ctx.fill();
        ctx.fillStyle = !unlocked ? '#94A3B8' : (idx === 4 ? '#FDE047' : '#4ADE80');
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3.5;
        ctx.beginPath(); ctx.ellipse(0, 8, 56, 26, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.font = '34px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(unlocked ? n.icon : '🔒', 0, -8);
        ctx.fillStyle = unlocked ? n.color : '#475569'; ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.roundRect(-48, 26, 96, 24, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFFFF'; ctx.font = '900 12px "Noto Sans TC", sans-serif'; ctx.fillText(`WORLD ${n.id}`, 0, 42);

        // 通關星徽 / SSR 無傷皇冠 / 金竹簡數
        if (wp.flawless || wp.cleared) {
          const badgeTxt = wp.flawless ? '🏅 SSR' : '⭐ 通關';
          ctx.fillStyle = wp.flawless ? '#FDE047' : '#10B981';
          ctx.strokeStyle = '#FFFFFF';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.roundRect(22, -38, 62, 22, 11);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = wp.flawless ? '#78350F' : '#FFFFFF';
          ctx.font = '900 11px "Noto Sans TC", sans-serif';
          ctx.fillText(badgeTxt, 53, -23);
        }
        if (wp.slips > 0) {
          ctx.fillStyle = 'rgba(255, 251, 235, 0.94)';
          ctx.strokeStyle = '#F59E0B';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.roundRect(-28, 54, 56, 18, 9);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = '#92400E';
          ctx.font = '900 10.5px "Noto Sans TC", sans-serif';
          ctx.fillText(`🎋 ${wp.slips}/3`, 0, 67);
        }
        ctx.restore();
      });

      const target = OVERWORLD_NODES[selectedIdx];
      walkerX += (target.x - walkerX) * 0.14;
      walkerY += (target.y - walkerY) * 0.14;
      const hop = Math.abs(Math.sin(mapTime * 8)) * 7;

      ctx.save();
      ctx.translate(walkerX, walkerY - 36 - hop);
      ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.beginPath(); ctx.ellipse(0, 34 + hop, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#2563EB'; ctx.beginPath(); ctx.arc(0, 14, 15, Math.PI, 0); ctx.fill();
      ctx.fillStyle = '#FDE68A'; ctx.strokeStyle = '#1E3A8A'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(0, -2, 13, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1E3A8A'; ctx.fillRect(-8, -19, 16, 7);
      ctx.fillStyle = '#FACC15'; ctx.fillRect(-12, -14, 24, 2.5);
      ctx.fillStyle = '#111827';
      ctx.beginPath(); ctx.arc(-4, -2, 2, 0, Math.PI * 2); ctx.arc(4, -2, 2, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      animId = requestAnimationFrame(renderOverworldFrame);
    }

    window.openNintendoOverworldMap = function () {
      const m = document.getElementById('nintendoOverworldModal');
      if (!m) return;
      const activeId = (typeof game !== 'undefined' && game && game.worldId) ? game.worldId : 1;
      selectedIdx = Math.max(0, Math.min(4, activeId - 1));
      walkerX = OVERWORLD_NODES[selectedIdx].x; walkerY = OVERWORLD_NODES[selectedIdx].y;
      updateInfoCard();
      m.classList.remove('hidden'); m.classList.add('flex');
      if (animId) cancelAnimationFrame(animId);
      renderOverworldFrame();
    };

    window.closeNintendoOverworldMap = function () {
      const m = document.getElementById('nintendoOverworldModal');
      if (!m) return;
      m.classList.add('hidden'); m.classList.remove('flex');
      if (animId) cancelAnimationFrame(animId);
    };

    // 攔截遊戲畫面內的「地圖」與「返回世界地圖」按鈕，全部開啟奇幻五島大地圖！
    document.querySelectorAll('button').forEach(btn => {
      if (btn.textContent && btn.textContent.includes('地圖')) {
        btn.removeAttribute('onclick');
        btn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          const clearModal = document.getElementById('worldClearModal');
          if (clearModal) clearModal.classList.add('hidden');
          const dexModal = document.getElementById('compendiumModal');
          if (dexModal) dexModal.classList.add('hidden');
          window.openNintendoOverworldMap();
        }, true);
      }
    });
  }

  // =========================================================================
  // C. 多人連線設計藍圖預覽彈窗（聚焦四人 2x2 QR Code 競賽模式）
  // =========================================================================
  function createModeBlueprintModal() {
    if (document.getElementById('modeBlueprintModal')) return;
    const m = document.createElement('div');
    m.id = 'modeBlueprintModal';
    m.className = 'hidden fixed inset-0 z-[65] bg-sky-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6';
    m.innerHTML = `
      <div class="w-full max-w-2xl max-h-[88vh] rounded-3xl bg-gradient-to-b from-sky-50 via-white to-sky-50 border-4 border-white shadow-2xl flex flex-col overflow-hidden">
        <div class="shrink-0 px-5 py-3.5 bg-gradient-to-r from-indigo-600 via-sky-500 to-teal-500 text-white border-b-4 border-white flex items-center justify-between gap-2">
          <div>
            <span id="bpBadge" class="inline-block text-[11px] font-black bg-white/95 text-sky-900 px-2.5 py-0.5 rounded-full mb-1">QR Code 四人競賽規劃</span>
            <h3 id="bpTitle" class="text-lg sm:text-xl font-black drop-shadow">一人一機競速・投影機四分割實時直播</h3>
          </div>
          <button onclick="closeModeBlueprintModal()" class="w-10 h-10 rounded-full bg-rose-500 hover:bg-rose-400 text-white font-black text-lg border-2 border-white shadow-md cursor-pointer shrink-0">✕</button>
        </div>
        <div id="bpBody" class="flex-1 overflow-y-auto custom-scroll p-5 space-y-3 text-xs sm:text-sm font-bold text-slate-700 leading-relaxed"></div>
        <div class="shrink-0 bg-sky-50 border-t-2 border-sky-200 px-5 py-3 flex items-center justify-between gap-3">
          <span class="text-xs font-black text-amber-800">💡 現可先以「個人通關」實測完整計時與罰秒規則！</span>
          <button onclick="closeModeBlueprintModal(); enterGameFromTitle(1);" class="nintendo-pill-btn btn-gold px-5 py-2 text-xs sm:text-sm shrink-0">
            ▶ 立即進入個人通關
          </button>
        </div>
      </div>
    `;
    document.body.appendChild(m);

    window.openModeBlueprintModal = function () {
      const badgeEl = document.getElementById('bpBadge');
      const titleEl = document.getElementById('bpTitle');
      const bodyEl = document.getElementById('bpBody');
      badgeEl.textContent = '🏎️ 模式二・QR Code 2×2 四人競賽規劃';
      titleEl.textContent = '一人一機競速・課室四分割實時直播';
      bodyEl.innerHTML = `
        <div class="rounded-2xl bg-rose-50 border-2 border-rose-200 p-3.5 space-y-1.5">
          <div class="text-rose-900 font-black">1. 學生機全螢幕操控 × 課室大螢幕 2×2 四分割直播牆</div>
          <p>4 位同學各自用手機／iPad 掃描房號 QR Code 入房，自己部機全螢幕跳躍、執齊金竹簡並破關；老師投影機可開「左上 P1、右上 P2、左下 P3、右下 P4」實時同步觀看四人賽況！</p>
        </div>
        <div class="rounded-2xl bg-amber-50 border-2 border-amber-200 p-3.5 space-y-1.5">
          <div class="text-amber-900 font-black">2. 強制細讀機制：微試煉 + 必集齊竹簡 + 答錯罰時</div>
          <p>競賽全程套用現已實裝之公平規則：必須集齊該關所有金竹簡方可衝線，微試煉與終局破陣答錯即時加罰 5–8 秒並鎖定冷卻，確保細讀原文者最快勝出！</p>
        </div>
        <div class="rounded-2xl bg-sky-50 border-2 border-sky-200 p-3.5 space-y-1.5">
          <div class="text-sky-900 font-black">3. 實時戰績結算與 1st–4th 頒獎台</div>
          <p>首位完成終局保險箱定格成績後啟動 60 秒埋尾倒數，隨即自動彙總各人淨用時、罰秒數及獎牌排出 1–4 名頒獎台。</p>
        </div>
      `;
      m.classList.remove('hidden');
    };

    window.closeModeBlueprintModal = function () {
      m.classList.add('hidden');
    };
  }

  function boot() {
    createFullTitleScreen();
    createOverworldModal();
    createModeBlueprintModal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

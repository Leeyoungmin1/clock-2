const tabsEl = document.getElementById('tabs');
const headlineEl = document.getElementById('headline');
const sublineEl = document.getElementById('subline');
const minuteBarEl = document.getElementById('minuteBar');
const clockTextEl = document.getElementById('clockText');
const modeHintEl = document.getElementById('modeHint');

const chipsEl = document.getElementById('chips');
const progressValueEl = document.getElementById('progressValue');
const progressFillEl = document.getElementById('progressFill');
const missionBodyEl = document.getElementById('missionBody');
const heroImageEl = document.getElementById('heroImage');

const START_H = 9;
const END_H = 18;
const HOUR_LIST = Array.from(
  { length: END_H - START_H + 1 },
  (_, i) => START_H + i,
);

/**
 * ✅ 여기만 네가 이미지 링크로 바꾸면 됨 (임시 링크)
 * 로컬이면 "./assets/xxx.avif" 이런 식도 가능
 */
const imageMap = {
  9: 'https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=1600&q=80',
  10: 'https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=1600&q=80',
  11: 'https://images.unsplash.com/photo-1526498460520-4c246339dccb?auto=format&fit=crop&w=1600&q=80',
  12: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=1600&q=80',
  13: 'https://images.unsplash.com/photo-1456324504439-367cee3b3c32?auto=format&fit=crop&w=1600&q=80',
  14: 'https://images.unsplash.com/photo-1529333166437-7750a6dd5a70?auto=format&fit=crop&w=1600&q=80',
  15: 'https://images.unsplash.com/photo-1522542550221-31fd19575a2d?auto=format&fit=crop&w=1600&q=80',
  16: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=1600&q=80',
  17: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1600&q=80',
  18: 'https://images.unsplash.com/photo-1520975682031-aee2e8b7f7b8?auto=format&fit=crop&w=1600&q=80',
  close:
    'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1600&q=80',
};

const hourCopy = {
  9: {
    title: '09:00 · 부팅 중인 하루',
    sub: '커피는 로딩바. 오늘의 첫 클릭을 준비.',
    mission: '메일/메신저 정리 5분만. 오늘의 우선순위 1개를 고르기.',
  },
  10: {
    title: '10:00 · 리듬이 붙는 시간',
    sub: '손이 기억하기 시작한다. 가볍게 워밍업.',
    mission: '‘가장 쉬운 것’부터 착수. 작은 완료 1개 만들기.',
  },
  11: {
    title: '11:00 · 집중 모드 ON',
    sub: '알림은 무음. 지금은 한 줄씩 정리.',
    mission: '30분 타이머. 핵심 작업 1개만 파고들기.',
  },
  12: {
    title: '12:00 · 점심은 저장 버튼',
    sub: '에너지 리필. 오후를 위한 세이브 포인트.',
    mission: '물 한 컵 + 스트레칭 1분. 오후용 체크리스트 3개.',
  },
  13: {
    title: '13:00 · 오후 첫 페이지',
    sub: '새 문서 열기. 어제의 고민은 접어두기.',
    mission: '오후 목표를 ‘문장 하나’로 정의하기.',
  },
  14: {
    title: '14:00 · 중간 점검 타임',
    sub: '잘 가고 있나? 한 번 줌아웃.',
    mission: '지금 하는 일이 목표와 맞나? 불필요한 1개 삭제.',
  },
  15: {
    title: '15:00 · 손맛이 사는 시간',
    sub: '작업이 ‘붙는’ 순간. 흐름을 타자.',
    mission: '중요도 높은 것에 20분 더. 퀄리티 올리기.',
  },
  16: {
    title: '16:00 · 마감 레이더',
    sub: '끝이 보인다. 불필요한 걸 덜어내기.',
    mission: '결과물 1차 정리. 공유/내보내기 준비.',
  },
  17: {
    title: '17:00 · 마지막 정리',
    sub: '파일명에 v_final_final2 금지.',
    mission: '정리 루틴: 파일명/폴더/백업 3종 세트.',
  },
  18: {
    title: '18:00 · 퇴근 = 로그아웃',
    sub: '오늘의 탭을 닫고, 내일 다시 열기.',
    mission: '오늘 한 줄 회고. 내일 첫 작업 1개만 적기.',
  },
  close: {
    title: 'CLOSE · 업무 시간 밖',
    sub: '지금은 닫힘. 휴식이 곧 생산성.',
    mission: '휴식도 일정. 산책/샤워/음악 중 하나만 고르기.',
  },
};

function pad2(n) {
  return String(n).padStart(2, '0');
}
function getLiveKeyByHour(h) {
  return h >= START_H && h <= END_H ? h : 'close';
}

/* ---- preview mode ---- */
let viewMode = 'live';
let previewKey = null;
let previewTimer = null;

function setMode(mode) {
  viewMode = mode;
  modeHintEl.textContent = mode === 'live' ? 'LIVE' : 'PREVIEW';
}

function enterPreview(key) {
  previewKey = key;
  setMode('preview');
  applyViewForKey(key);

  if (previewTimer) clearTimeout(previewTimer);
  previewTimer = setTimeout(() => exitPreviewToLive(), 5000);
}

function exitPreviewToLive() {
  previewKey = null;
  setMode('live');
  const now = new Date();
  const liveKey = getLiveKeyByHour(now.getHours());
  applyViewForKey(liveKey, now);
}

/* ---- tabs ---- */
function buildTabs() {
  tabsEl.innerHTML = '';

  HOUR_LIST.forEach((h) => {
    const b = document.createElement('div');
    b.className = 'folderTab';
    b.dataset.hour = String(h);
    b.innerHTML = `<span>${pad2(h)}:00</span>`;
    b.addEventListener('click', () => enterPreview(h));
    tabsEl.appendChild(b);
  });

  const close = document.createElement('div');
  close.className = 'folderTab';
  close.dataset.hour = 'close';
  close.innerHTML = `<span>CLOSE</span>`;
  close.addEventListener('click', () => enterPreview('close'));
  tabsEl.appendChild(close);
}

function setActiveTab(activeKey) {
  const tabs = [...tabsEl.querySelectorAll('.folderTab')];
  tabs.forEach((t) =>
    t.classList.toggle('active', t.dataset.hour === String(activeKey)),
  );
}

/* ---- minute blocks (minutes + seconds fill) ---- */
function updateMinuteBlocks(minute, second) {
  const count = minute + 1;

  minuteBarEl.innerHTML = '';

  for (let i = 0; i < count; i++) {
    const block = document.createElement('div');
    block.className = 'minuteBlock';

    const fill = document.createElement('div');
    fill.className = 'minuteFill';

    if (i < count - 1) {
      // 이미 지난 분 = 100%
      fill.style.height = '100%';
    } else {
      // 🔥 현재 진행 중인 칸
      const pct = (second / 60) * 100;
      fill.style.height = `${pct}%`;

      block.classList.add('active'); // ← 강조!
    }

    block.appendChild(fill);
    minuteBarEl.appendChild(block);
  }
}

/* ---- chips / progress / mission ---- */
function getFocusPercentByMinute(min) {
  return Math.max(0, Math.min(99, Math.round(40 + (min / 59) * 59)));
}

function getEnergyLevelByHourKey(key) {
  if (key === 'close') return 0;
  const h = Number(key);
  if (h <= 10) return 2;
  if (h <= 12) return 3;
  if (h <= 15) return 4;
  if (h <= 17) return 3;
  return 2;
}

function renderChips({ key, minute }) {
  const mode = key === 'close' ? 'BREAK' : 'WORK';
  const focus = `${getFocusPercentByMinute(minute)}%`;
  const energy = getEnergyLevelByHourKey(key);
  const energyDots = Array.from({ length: 4 }, (_, i) =>
    i < energy ? '●' : '○',
  ).join('');

  chipsEl.innerHTML = `
    <div class="chip"><span class="dot"></span><span class="k">MODE</span><span class="v">${mode}</span></div>
    <div class="chip"><span class="dot"></span><span class="k">FOCUS</span><span class="v">${focus}</span></div>
    <div class="chip"><span class="dot"></span><span class="k">ENERGY</span><span class="v">${energyDots}</span></div>
  `;
}

function renderProgress(now) {
  const min = now.getMinutes();
  const sec = now.getSeconds();

  const remainSec = 59 - sec + (59 - min) * 60 + 1;
  const remainMin = Math.ceil(remainSec / 60);

  const passed = min * 60 + sec;
  const total = 60 * 60;
  const pct = Math.round((passed / total) * 100);

  progressValueEl.textContent = `${remainMin}분`;
  progressFillEl.style.width = `${pct}%`;
}

function renderMission(key) {
  const data = hourCopy[key] ?? hourCopy.close;
  missionBodyEl.textContent = data.mission ?? '—';
}

/* ---- apply ---- */
function updateCopy(key) {
  const data = hourCopy[key] ?? hourCopy.close;
  headlineEl.textContent = data.title;
  sublineEl.textContent = data.sub;
}

function updateImage(key) {
  heroImageEl.src = imageMap[key] || imageMap.close || '';
}

function applyViewForKey(key, now = new Date()) {
  setActiveTab(key);
  updateCopy(key);

  const m = now.getMinutes();
  const s = now.getSeconds();

  updateMinuteBlocks(m, s);

  renderChips({ key, minute: m });
  renderProgress(now);
  renderMission(key);

  updateImage(key);
}

/* ---- tick ---- */
function tick() {
  const now = new Date();
  const h = now.getHours();
  const m = now.getMinutes();
  const s = now.getSeconds();

  clockTextEl.textContent = `${pad2(h)}:${pad2(m)}:${pad2(s)}`;

  if (viewMode === 'live') {
    const liveKey = getLiveKeyByHour(h);
    applyViewForKey(liveKey, now);
  } else {
    // preview 모드: 선택 탭 유지 + 분/초는 현재로 계속 흐르게
    if (previewKey != null) {
      updateMinuteBlocks(m, s);
      renderChips({ key: previewKey, minute: m });
      renderProgress(now);
      renderMission(previewKey);
      updateImage(previewKey);
    }
  }
}

/* init */
buildTabs();
setMode('live');
tick();
setInterval(tick, 200);

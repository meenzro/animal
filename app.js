// ══════════════════════════════════════════════════════════
//  만세력 일주(日柱) 계산
//  기준: 2000년 1월 7일(JDN 2451551) = 갑자일(index 0)
//  공식: dayIndex = (JDN + 49) % 60  →  ANIMALS[dayIndex]
// ══════════════════════════════════════════════════════════

function toJDN(year, month, day) {
  const a = Math.floor((14 - month) / 12);
  const y = year + 4800 - a;
  const m = month + 12 * a - 3;
  return day + Math.floor((153 * m + 2) / 5)
       + 365 * y + Math.floor(y / 4)
       - Math.floor(y / 100) + Math.floor(y / 400) - 32045;
}

function animalFromBirth(yyyymmdd) {
  if (!/^\d{8}$/.test(yyyymmdd)) return null;
  const year  = parseInt(yyyymmdd.slice(0, 4), 10);
  const month = parseInt(yyyymmdd.slice(4, 6), 10);
  const day   = parseInt(yyyymmdd.slice(6, 8), 10);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  if (year < 1800 || year > 2100) return null;
  const idx = (toJDN(year, month, day) + 49) % 60;
  return ANIMALS[idx] || null;
}

// ══════════════════════════════════════════════════════════
//  상태
// ══════════════════════════════════════════════════════════
let pages        = [];
let pageIdSeq    = 0;
let currentPageId = null;

let members      = [];
let cardIdSeq    = 0;

let isDragging   = false;
const overlayMap = {};

// ══════════════════════════════════════════════════════════
//  DOM 레퍼런스
// ══════════════════════════════════════════════════════════
const modal         = document.getElementById('modal-overlay');
const btnAdd        = document.getElementById('btn-add');
const btnAddPage    = document.getElementById('btn-add-page');
const btnCancel     = document.getElementById('btn-cancel');
const btnConfirm    = document.getElementById('btn-confirm');
const fName         = document.getElementById('f-name');
const fCohort       = document.getElementById('f-cohort');
const roleChips     = document.getElementById('role-chips');
const fBirth        = document.getElementById('f-birth');
const animalPreview = document.getElementById('animal-preview');
const previewEmoji  = document.getElementById('preview-emoji');
const previewName   = document.getElementById('preview-name');
const pageListEl    = document.getElementById('page-list');
const memberListEl  = document.getElementById('member-list');
const canvas        = document.getElementById('canvas');
const canvasHint    = document.getElementById('canvas-hint');

// ══════════════════════════════════════════════════════════
//  페이지 관리
// ══════════════════════════════════════════════════════════
function addPage(name) {
  const id = ++pageIdSeq;
  pages.push({ id, name: name || `페이지 ${id}` });
  renderPageList();
  if (pages.length === 1) switchPage(id);
}

function switchPage(pageId) {
  currentPageId = pageId;
  // 오버레이 모두 제거
  Object.keys(overlayMap).forEach(k => removeOverlay(k));
  // 카드 표시/숨김
  members.forEach(m => {
    if (m.wrapperEl) m.wrapperEl.style.display = (m.pageId === pageId) ? '' : 'none';
  });
  renderPageList();
  renderMemberList();
  updateHint();
}

function renderPageList() {
  pageListEl.innerHTML = '';
  pages.forEach(page => {
    const count = members.filter(m => m.pageId === page.id).length;
    const li = document.createElement('li');
    li.className = 'page-item' + (page.id === currentPageId ? ' active' : '');

    const dot  = document.createElement('span');
    dot.className = 'page-dot';

    const name = document.createElement('span');
    name.className = 'page-name';
    name.textContent = page.name;

    li.appendChild(dot);
    li.appendChild(name);

    if (count > 0) {
      const badge = document.createElement('span');
      badge.className = 'page-count';
      badge.textContent = count;
      li.appendChild(badge);
    }

    li.addEventListener('click', () => switchPage(page.id));
    pageListEl.appendChild(li);
  });
}

function renderMemberList() {
  memberListEl.innerHTML = '';
  members
    .filter(m => m.pageId === currentPageId)
    .forEach(m => addSidebarItem(m, ANIMAL_MAP[m.animalId]));
}

function updateHint() {
  const hasMembers = members.some(m => m.pageId === currentPageId);
  canvasHint.style.display = hasMembers ? 'none' : '';
}

// ══════════════════════════════════════════════════════════
//  초기 페이지 생성
// ══════════════════════════════════════════════════════════
addPage('페이지 1');

// ── 직무 칩 선택 ─────────────────────────────────────────
roleChips.addEventListener('click', e => {
  const chip = e.target.closest('.role-chip');
  if (!chip) return;
  const already = chip.classList.contains('selected');
  roleChips.querySelectorAll('.role-chip').forEach(c => c.classList.remove('selected'));
  if (!already) chip.classList.add('selected');
});

// 선택된 직무 값 읽기
function getSelectedRole() {
  const sel = roleChips.querySelector('.role-chip.selected');
  return sel ? sel.dataset.role : '';
}

// ══════════════════════════════════════════════════════════
//  생년월일 → 일주동물 실시간 미리보기
// ══════════════════════════════════════════════════════════
fBirth.addEventListener('input', () => {
  fBirth.value = fBirth.value.replace(/\D/g, '');
  fBirth.classList.remove('error');

  const animal = animalFromBirth(fBirth.value);
  if (animal) {
    previewEmoji.textContent        = animal.emoji;
    previewName.textContent         = animal.name;
    animalPreview.style.borderColor = animal.color + '99';
    animalPreview.classList.remove('hidden');
  } else {
    animalPreview.classList.add('hidden');
  }
});

// ══════════════════════════════════════════════════════════
//  모달 열기/닫기
// ══════════════════════════════════════════════════════════
function openModal() {
  fName.value = ''; fCohort.value = '';
  fBirth.value = '';
  fName.classList.remove('error');
  fBirth.classList.remove('error');
  roleChips.querySelectorAll('.role-chip').forEach(c => c.classList.remove('selected'));
  animalPreview.classList.add('hidden');
  modal.classList.remove('hidden');
  setTimeout(() => fName.focus(), 60);
}
function closeModal() { modal.classList.add('hidden'); }

btnAdd.addEventListener('click', openModal);
btnAddPage.addEventListener('click', () => {
  addPage(`페이지 ${pages.length + 1}`);
  switchPage(pages[pages.length - 1].id);
});
btnCancel.addEventListener('click', closeModal);
modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
modal.addEventListener('keydown', e => { if (e.key === 'Enter') addMember(); });

// 캔버스 클릭 → 모달 열기 (멤버가 아무도 없을 때만)
canvas.addEventListener('click', e => {
  if (isDragging) return;
  const hasMembers = members.some(m => m.pageId === currentPageId);
  if (hasMembers) return;
  if (e.target === canvas || e.target === canvasHint ||
      e.target.classList.contains('hint-main') ||
      e.target.classList.contains('hint-sub')) {
    openModal();
  }
});

// ══════════════════════════════════════════════════════════
//  멤버 추가
// ══════════════════════════════════════════════════════════
btnConfirm.addEventListener('click', addMember);

function addMember() {
  const name   = fName.value.trim();
  const cohort = fCohort.value.trim();
  const role   = getSelectedRole();
  const birth  = fBirth.value.trim();

  // 유효성 검사
  fName.classList.remove('error');
  fBirth.classList.remove('error');

  let valid = true;
  if (!name)  { fName.classList.add('error');  valid = false; }

  const animal = animalFromBirth(birth);
  if (!animal) { fBirth.classList.add('error'); valid = false; }

  if (!valid) return;
  finalizeAdd(name, cohort, role, birth, animal.id);
}

function finalizeAdd(name, cohort, role, birth, animalId) {
  const id     = ++cardIdSeq;
  const animal = ANIMAL_MAP[animalId];
  const size   = 148;
  const rect   = canvas.getBoundingClientRect();
  const x = rect.width  / 2 - size / 2 + (Math.random() - 0.5) * rect.width  * 0.45;
  const y = rect.height / 2 - size / 2 + (Math.random() - 0.5) * rect.height * 0.38;

  const member = { id, name, cohort, role, birth, animalId,
                   pageId: currentPageId, x, y, wrapperEl: null };
  members.push(member);

  addSidebarItem(member, animal);

  const wrapperEl = createCard(member, animal);
  member.wrapperEl = wrapperEl;
  canvas.appendChild(wrapperEl);

  renderPageList();
  updateHint();
  closeModal();
}

// ══════════════════════════════════════════════════════════
//  사이드바 항목
// ══════════════════════════════════════════════════════════
function addSidebarItem(member, animal) {
  const li = document.createElement('li');
  li.className = 'member-item';

  const img = document.createElement('img');
  img.className = 'member-avatar-sm';
  img.src = generateAvatarSvg(animal);
  img.alt = member.name;
  img.style.boxShadow = `0 0 0 1.5px ${animal.color}80`;

  const info = document.createElement('div');
  info.className = 'member-info-sm';
  info.innerHTML = `
    <span class="member-name-sm">${member.name}</span>
    <span class="member-animal-sm">${animal.emoji} ${animal.name}</span>
  `;

  li.appendChild(img);
  li.appendChild(info);
  memberListEl.appendChild(li);

  li.addEventListener('click', () => {
    if (!member.wrapperEl) return;
    const card = member.wrapperEl.querySelector('.member-card');
    card.style.transform = 'scale(1.14)';
    setTimeout(() => { card.style.transform = ''; }, 340);
  });
}

// ══════════════════════════════════════════════════════════
//  카드 생성
// ══════════════════════════════════════════════════════════
function createCard(member, animal) {
  const wrapper = document.createElement('div');
  wrapper.className = 'card-wrapper';
  wrapper.dataset.memberId = member.id;
  wrapper.style.left = member.x + 'px';
  wrapper.style.top  = member.y + 'px';
  wrapper.style.setProperty('--color-a', animal.color);

  const card = document.createElement('div');
  card.className = 'member-card';

  // 동물 일러스트 (오행 컬러 원 + 이모지)
  const illus = document.createElement('div');
  illus.className = 'card-illus';
  illus.style.background = animal.color + '28';
  illus.textContent = animal.emoji;

  // 색+동물이름 (예: 붉은 토끼)
  const animalNameEl = document.createElement('div');
  animalNameEl.className = 'card-animal-name';
  animalNameEl.textContent = animal.name;
  animalNameEl.style.color = animal.color;

  // 성명
  const nameEl = document.createElement('div');
  nameEl.className = 'card-name';
  nameEl.textContent = member.name;

  card.appendChild(illus);
  card.appendChild(animalNameEl);
  card.appendChild(nameEl);

  // 기수/직무
  const parts = [member.cohort, member.role].filter(Boolean);
  if (parts.length) {
    const meta = document.createElement('div');
    meta.className = 'card-meta';
    meta.textContent = parts.join(' · ');
    card.appendChild(meta);
  }

  wrapper.appendChild(card);
  makeDraggable(wrapper, member);
  return wrapper;
}

// ══════════════════════════════════════════════════════════
//  드래그 앤 드롭
// ══════════════════════════════════════════════════════════
function makeDraggable(wrapper, member) {
  let startX, startY, origX, origY;

  wrapper.addEventListener('mousedown', onDown);
  wrapper.addEventListener('touchstart', e => onDown(e.touches[0]), { passive: true });

  function onDown(e) {
    startX = e.clientX; startY = e.clientY;
    origX  = member.x;  origY  = member.y;
    isDragging = false;
    wrapper.classList.add('dragging');
    document.addEventListener('mousemove', onMove);
    document.addEventListener('mouseup',   onUp);
    document.addEventListener('touchmove', onMoveT, { passive: true });
    document.addEventListener('touchend',  onUp);
  }
  function onMoveT(e) { onMove(e.touches[0]); }

  function onMove(e) {
    const dx = e.clientX - startX, dy = e.clientY - startY;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) isDragging = true;
    member.x = origX + dx;
    member.y = origY + dy;
    wrapper.style.left = member.x + 'px';
    wrapper.style.top  = member.y + 'px';
    checkProximity(member);
    applyRepulsion(member); // 드래그 중 상극 카드 밀어내기
  }

  function onUp() {
    wrapper.classList.remove('dragging');
    document.removeEventListener('mousemove', onMove);
    document.removeEventListener('mouseup',   onUp);
    document.removeEventListener('touchmove', onMoveT);
    document.removeEventListener('touchend',  onUp);
    finalizeProximity(member);
    setTimeout(() => { isDragging = false; }, 50);
  }
}

// ══════════════════════════════════════════════════════════
//  근접 감지 & 궁합 오버레이
// ══════════════════════════════════════════════════════════
const PROX = 180;

function cardCenter(m) { return { x: m.x + 74, y: m.y + 74 }; }
function dist(a, b) {
  const ca = cardCenter(a), cb = cardCenter(b);
  return Math.hypot(ca.x - cb.x, ca.y - cb.y);
}
function pairKey(a, b) { return a < b ? `${a}-${b}` : `${b}-${a}`; }

function currentMembers() { return members.filter(m => m.pageId === currentPageId); }

function checkProximity(moved) {
  currentMembers().forEach(other => {
    if (other.id === moved.id) return;
    const key = pairKey(moved.id, other.id);
    const d   = dist(moved, other);
    if (d < PROX) renderOverlay(key, moved, other, getCompatibility(moved.animalId, other.animalId), d);
    else          removeOverlay(key);
  });
}

function finalizeProximity(moved) {
  currentMembers().forEach(other => {
    if (other.id === moved.id) return;
    const d = dist(moved, other);
    if (d < PROX) {
      const compat = getCompatibility(moved.animalId, other.animalId);
      if (compat === 'bad') {
        spawnSmoke(moved, other);
        repelBurst(moved, other); // 드롭 시 튕겨내기
      }
    }
  });
}

// ── 드래그 중 상극 카드 밀어내기 ──────────────────────────
const REPEL_R = 170; // 반발 시작 거리

function applyRepulsion(moved) {
  currentMembers().forEach(other => {
    if (other.id === moved.id) return;
    if (getCompatibility(moved.animalId, other.animalId) !== 'bad') return;
    const ca = cardCenter(moved), cb = cardCenter(other);
    const dx = cb.x - ca.x, dy = cb.y - ca.y;
    const d  = Math.hypot(dx, dy);
    if (d < REPEL_R && d > 1) {
      // 가까울수록 강하게 밀어냄 (최대 ~16px/frame)
      const force = ((REPEL_R - d) / REPEL_R) * 16;
      const nx = dx / d, ny = dy / d;
      other.x += nx * force;
      other.y += ny * force;
      if (other.wrapperEl) {
        other.wrapperEl.style.left = other.x + 'px';
        other.wrapperEl.style.top  = other.y + 'px';
      }
      checkProximity(other);
    }
  });
}

// ── 드롭 시 반발 폭발 ─────────────────────────────────────
function repelBurst(mA, mB) {
  const ca = cardCenter(mA), cb = cardCenter(mB);
  const dx = cb.x - ca.x, dy = cb.y - ca.y;
  const d  = Math.hypot(dx, dy);
  if (d < 1) return;
  const nx = dx / d, ny = dy / d;
  // 거리가 가까울수록 더 세게 튕김
  const push = Math.max(40, (REPEL_R - d) * 0.7 + 50);

  [[mA, -1], [mB, 1]].forEach(([m, sign]) => {
    m.x += nx * sign * push;
    m.y += ny * sign * push;
    if (!m.wrapperEl) return;
    const el = m.wrapperEl;
    el.style.transition = 'left 0.45s cubic-bezier(0.22,1,0.36,1), top 0.45s cubic-bezier(0.22,1,0.36,1)';
    el.style.left = m.x + 'px';
    el.style.top  = m.y + 'px';
    // 흔들림 애니메이션
    el.querySelector('.member-card').classList.add('card-repel-shake');
    setTimeout(() => {
      el.style.transition = '';
      if (el.querySelector('.member-card'))
        el.querySelector('.member-card').classList.remove('card-repel-shake');
      checkProximity(m);
    }, 480);
  });
}

function renderOverlay(key, mA, mB, compat, d) {
  let el = overlayMap[key];
  if (!el) {
    el = document.createElement('div');
    el.className = 'compat-overlay';
    canvas.appendChild(el);
    overlayMap[key] = el;
  }

  const ca = cardCenter(mA), cb = cardCenter(mB);
  const mx = (ca.x + cb.x) / 2, my = (ca.y + cb.y) / 2;
  const size  = (PROX - d) * 2.8 + 100;
  const alpha = Math.min(0.85, (PROX - d) / PROX * 1.1);

  Object.assign(el.style, {
    width:  size + 'px',
    height: size + 'px',
    left:   (mx - size / 2) + 'px',
    top:    (my - size / 2) + 'px',
    opacity: alpha,
  });

  const cA = ANIMAL_MAP[mA.animalId].color;
  const cB = ANIMAL_MAP[mB.animalId].color;

  // Card centers expressed as % within the overlay element
  const pAx = (((ca.x - mx) / size + 0.5) * 100).toFixed(1) + '%';
  const pAy = (((ca.y - my) / size + 0.5) * 100).toFixed(1) + '%';
  const pBx = (((cb.x - mx) / size + 0.5) * 100).toFixed(1) + '%';
  const pBy = (((cb.y - my) / size + 0.5) * 100).toFixed(1) + '%';

  // Remove previous compat class
  el.classList.remove('compat-great', 'compat-good', 'compat-tension', 'compat-bad', 'compat-neutral');

  if (compat === 'great') {
    el.classList.add('compat-great');
    el.style.background = `
      radial-gradient(circle at ${pAx} ${pAy}, ${cA}FF 0%, ${cA}88 30%, transparent 58%),
      radial-gradient(circle at ${pBx} ${pBy}, ${cB}FF 0%, ${cB}88 30%, transparent 58%)`;
  } else if (compat === 'good') {
    el.classList.add('compat-good');
    el.style.background = `
      radial-gradient(circle at ${pAx} ${pAy}, ${cA}CC 0%, ${cA}44 35%, transparent 60%),
      radial-gradient(circle at ${pBx} ${pBy}, ${cB}CC 0%, ${cB}44 35%, transparent 60%)`;
  } else if (compat === 'tension') {
    el.classList.add('compat-tension');
    el.style.background = `
      radial-gradient(circle at ${pAx} ${pAy}, ${cA}55 0%, transparent 52%),
      radial-gradient(circle at ${pBx} ${pBy}, ${cB}55 0%, transparent 52%)`;
  } else if (compat === 'bad') {
    el.classList.add('compat-bad');
    el.style.background = `radial-gradient(circle, rgba(110,105,125,0.35) 0%, rgba(70,68,85,0.15) 55%, transparent 75%)`;
  } else {
    el.classList.add('compat-neutral');
    el.style.background = `radial-gradient(circle, rgba(255,255,255,0.04) 0%, transparent 65%)`;
  }
}

function removeOverlay(key) {
  if (overlayMap[key]) { overlayMap[key].remove(); delete overlayMap[key]; }
}

// ══════════════════════════════════════════════════════════
//  연기 이펙트
// ══════════════════════════════════════════════════════════
function spawnSmoke(mA, mB) {
  const ca = cardCenter(mA), cb = cardCenter(mB);
  const mx = (ca.x + cb.x) / 2, my = (ca.y + cb.y) / 2;
  for (let i = 0; i < 7; i++) {
    setTimeout(() => {
      const p  = document.createElement('div');
      p.className = 'smoke-particle';
      const sz = 26 + Math.random() * 46;
      Object.assign(p.style, {
        width:  sz + 'px', height: sz + 'px',
        left:   (mx - sz / 2 + (Math.random() - 0.5) * 64) + 'px',
        top:    (my - sz / 2 + (Math.random() - 0.5) * 40) + 'px',
      });
      canvas.appendChild(p);
      p.addEventListener('animationend', () => p.remove());
    }, i * 105);
  }
}

// ══════════════════════════════════════════════════════════
//  유틸
// ══════════════════════════════════════════════════════════
function dimColor(hex, f) {
  const n = parseInt(hex.replace('#', ''), 16);
  return `rgb(${Math.round(((n>>16)&0xff)*f)},${Math.round(((n>>8)&0xff)*f)},${Math.round((n&0xff)*f)})`;
}

function generateAvatarSvg(animal) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64">
    <circle cx="32" cy="32" r="32" fill="${animal.color}1A"/>
    <text x="32" y="43" text-anchor="middle" font-size="26">${animal.emoji}</text>
  </svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

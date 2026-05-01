// ─── 오행 컬러 ───────────────────────────────────────────────────────
const ELEM_COLOR = {
  wood:  '#6FB895',  // 木 · 푸른
  fire:  '#D07068',  // 火 · 붉은
  earth: '#C8A84A',  // 土 · 노란
  metal: '#A8A8C0',  // 金 · 하얀
  water: '#6878A8',  // 水 · 검은
};

// ─── 60 일주 동물 (compatible/clash 제거 — 아래 관계 함수로 계산) ───
const ANIMALS = [
  { id:"갑자",  name:"푸른 쥐",     emoji:"🐭", color: ELEM_COLOR.wood  },
  { id:"을축",  name:"푸른 소",     emoji:"🐮", color: ELEM_COLOR.wood  },
  { id:"병인",  name:"붉은 호랑이", emoji:"🐯", color: ELEM_COLOR.fire  },
  { id:"정묘",  name:"붉은 토끼",   emoji:"🐰", color: ELEM_COLOR.fire  },
  { id:"무진",  name:"노란 용",     emoji:"🐲", color: ELEM_COLOR.earth },
  { id:"기사",  name:"노란 뱀",     emoji:"🐍", color: ELEM_COLOR.earth },
  { id:"경오",  name:"하얀 말",     emoji:"🐴", color: ELEM_COLOR.metal },
  { id:"신미",  name:"하얀 양",     emoji:"🐑", color: ELEM_COLOR.metal },
  { id:"임신",  name:"검은 원숭이", emoji:"🐒", color: ELEM_COLOR.water },
  { id:"계유",  name:"검은 닭",     emoji:"🐓", color: ELEM_COLOR.water },
  { id:"갑술",  name:"푸른 개",     emoji:"🐕", color: ELEM_COLOR.wood  },
  { id:"을해",  name:"푸른 돼지",   emoji:"🐷", color: ELEM_COLOR.wood  },
  { id:"병자",  name:"붉은 쥐",     emoji:"🐭", color: ELEM_COLOR.fire  },
  { id:"정축",  name:"붉은 소",     emoji:"🐮", color: ELEM_COLOR.fire  },
  { id:"무인",  name:"노란 호랑이", emoji:"🐯", color: ELEM_COLOR.earth },
  { id:"기묘",  name:"노란 토끼",   emoji:"🐰", color: ELEM_COLOR.earth },
  { id:"경진",  name:"하얀 용",     emoji:"🐲", color: ELEM_COLOR.metal },
  { id:"신사",  name:"하얀 뱀",     emoji:"🐍", color: ELEM_COLOR.metal },
  { id:"임오",  name:"검은 말",     emoji:"🐴", color: ELEM_COLOR.water },
  { id:"계미",  name:"검은 양",     emoji:"🐑", color: ELEM_COLOR.water },
  { id:"갑신",  name:"푸른 원숭이", emoji:"🐒", color: ELEM_COLOR.wood  },
  { id:"을유",  name:"푸른 닭",     emoji:"🐓", color: ELEM_COLOR.wood  },
  { id:"병술",  name:"붉은 개",     emoji:"🐕", color: ELEM_COLOR.fire  },
  { id:"정해",  name:"붉은 돼지",   emoji:"🐷", color: ELEM_COLOR.fire  },
  { id:"무자",  name:"노란 쥐",     emoji:"🐭", color: ELEM_COLOR.earth },
  { id:"기축",  name:"노란 소",     emoji:"🐮", color: ELEM_COLOR.earth },
  { id:"경인",  name:"하얀 호랑이", emoji:"🐯", color: ELEM_COLOR.metal },
  { id:"신묘",  name:"하얀 토끼",   emoji:"🐰", color: ELEM_COLOR.metal },
  { id:"임진",  name:"검은 용",     emoji:"🐲", color: ELEM_COLOR.water },
  { id:"계사",  name:"검은 뱀",     emoji:"🐍", color: ELEM_COLOR.water },
  { id:"갑오",  name:"푸른 말",     emoji:"🐴", color: ELEM_COLOR.wood  },
  { id:"을미",  name:"푸른 양",     emoji:"🐑", color: ELEM_COLOR.wood  },
  { id:"병신",  name:"붉은 원숭이", emoji:"🐒", color: ELEM_COLOR.fire  },
  { id:"정유",  name:"붉은 닭",     emoji:"🐓", color: ELEM_COLOR.fire  },
  { id:"무술",  name:"노란 개",     emoji:"🐕", color: ELEM_COLOR.earth },
  { id:"기해",  name:"노란 돼지",   emoji:"🐷", color: ELEM_COLOR.earth },
  { id:"경자",  name:"하얀 쥐",     emoji:"🐭", color: ELEM_COLOR.metal },
  { id:"신축",  name:"하얀 소",     emoji:"🐮", color: ELEM_COLOR.metal },
  { id:"임인",  name:"검은 호랑이", emoji:"🐯", color: ELEM_COLOR.water },
  { id:"계묘",  name:"검은 토끼",   emoji:"🐰", color: ELEM_COLOR.water },
  { id:"갑진",  name:"푸른 용",     emoji:"🐲", color: ELEM_COLOR.wood  },
  { id:"을사",  name:"푸른 뱀",     emoji:"🐍", color: ELEM_COLOR.wood  },
  { id:"병오",  name:"붉은 말",     emoji:"🐴", color: ELEM_COLOR.fire  },
  { id:"정미",  name:"붉은 양",     emoji:"🐑", color: ELEM_COLOR.fire  },
  { id:"무신",  name:"노란 원숭이", emoji:"🐒", color: ELEM_COLOR.earth },
  { id:"기유",  name:"노란 닭",     emoji:"🐓", color: ELEM_COLOR.earth },
  { id:"경술",  name:"하얀 개",     emoji:"🐕", color: ELEM_COLOR.metal },
  { id:"신해",  name:"하얀 돼지",   emoji:"🐷", color: ELEM_COLOR.metal },
  { id:"임자",  name:"검은 쥐",     emoji:"🐭", color: ELEM_COLOR.water },
  { id:"계축",  name:"검은 소",     emoji:"🐮", color: ELEM_COLOR.water },
  { id:"갑인",  name:"푸른 호랑이", emoji:"🐯", color: ELEM_COLOR.wood  },
  { id:"을묘",  name:"푸른 토끼",   emoji:"🐰", color: ELEM_COLOR.wood  },
  { id:"병진",  name:"붉은 용",     emoji:"🐲", color: ELEM_COLOR.fire  },
  { id:"정사",  name:"붉은 뱀",     emoji:"🐍", color: ELEM_COLOR.fire  },
  { id:"무오",  name:"노란 말",     emoji:"🐴", color: ELEM_COLOR.earth },
  { id:"기미",  name:"노란 양",     emoji:"🐑", color: ELEM_COLOR.earth },
  { id:"경신",  name:"하얀 원숭이", emoji:"🐒", color: ELEM_COLOR.metal },
  { id:"신유",  name:"하얀 닭",     emoji:"🐓", color: ELEM_COLOR.metal },
  { id:"임술",  name:"검은 개",     emoji:"🐕", color: ELEM_COLOR.water },
  { id:"계해",  name:"검은 돼지",   emoji:"🐷", color: ELEM_COLOR.water },
];

const ANIMAL_MAP = {};
ANIMALS.forEach(a => { ANIMAL_MAP[a.id] = a; });

// ═══════════════════════════════════════════════════════════════════
//  관계 계산 — 천간(색) + 지지(동물) 두 축으로 판단
// ═══════════════════════════════════════════════════════════════════

const STEM_IDX   = {'갑':0,'을':1,'병':2,'정':3,'무':4,'기':5,'경':6,'신':7,'임':8,'계':9};
const BRANCH_IDX = {'자':0,'축':1,'인':2,'묘':3,'진':4,'사':5,'오':6,'미':7,'신':8,'유':9,'술':10,'해':11};

function stemOf(id)   { return STEM_IDX[id[0]]; }
function branchOf(id) { return BRANCH_IDX[id[1]]; }
// 오행: 갑을=목(0), 병정=화(1), 무기=토(2), 경신=금(3), 임계=수(4)
function elemOf(s)    { return Math.floor(s / 2); }

function bKey(a, b)   { return a < b ? `${a}-${b}` : `${b}-${a}`; }

// ── 지지 육합 (六合) : 자축/인해/묘술/진유/사신/오미 ─────────────
const YUKHAP = new Set(['0-1','2-11','3-10','4-9','5-8','6-7']);
function isYukhap(bA, bB) { return YUKHAP.has(bKey(bA, bB)); }

// ── 지지 삼합 (三合) : 신자진·해묘미·인오술·사유축 (2마리만 만나도 반합) ─
const SAMHAP_GROUPS = [[8,0,4],[11,3,7],[2,6,10],[5,9,1]];
function isSamhap(bA, bB) {
  return SAMHAP_GROUPS.some(g => g.includes(bA) && g.includes(bB));
}

// ── 지지 방합 (方合) : 인묘진·사오미·신유술·해자축 (계절 형제) ────
const BANGHAP_GROUPS = [[2,3,4],[5,6,7],[8,9,10],[11,0,1]];
function isBanghap(bA, bB) {
  return BANGHAP_GROUPS.some(g => g.includes(bA) && g.includes(bB));
}

// ── 천간합 (天干合) : 갑기·을경·병신·정임·무계 (차이 5) ──────────
function isCheonganhap(sA, sB) { return Math.abs(sA - sB) === 5; }

// ── 오행 상생 (相生) : 목→화→토→금→수→목 ───────────────────────
// elemOf 결과: 목0·화1·토2·금3·수4
function isSangsaeng(eA, eB) {
  if (eA === eB) return false;
  return (eA + 1) % 5 === eB || (eB + 1) % 5 === eA;
}

// ── 지지 육충 (六沖) : 지지 차이가 정확히 6 ─────────────────────
function isYukchung(bA, bB) { return Math.abs(bA - bB) === 6; }

// ── 원진살 (怨嗔殺) : 자미·축오·인유·묘신·진해·사술 ─────────────
const WONJIN = new Set(['0-7','1-6','2-9','3-8','4-11','5-10']);
function isWonjin(bA, bB) { return WONJIN.has(bKey(bA, bB)); }

// ── 오행 상극 (相剋) : 목극토·토극수·수극화·화극금·금극목 ─────
// 상극쌍(원소 인덱스): [0,2][2,4][4,1][1,3][3,0]
const SANGGEUK = new Set(['0-2','2-4','4-1','1-3','3-0','2-0','4-2','1-4','3-1','0-3']);
function isSanggeuk(eA, eB) {
  if (eA === eB) return false;
  return SANGGEUK.has(`${eA}-${eB}`) || SANGGEUK.has(`${eB}-${eA}`);
}

// ── 형살 (刑殺) : 인사신·축술미·자묘 ───────────────────────────
const HYEONG_GROUPS = [[2,5,8],[1,10,7]];
const HYEONG_PAIRS  = new Set(['0-3']); // 자묘
function isHyeong(bA, bB) {
  return HYEONG_PAIRS.has(bKey(bA,bB)) ||
         HYEONG_GROUPS.some(g => g.includes(bA) && g.includes(bB));
}

// ── 귀문관살 (鬼門關殺) : 자유·축오·인미·묘신·진해·사술 ─────────
const GWIMUN = new Set(['0-9','1-6','2-7','3-8','4-11','5-10']);
function isGwimun(bA, bB) { return GWIMUN.has(bKey(bA, bB)); }

// ── 해살 (害殺) : 자미·축오·인사·묘진·신해·유술 ─────────────────
const HASAL = new Set(['0-7','1-6','2-5','3-4','8-11','9-10']);
function isHasal(bA, bB) { return HASAL.has(bKey(bA, bB)); }

// ══════════════════════════════════════════════════════════════════
//  최종 궁합 판단
//  반환값: 'great' | 'good' | 'neutral' | 'tension' | 'bad'
// ══════════════════════════════════════════════════════════════════
function getCompatibility(idA, idB) {
  if (!ANIMAL_MAP[idA] || !ANIMAL_MAP[idB] || idA === idB) return 'neutral';

  const sA = stemOf(idA),   sB = stemOf(idB);
  const bA = branchOf(idA), bB = branchOf(idB);
  const eA = elemOf(sA),    eB = elemOf(sB);

  // ── 천지합 (天地合) : 천간합 + 육합 동시 ── 최상 ────────────
  if (isCheonganhap(sA,sB) && isYukhap(bA,bB))   return 'great';
  // 천간합 + 삼합
  if (isCheonganhap(sA,sB) && isSamhap(bA,bB))   return 'great';

  // ── 좋은 관계 ────────────────────────────────────────────────
  if (isYukhap(bA,bB))                            return 'good'; // 육합
  if (isSamhap(bA,bB))                            return 'good'; // 삼합
  if (isBanghap(bA,bB))                           return 'good'; // 방합
  if (isCheonganhap(sA,sB))                       return 'good'; // 천간합
  if (isSangsaeng(eA,eB))                         return 'good'; // 상생

  // ── 나쁜 관계 ────────────────────────────────────────────────
  if (isYukchung(bA,bB))                          return 'bad';  // 육충
  if (isWonjin(bA,bB))                            return 'bad';  // 원진
  if (isSanggeuk(eA,eB))                          return 'bad';  // 상극

  // ── 긴장/복합 관계 ───────────────────────────────────────────
  if (isHyeong(bA,bB))                            return 'tension'; // 형살
  if (isHasal(bA,bB))                             return 'tension'; // 해살
  if (isGwimun(bA,bB))                            return 'tension'; // 귀문관살

  return 'neutral';
}

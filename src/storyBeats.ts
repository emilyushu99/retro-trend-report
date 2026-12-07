import { DEFAULT_PHOTOS } from './utils/defaultPhotos';

export interface NumberedReference {
  id: number;
  citation: string;
}

export const NUMBERED_REFERENCES: NumberedReference[] = [
  { id: 1, citation: '과학기술정보통신부 (2026). 스마트폰 과의존 실태조사 (10대 43.0%, 20~30대 29.5%, 숏폼 이용률 91.7%).' },
  { id: 2, citation: 'Liu & He (2021). 정보 과부하와 사회적 비교 스트레스가 청년층 소셜 미디어 피로 및 이탈에 미치는 영향.' },
  { id: 3, citation: 'Fu et al. (2020). 미디어 과부하로 인한 정신적 고갈과 디지털 서비스 중단 행동 연구.' },
  { id: 4, citation: '김동훈 (1998). 세기말 Retro 현상을 대변하는 복고주의. 마케팅, 86-91.' },
  { id: 5, citation: 'Bi et al. (2024). 무력감 상황에서 노스탤직 제품 소비를 통한 심리적 통제감 회복.' },
  { id: 6, citation: 'Sun et al. (2025). SNS 상상된 관객 압박과 자기 연출 피로도에 따른 아날로그 매체 회귀.' },
  { id: 7, citation: '박주범 (2026.01.19). 틱톡·인스타가 과거로 되감긴 이유. 더피알.' },
  { id: 8, citation: 'Coleman, T. (2026). CIPA 2025 numbers confirm a 30% rise in compact camera shipments year-on-year. TechRadar.' },
  { id: 9, citation: '장유진 (2026.08.17). [Opinion] 2026 is the new 2016?. 아트인사이트.' },
  { id: 10, citation: 'ThredUp & GlobalData (2026). 2026 Resale Report.' },
  { id: 11, citation: 'Richards, D. (2025.11.12). The return of Skeuomorphism: How Frutiger Aero and Liquid Glass are redefining modern UI. UX Collective.' },
  { id: 12, citation: 'Wildschut & Sedikides (2022). Nostalgia as a homeostatic emotional regulation mechanism.' },
  { id: 13, citation: 'Wildschut et al. (2006) · Abeyta et al. (2020) · Routledge et al. (2011). 소속감과 존재론적 의미 회복으로서의 노스탤지어.' },
  { id: 14, citation: 'Sedikides et al. (2015, 2016) · FioRito & Routledge (2020). 과거와 현재 자아의 연속성(Self-continuity) 회복.' },
  { id: 15, citation: 'Koenig (2021) · Stern (1992). Anemoia 및 역사적 향수(Historical Nostalgia) 개념 정립.' },
  { id: 16, citation: 'Neave et al. (2026) · Setiffi & Scotto (2018). 미디어와 타인을 통한 비경험 시대의 향수.' },
  { id: 17, citation: 'Jiang et al. (2021, 2023) · Gao & Jin (2026, n=554). 아네모이아 진정성과 브랜드 태도·재방문 의도 효과.' },
  { id: 18, citation: 'Humayun & Belk (2020) · Beverland et al. (2024) · Zhong & Wu (2023) · Zhu (2025). 아날로그 매체 실천과 주체성·마인드풀니스.' },
  { id: 19, citation: 'Loveland et al. (2010) · Chark (2022) · Song et al. (2024) · Yao et al. (2025). 불확실성과 생애 전환기의 노스탤직 소비.' },
  { id: 20, citation: 'Dias et al. (2023) · Nguyen (2023) · Joanroy et al. (2025). 디지털 디톡스의 FOMO 갈등과 실체적 기억 선호.' },
  { id: 21, citation: '오인균·이단비 (2013). 레트로 스타일 GUI의 감성(개성·재미)과 실용성·편리함 평가 비교.' },
  { id: 22, citation: 'Spiliotopoulos et al. (2018). 스큐어모픽·레트로 인터페이스의 인지적 용이성과 실제 수행 속도 연구.' },
];

export function getReferenceById(id: number): NumberedReference | undefined {
  return NUMBERED_REFERENCES.find((r) => r.id === id);
}

export interface DrawerPoint {
  text: string;
  refIds?: number[];
}

export type ChapterId =
  | 'a1'
  | 'a2'
  | 'a3'
  | 'a4'
  | 'flip'
  | 'track-1'
  | 'track-2'
  | 'track-3'
  | 'track-4';

export interface ChapterJumpItem {
  id: ChapterId;
  side: 'SIDE A' | 'FLIP' | 'SIDE B';
  code: string;
  title: string;
  startBeat: number; // 0-indexed into STORY_BEATS
}

export const CHAPTER_JUMPS: ChapterJumpItem[] = [
  { id: 'a1', side: 'SIDE A', code: 'A1', title: '디지털이 너무 완벽해졌다', startBeat: 0 },
  { id: 'a2', side: 'SIDE A', code: 'A2', title: '사람들은 거꾸로 가기 시작했다', startBeat: 3 },
  { id: 'a3', side: 'SIDE A', code: 'A3', title: '기억하는 Nostalgia, 상상하는 Anemoia', startBeat: 5 },
  { id: 'a4', side: 'SIDE A', code: 'A4', title: '여섯 가지 힘이 이 흐름을 민다', startBeat: 9 },
  { id: 'flip', side: 'FLIP', code: 'SIDE B', title: '커버 · MP3 트랙 목록', startBeat: 13 },
  { id: 'track-1', side: 'SIDE B', code: '01', title: '언제 쓸까 — Fit Checker', startBeat: 14 },
  { id: 'track-2', side: 'SIDE B', code: '02', title: '3가지 인사이트 — Tangible Engagement · Meaningful Process · Analog-inspired Aesthetics', startBeat: 15 },
  { id: 'track-3', side: 'SIDE B', code: '03', title: '켜야 할 때, 끄야 할 때 — RETRO ON/OFF · UX 안전장치', startBeat: 18 },
  { id: 'track-4', side: 'SIDE B', code: '04', title: '영수증 · 결론', startBeat: 20 },
];

export interface CaseDrawerDetail {
  id: string;
  imageSrc: string;
  badge: string;
  title: string;
  caption: string;
  subtitle: string;
  points: DrawerPoint[];
}

export const A2_CASE_THUMBNAILS: CaseDrawerDetail[] = [
  {
    id: 'case-01',
    imageSrc: DEFAULT_PHOTOS.summer,
    badge: '+452%',
    title: '#2026isthenew2016',
    caption: '#2026isthenew2016',
    subtitle: '4:3 핑크 필터 셀피',
    points: [
      { text: '2026년 1월 기준 TikTok 내 2016 검색량이 전년 대비 452% 급증했고, 관련 필터 영상이 5,500만 건을 넘었다.', refIds: [7] },
      { text: '흐릿한 사진, 핑크 필터, 거친 노이즈와 4:3 셀피 프레임이 다시 유행했다.', refIds: [7] },
      { text: 'AI와 알고리즘이 피드를 지배하기 직전의 덜 피곤한 SNS 시절로 피신하려는 욕구가 반영되었다.', refIds: [7] },
    ],
  },
  {
    id: 'case-02',
    imageSrc: DEFAULT_PHOTOS.sea,
    badge: '콤팩트 카메라 +30%',
    title: '불완전한 새 카메라',
    caption: '불완전한 새 카메라',
    subtitle: '빛 번짐 필름 스냅샷',
    points: [
      { text: '글로벌 콤팩트 디지털 카메라 출하량이 전년 대비 30% 상승했다.', refIds: [8] },
      { text: '후지필름 Mini Evo Cinema, 라이카 M11·리코 GR IIIx HDF처럼 물리 다이얼과 빛 번짐을 의도적으로 살린 기기가 인기다.', refIds: [8] },
      { text: 'AI가 1초 만에 만드는 완벽한 고화질이 가짜처럼 느껴지면서, 노이즈와 불완전함이 진정성의 증표가 되었다.', refIds: [4, 8] },
    ],
  },
  {
    id: 'case-03',
    imageSrc: DEFAULT_PHOTOS.mountain,
    badge: '5s · 6s · SE',
    title: '10년 된 아이폰으로 찍은 사진',
    caption: '10년 된 아이폰으로 찍은 사진',
    subtitle: '부드러운 저화소·따뜻한 플레어',
    points: [
      { text: '최신 프리미엄 스마트폰을 가진 이용자들이 10여 년 전 구형 아이폰을 촬영 전용 보조 기기로 중고 구매한다.', refIds: [8] },
      { text: '자동 AI HDR 보정에 피로감을 느껴, 구형 렌즈의 낮게 뭉개지는 화질과 색감을 독창적 필터로 소비한다.', refIds: [4] },
      { text: '높은 화소 경쟁에서 벗어나 광학적 한계가 만드는 예기치 못한 스타일을 주도적으로 선택하는 전환이다.' },
    ],
  },
  {
    id: 'case-04',
    imageSrc: DEFAULT_PHOTOS.alley,
    badge: 'Y2K · 키치',
    title: 'KiiiKiii Y2K 감성',
    caption: 'KiiiKiii Y2K 감성',
    subtitle: '손그림 낙서 · 픽셀 스티커',
    points: [
      { text: '1990년대 후반 Y2K 감성과 2000년대 초기 미니홈피, 저해상도 픽셀 아트를 결합해 Z세대와 강한 유대감을 형성했다.', refIds: [9] },
      { text: '정교하고 차가운 3D 퓨처리즘 대신 손으로 그린 듯 삐뚤빼뚤하고 따뜻한 복고 요소를 전면에 내세웠다.', refIds: [9] },
      { text: '완벽히 기획된 이미지보다 소비자가 쉽게 패러디할 수 있는 덜 다듬어진 미학이 친밀감을 높인다.', refIds: [9] },
    ],
  },
  {
    id: 'case-05',
    imageSrc: DEFAULT_PHOTOS.winter,
    badge: '빈티지 OOTD',
    title: '동묘 빈티지 OOTD',
    caption: '동묘 빈티지 OOTD',
    subtitle: '구제 아카이브 스타일링',
    points: [
      { text: '트렌드 리더들이 동묘 구제 시장과 빈티지숍 의류를 착용하면서 중고 의류 소비가 대중화되었다.', refIds: [10] },
      { text: '과거에는 예산 부족의 대체품이었지만, 현재는 세월감과 희소성으로 나를 차별화하는 취향 자원이 되었다.', refIds: [10] },
      { text: '패스트패션 획일화에 대한 반발이자 희귀한 아이템을 찾아내는 보물찾기의 재미가 작동한다.', refIds: [10] },
    ],
  },
  {
    id: 'case-06',
    imageSrc: DEFAULT_PHOTOS.sea,
    badge: 'iOS 26',
    title: 'Frutiger Aero → Liquid Glass',
    caption: 'Frutiger Aero → Liquid Glass',
    subtitle: '반투명 유리 촉각 UI',
    points: [
      { text: 'Apple iOS 26의 Liquid Glass 도입으로 평면 플랫 디자인에서 입체적 촉각 인터페이스와 유체 질감으로 회귀했다.', refIds: [11] },
      { text: '빛 반사 디테일, 3D 반투명 유리 레이어, 묵직한 눌림 반응이 핵심 시각 언어다.', refIds: [11] },
      { text: '평면 UI에 지루함을 느낀 사용자에게 알고리즘 이전 스크린 초창기의 순수함과 촉각적 즐거움을 복원해 준다.', refIds: [11] },
    ],
  },
];

export type BeatVisualType =
  | 'a1-notifications'
  | 'a1-big-number'
  | 'a1-grain-reveal'
  | 'a2-cases-intro'
  | 'a2-cases-explore'
  | 'a3-sorter'
  | 'a3-polaroid'
  | 'a3-compare'
  | 'a3-design-split'
  | 'a4-bars-grow'
  | 'a4-bars-explore'
  | 'a4-limits-fade'
  | 'flip-end-a'
  | 'flip-to-b'
  | 'b1-console'
  | 'b2-dial'
  | 'b2-polaroid-wait'
  | 'b2-grain-slider'
  | 'b3-phone-demo'
  | 'b3-breakers'
  | 'b4-receipt';

export interface StoryBeat {
  index: number; // 0..20
  chapter: ChapterId;
  side: 'SIDE A' | 'FLIP' | 'SIDE B';
  /** Short English/numeric badge for window titlebar & LCD (e.g. TRACK 2-2) */
  trackTag: string;
  /** Window title displayed in the navy title bar on SIDE B track pages */
  windowTitle: string;
  /** Canonical hash route (single source of truth) */
  routeHash: string;
  nowPlaying: string;
  narrationLines: [string] | [string, string];
  visual: BeatVisualType;
  drawerTitle: string;
  drawerPoints: DrawerPoint[];
}

export const STORY_BEATS: StoryBeat[] = [
  // ─── A1 (Beats 0–2) ───
  {
    index: 0,
    chapter: 'a1',
    side: 'SIDE A',
    trackTag: 'SIDE A · 01',
    windowTitle: 'SIDE A · 01',
    routeHash: '#/beat/1',
    nowPlaying: 'SIDE A · 01  디지털이 너무 완벽해졌다',
    narrationLines: ['알림과 숏폼이', '나의 뇌를 지배했다.'],
    visual: 'a1-notifications',
    drawerTitle: '디지털 과부하와 소셜 미디어 피로',
    drawerPoints: [
      { text: '초연결 환경 속 끊임없는 알림과 숏폼 도파민이 청년층의 뇌 피로를 가중시키고 있다.', refIds: [1] },
      { text: '정보 과부하와 사회적 비교 스트레스는 SNS 피로와 플랫폼 이탈 시도로 이어진다.', refIds: [2, 3] },
      { text: '하지만 접속을 끊으면 소외감(FOMO)이 생겨, 완전한 탈출 대신 실체적 대안을 찾게 된다.', refIds: [20] },
    ],
  },
  {
    index: 1,
    chapter: 'a1',
    side: 'SIDE A',
    trackTag: 'SIDE A · 01',
    windowTitle: 'SIDE A · 01',
    routeHash: '#/beat/2',
    nowPlaying: 'SIDE A · 01  디지털이 너무 완벽해졌다',
    narrationLines: ['디지털 과잉의 현실은', '이미 숫자로 드러났다.'],
    visual: 'a1-big-number',
    drawerTitle: '스마트폰 과의존과 숏폼 이용 실태',
    drawerPoints: [
      { text: '국내 10대의 43.0%, 20~30대의 29.5%가 스마트폰 과의존 위험군에 속한다.', refIds: [1] },
      { text: '동영상 이용자의 91.7%가 숏폼을 소비하며 즉각적 자극에 상시 노출되어 있다.', refIds: [1] },
      { text: '불확실성과 인상 관리 스트레스가 커질수록 사람들은 검증된 과거의 안정감을 찾는다.', refIds: [5, 6] },
    ],
  },
  {
    index: 2,
    chapter: 'a1',
    side: 'SIDE A',
    trackTag: 'SIDE A · 01',
    windowTitle: 'SIDE A · 01',
    routeHash: '#/beat/3',
    nowPlaying: 'SIDE A · 01  디지털이 너무 완벽해졌다',
    narrationLines: ['완벽한 AI 고화질은', '오히려 가짜처럼 느껴진다.'],
    visual: 'a1-grain-reveal',
    drawerTitle: '우리가 재정의하는 레트로',
    drawerPoints: [
      { text: 'AI가 1초 만에 무결점 이미지를 만들면서 매끈한 완벽함이 공장형 콘텐츠로 인식되기 시작했다.', refIds: [4] },
      { text: '레트로는 단순 복고를 넘어 물리적 조작성·과정적 탐색·불완전한 미학을 능동적으로 재해석하는 태도다.', refIds: [4] },
      { text: '손끝의 감촉과 약간의 거친 질감이 오히려 정통성과 진정성의 증표가 되었다.', refIds: [4, 18] },
    ],
  },

  // ─── A2 (Beats 3–4) ───
  {
    index: 3,
    chapter: 'a2',
    side: 'SIDE A',
    trackTag: 'SIDE A · 02',
    windowTitle: 'SIDE A · 02',
    routeHash: '#/beat/4',
    nowPlaying: 'SIDE A · 02  사람들은 거꾸로 가기 시작했다',
    narrationLines: ['그래서 사람들은', '거꾸로 가기 시작했다.'],
    visual: 'a2-cases-intro',
    drawerTitle: '6가지 영역에서 나타난 레트로 현상',
    drawerPoints: [
      { text: 'SNS(틱톡 2016), 하드웨어(디카·구형 아이폰), 엔터·패션·OS UI까지 전방위로 확산되고 있다.', refIds: [7, 8, 9, 10, 11] },
      { text: '각 카드를 누르면 해당 사례의 핵심 근거 3가지를 바로 확인할 수 있다.' },
      { text: '공통점은 매끈한 고효율 대신 개성 있는 뭉개짐과 촉각적 즐거움을 되찾는 흐름이다.', refIds: [8, 11] },
    ],
  },
  {
    index: 4,
    chapter: 'a2',
    side: 'SIDE A',
    trackTag: 'SIDE A · 02',
    windowTitle: 'SIDE A · 02',
    routeHash: '#/beat/5',
    nowPlaying: 'SIDE A · 02  사람들은 거꾸로 가기 시작했다',
    narrationLines: ['스펙을 낮추고,', '거친 질감을 직접 고른다.'],
    visual: 'a2-cases-explore',
    drawerTitle: '트렌드 강화 신호와 반대 신호',
    drawerPoints: [
      { text: '강화 신호: AI 피로감 확산과 콤팩트 카메라 출하량 30% 증가, iOS 26 Liquid Glass 회귀가 흐름을 밀어 올린다.', refIds: [8, 11] },
      { text: '반대 신호: 빠른 일상 과업에서의 효율 저하와 일시적 유행 피로, 높은 빈티지·필름 유지 비용이 제약으로 작용한다.', refIds: [21] },
      { text: '따라서 레트로는 주류 대체가 아니라 정서적 균형을 맞추는 선택적 경험으로 자리 잡는다.', refIds: [18] },
    ],
  },

  // ─── A3 (Beats 5–8) ───
  {
    index: 5,
    chapter: 'a3',
    side: 'SIDE A',
    trackTag: 'SIDE A · 03',
    windowTitle: 'SIDE A · 03',
    routeHash: '#/beat/6',
    nowPlaying: 'SIDE A · 03  기억하는 Nostalgia, 상상하는 Anemoia',
    narrationLines: ['같은 레트로라도', '끌리는 이유는 다르다.'],
    visual: 'a3-sorter',
    drawerTitle: '직접 경험 유무에 따른 두 가지 심리',
    drawerPoints: [
      { text: 'Nostalgia는 어린 시절의 직접 경험을 감각 자극으로 소환해 정서적 위로를 얻는 반응이다.', refIds: [12, 13] },
      { text: 'Anemoia는 직접 살아보지 않은 시대를 미디어와 상상으로 그리워하는 역사적 향수다.', refIds: [15, 16] },
      { text: '화면의 8가지 사물을 직접 분류해 보면 나의 레트로 성향 비율을 바로 확인할 수 있다.' },
    ],
  },
  {
    index: 6,
    chapter: 'a3',
    side: 'SIDE A',
    trackTag: 'SIDE A · 03',
    windowTitle: 'SIDE A · 03',
    routeHash: '#/beat/7',
    nowPlaying: 'SIDE A · 03  기억하는 Nostalgia, 상상하는 Anemoia',
    narrationLines: ['당신의 레트로 성향이', '지금 현상되고 있다.'],
    visual: 'a3-polaroid',
    drawerTitle: '정서 조절 기제와 진정성',
    drawerPoints: [
      { text: 'Nostalgia는 외로움과 불안을 완화하고 소속감·삶의 의미·자아 연속성을 회복하는 심리적 항상성 기제다.', refIds: [12, 13, 14] },
      { text: 'Z세대의 Anemoia 소비에서도 맥락과 진정성이 살아 있을 때 브랜드 태도와 재방문 의도가 높아진다.', refIds: [17] },
      { text: '생애 전환기나 불확실성이 큰 시기일수록 정서적 안정을 주는 노스탤직 선택이 강해진다.', refIds: [19] },
    ],
  },
  {
    index: 7,
    chapter: 'a3',
    side: 'SIDE A',
    trackTag: 'SIDE A · 03',
    windowTitle: 'SIDE A · 03',
    routeHash: '#/beat/8',
    nowPlaying: 'SIDE A · 03  기억하는 Nostalgia, 상상하는 Anemoia',
    narrationLines: ['노스탤지아는 안식처,', '아네모이아는 신선한 팝컬처로 레트로를 느낀다.'],
    visual: 'a3-compare',
    drawerTitle: 'Nostalgia vs Anemoia 핵심 비교',
    drawerPoints: [
      { text: 'Nostalgia는 직접 경험한 세대가 자전적 기억을 통해 안식과 위로를 얻는 심리다.', refIds: [12, 14] },
      { text: 'Anemoia는 비경험 세대가 호기심과 힙함으로 과거 시공간을 탐색하는 팝컬처 소비다.', refIds: [15, 16] },
      { text: '같은 싸이월드 감성도 써 본 사람에겐 Nostalgia, 안 써 본 사람에겐 Anemoia로 작동한다.', refIds: [15] },
    ],
  },
  {
    index: 8,
    chapter: 'a3',
    side: 'SIDE A',
    trackTag: 'SIDE A · 03',
    windowTitle: 'SIDE A · 03',
    routeHash: '#/beat/9',
    nowPlaying: 'SIDE A · 03  기억하는 Nostalgia, 상상하는 Anemoia',
    narrationLines: ["안식을 원한다면 '원형 그대로'를,", "재미를 원한다면 '현대적으로 재조합'한다."],
    visual: 'a3-design-split',
    drawerTitle: '수용 방식에 따른 디자인 분기',
    drawerPoints: [
      { text: 'Nostalgia 타겟에게는 원형을 유지하고 익숙한 메타포를 써서 학습 부담을 줄여야 한다.', refIds: [17] },
      { text: 'Anemoia 타겟에게는 키치와 위트로 현대적 재조합을 시도하되, 경험하지 못한 요소를 과장하면 어색해진다.', refIds: [17] },
      { text: '두 집단 모두에게 레트로를 강요하지 않고 켜고 끌 수 있는 통제권을 주는 것이 중요하다.', refIds: [18] },
    ],
  },

  // ─── A4 (Beats 9–11) ───
  {
    index: 9,
    chapter: 'a4',
    side: 'SIDE A',
    trackTag: 'SIDE A · 04',
    windowTitle: 'SIDE A · 04',
    routeHash: '#/beat/10',
    nowPlaying: 'SIDE A · 04  여섯 가지 힘이 이 흐름을 민다',
    narrationLines: ['이 흐름은 개인의', '취향만으로 생기지 않았다.'],
    visual: 'a4-bars-grow',
    drawerTitle: '구조적 변화 동인 개요',
    drawerPoints: [
      { text: '사회·기술·경제·환경·정책·문화 여섯 영역의 변화가 동시에 레트로 소비를 가속하고 있다.', refIds: [1, 10, 18] },
      { text: '디지털 피로와 AI 포화라는 기술 환경이 아날로그의 희소가치를 끌어올렸다.', refIds: [4, 8] },
      { text: '경제 불확실성과 지속가능성 관심 역시 중고·빈티지·장기 소유 문화를 뒷받침한다.', refIds: [5, 10] },
    ],
  },
  {
    index: 10,
    chapter: 'a4',
    side: 'SIDE A',
    trackTag: 'SIDE A · 04',
    windowTitle: 'SIDE A · 04',
    routeHash: '#/beat/11',
    nowPlaying: 'SIDE A · 04  여섯 가지 힘이 이 흐름을 민다',
    narrationLines: ['여섯 가지 변화가', '레트로를 밀어 올린다.'],
    visual: 'a4-bars-explore',
    drawerTitle: '6대 동인의 상호작용',
    drawerPoints: [
      { text: '사회·문화: 디지털 과의존 반작용과 자기표현·하위문화 소속감 욕구가 결합했다.', refIds: [1, 6, 16] },
      { text: '기술·정책: AI 무결점 이미지 범람과 2026.03 수업 중 스마트폰 금지 등 디지털 보호 논의가 오프라인 감각을 재조명했다.', refIds: [1, 8] },
      { text: '경제·환경: 저성장기 정서적 위안 소비와 리세일·순환 패션 확산이 맞물렸다.', refIds: [5, 10] },
    ],
  },
  {
    index: 11,
    chapter: 'a4',
    side: 'SIDE A',
    trackTag: 'SIDE A · 04',
    windowTitle: 'SIDE A · 04',
    routeHash: '#/beat/12',
    nowPlaying: 'SIDE A · 04  여섯 가지 힘이 이 흐름을 민다',
    narrationLines: ['하지만 세 가지 한계도', '분명히 존재한다.'],
    visual: 'a4-limits-fade',
    drawerTitle: '확산의 한계와 보완 방향',
    drawerPoints: [
      { text: '상업화: 반복되는 레트로 연출은 소비 피로감을 키운다.', refIds: [17] },
      { text: '기술적 재현: AI 필터 남발은 인위적인 레트로와 진정성 결여를 낳는다.', refIds: [4] },
      { text: '경제적 제약: 고가의 아날로그 소비는 접근성의 한계를 만든다.', refIds: [21] },
    ],
  },

  // ─── THE TURN & SIDE B COVER (Beats 12–13) ───
  {
    index: 12,
    chapter: 'flip',
    side: 'FLIP',
    trackTag: 'BATTERY 1%',
    windowTitle: 'SIDE A END',
    routeHash: '#/beat/13',
    nowPlaying: 'SIDE A END · BATTERY 1%',
    narrationLines: ['화면 밖으로.'],
    visual: 'flip-end-a',
    drawerTitle: '화면 안에서 물리적 오브젝트로',
    drawerPoints: [
      { text: 'SIDE A에서 사람들이 완벽한 디지털 화면에 지쳐 불완전한 아날로그를 찾는 이유를 확인했다.', refIds: [1, 12] },
      { text: '이제 화면이 꺼지고, SIDE B에서는 물리적 오브젝트로 언제·어떻게 레트로를 디자인할지 제안한다.', refIds: [21, 22] },
      { text: '버튼을 누르거나 Enter / Space 키로 SIDE B로 넘어가 보세요.' },
    ],
  },
  {
    index: 13,
    chapter: 'flip',
    side: 'SIDE B',
    trackTag: 'SIDE B · COVER',
    windowTitle: 'Retro Report — SIDE B',
    routeHash: '#/side-b',
    nowPlaying: 'SIDE B · 4 TRACKS',
    narrationLines: ['레트로를 언제,', '어떻게 디자인에 쓸까?'],
    visual: 'flip-to-b',
    drawerTitle: 'SIDE B 플레이리스트',
    drawerPoints: [
      { text: '트랙 1에서 세 가지 질문으로 레트로 적용 적합도를 먼저 판별한다.', refIds: [21, 22] },
      { text: '트랙 2에서 3가지 레트로 UX 인사이트를 하나씩 직접 만져 보고, 트랙 3에서 ON/OFF와 UX 안전장치를 실험한다.' },
      { text: '마지막 트랙 4에서 당신의 실제 체험 기록이 인쇄된 영수증과 최종 결론을 확인한다.' },
    ],
  },

  // ─── TRACK 1: FIT CHECKER (Beat 14) ───
  {
    index: 14,
    chapter: 'track-1',
    side: 'SIDE B',
    trackTag: 'TRACK 01',
    windowTitle: 'TRACK 1 · Fit Checker',
    routeHash: '#/side-b/1',
    nowPlaying: 'TRACK 01 · Fit Checker',
    narrationLines: ['세 가지 질문으로', '적합도를 먼저 판별하자.'],
    visual: 'b1-console',
    drawerTitle: 'Retro Fit Checker 판단 기준',
    drawerPoints: [
      { text: '레트로 스타일은 개성과 재미를 주지만 실용성과 편리함에는 한계가 있다.', refIds: [21, 22] },
      { text: '과업 성격(효율 vs 경험), 긴급성·위험도(자주 vs 거의 없음), 사용 빈도(매일 vs 가끔)를 본다.' },
      { text: '본 판단 기준은 선행연구에 기반한 연구팀의 제안이며, 실무에서의 추가 검증이 필요하다.' },
    ],
  },

  // ─── TRACK 2: 3가지 인사이트 (Beats 15–17) ───
  {
    index: 15,
    chapter: 'track-2',
    side: 'SIDE B',
    trackTag: 'TRACK 2-1',
    windowTitle: 'TRACK 2-1 · Tangible Engagement',
    routeHash: '#/side-b/2-1',
    nowPlaying: 'TRACK 2-1 · Tangible Engagement',
    narrationLines: ['2-1. Tangible Engagement', '돌리고 누르는 손끝의 감각.'],
    visual: 'b2-dial',
    drawerTitle: '인사이트 2-1 · Tangible Engagement',
    drawerPoints: [
      { text: 'AI가 만든 매끈한 완벽함이 가짜처럼 느껴질 때 물리적 저항감과 클릭감이 실재감을 회복한다.', refIds: [4, 11] },
      { text: '기록·창작·탐색 조작에 가장 적합하며, 마우스와 키보드·숫자 입력 대안을 함께 둔다.' },
      { text: '이 사이트의 클릭 휠과 다이얼 자체가 Tangible Engagement의 적용 예시다.' },
    ],
  },
  {
    index: 16,
    chapter: 'track-2',
    side: 'SIDE B',
    trackTag: 'TRACK 2-2',
    windowTitle: 'TRACK 2-2 · Meaningful Process',
    routeHash: '#/side-b/2-2',
    nowPlaying: 'TRACK 2-2 · Meaningful Process',
    narrationLines: ['2-2. Meaningful Process', '기다림을 즐기되 건너뛸 수 있게.'],
    visual: 'b2-polaroid-wait',
    drawerTitle: '인사이트 2-2 · Meaningful Process',
    drawerPoints: [
      { text: '즉각적인 피드 과부하 대신 현상·전환 같은 짧은 리추얼이 기대감과 통제감을 되살린다.', refIds: [1, 18] },
      { text: '급하지 않은 소통·회상·수집 과업에 적합하며, 반복 사용 시 지루하지 않게 3초 이내로 설계한다.' },
      { text: '언제든 즉시 결과를 볼 수 있는 건너뛰기(바로 보기) 버튼을 반드시 함께 제공해야 한다.' },
    ],
  },
  {
    index: 17,
    chapter: 'track-2',
    side: 'SIDE B',
    trackTag: 'TRACK 2-3',
    windowTitle: 'TRACK 2-3 · Analog-inspired Aesthetics',
    routeHash: '#/side-b/2-3',
    nowPlaying: 'TRACK 2-3 · Analog-inspired Aesthetics',
    narrationLines: ['2-3. Analog-inspired Aesthetics', '질감은 조절하고 글자는 선명하게.'],
    visual: 'b2-grain-slider',
    drawerTitle: '인사이트 2-3 · Analog-inspired Aesthetics',
    drawerPoints: [
      { text: '획일화된 미학과 인상 관리 피로 속에서 거친 질감과 색감은 나만의 개성을 표현하는 수단이 된다.', refIds: [6, 10] },
      { text: '프로필·사진·꾸미기 영역에 적합하며, 사용자가 직접 강도를 조절하거나 기본으로 되돌릴 수 있어야 한다.' },
      { text: '배경 팔레트가 바뀌어도 본문 텍스트의 대비는 항상 4.5:1 이상으로 자동 보정한다.' },
    ],
  },

  // ─── TRACK 3: 켜야 할 때, 끄야 할 때 (Beats 18–19) ───
  {
    index: 18,
    chapter: 'track-3',
    side: 'SIDE B',
    trackTag: 'TRACK 3-1',
    windowTitle: 'TRACK 3-1 · RETRO ON / OFF',
    routeHash: '#/side-b/3',
    nowPlaying: 'TRACK 3-1 · RETRO ON / OFF',
    narrationLines: ['켜야 할 때, 끄야 할 때', '실제 서비스에서 직접 비교하자.'],
    visual: 'b3-phone-demo',
    drawerTitle: '3가지 시나리오 직접 비교 실험',
    drawerPoints: [
      { text: '음악 앱(권장), 다이어리 앱(부분 적용), 카드 결제 비밀번호 6자리(비권장) 세 과업을 직접 체험한다.' },
      { text: '폰 옆 물리 스위치로 RETRO OFF / ON을 전환하며 걸린 시간과 느낌을 비교할 수 있다.', refIds: [21, 22] },
      { text: '같은 레트로라도 여유로운 순간엔 즐거움이, 빠르고 정확해야 하는 순간엔 방해가 된다.' },
    ],
  },
  {
    index: 19,
    chapter: 'track-3',
    side: 'SIDE B',
    trackTag: 'TRACK 3-2',
    windowTitle: 'TRACK 3-2 · UX 안전장치',
    routeHash: '#/side-b/3-2',
    nowPlaying: 'TRACK 3-2 · UX 안전장치',
    narrationLines: ['레트로 경험 속에서도 현대 UX의', '핵심 가치는 유지되어야 한다.'],
    visual: 'b3-breakers',
    drawerTitle: 'Modern UX Foundation 5대 안전장치',
    drawerPoints: [
      { text: '사용성·접근성·명확성·통제권·안정성 중 하나라도 무너지면 레트로는 불편한 장벽이 된다.', refIds: [21, 22] },
      { text: 'RETRO LEVEL 레버를 안전선(60) 위로 올려 어떤 문제가 생기는지 확인하고, UX 안전장치 ON으로 복구해 보세요.' },
      { text: '레트로는 과거 UI의 전체 복제가 아니라 현대적 UX 기반 위에 얹는 선택적 경험 레이어다.' },
    ],
  },

  // ─── TRACK 4: MERGED ENDING + REAL RECEIPT PRINTER (Beat 20) ───
  {
    index: 20,
    chapter: 'track-4',
    side: 'SIDE B',
    trackTag: 'TRACK 04',
    windowTitle: 'TRACK 4 · 영수증 · 결론',
    routeHash: '#/side-b/4',
    nowPlaying: 'TRACK 04 · YOUR RETRO RECEIPT',
    narrationLines: ['전체 모방이 아니라,', '완벽하지 않아서, 더 오래 기억에 남는다.'],
    visual: 'b4-receipt',
    drawerTitle: '최종 결론 및 서지 정보',
    drawerPoints: [
      { text: '제목: 불완전함 속에서 발견하는 진정성, 레트로 (RETRO TREND 2026).' },
      { text: '작성자: 유혜진 · 유슈 · 왕유셩 (발행연도 2026년).' },
      { text: '현대 UX의 명확한 기반 위에서 경험이 의미 있는 순간에만 선택적으로 레트로를 켜는 것이 핵심이다.', refIds: [4, 18, 21, 22] },
    ],
  },
];

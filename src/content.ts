export interface ChapterNavItem {
  id: string;
  number: string;
  shortTitle: string;
  fullTitle: string;
  summary: string;
  isCentral?: boolean;
  isPartTwo?: boolean;
}

export const CHAPTERS: ChapterNavItem[] = [
  {
    id: 'ch-01',
    number: '01',
    shortTitle: '개념 정의',
    fullTitle: '개념의 고도화: 우리가 정의하는 레트로',
    summary: '단순한 추억 회상(Retrospect)을 넘어 물리적 조작성·과정적 탐색·불완전한 미학을 능동적으로 재해석하는 패러다임.',
  },
  {
    id: 'ch-02',
    number: '02',
    shortTitle: '대표 사례',
    fullTitle: '대표 사례 분석',
    summary: 'TikTok #2026isTheNew2016부터 구형 아이폰, 디카, KiiiKiii, 빈티지 패션, Liquid Glass UI까지 6가지 현상 분석.',
  },
  {
    id: 'ch-03',
    number: '03',
    shortTitle: '거시·미시 배경',
    fullTitle: '거시·미시 배경',
    summary: '디지털 과부하·불확실성 증대라는 거시적 요인과 정서 조절·아날로그 실천이라는 미시적 심리 기제 탐색.',
  },
  {
    id: 'ch-04',
    number: '04',
    shortTitle: 'Nostalgia vs Anemoia (★)',
    fullTitle: 'Nostalgia vs Anemoia',
    summary: '직접 경험의 향수(Nostalgia)와 경험해본 적 없는 시대에 대한 그리움(Anemoia)을 분류·현상·비교하는 핵심 장.',
    isCentral: true,
  },
  {
    id: 'ch-05',
    number: '05',
    shortTitle: '수용 프레임워크',
    fullTitle: '수용 프레임워크',
    summary: '레트로 트렌드 수용 단계와 사용자 유형 프레임워크 (Part 2에서 업데이트 예정).',
    isPartTwo: true,
  },
  {
    id: 'ch-06',
    number: '06',
    shortTitle: '트렌드 업데이트',
    fullTitle: '트렌드 업데이트',
    summary: '2026년 최신 레트로 시그널 및 시장 동향 업데이트 (Part 2에서 업데이트 예정).',
    isPartTwo: true,
  },
  {
    id: 'ch-07',
    number: '07',
    shortTitle: '변화 동인',
    fullTitle: '변화 동인',
    summary: '레트로 소비를 가속하는 사회·기술·문화적 변화 동인 분석 (Part 2에서 업데이트 예정).',
    isPartTwo: true,
  },
  {
    id: 'ch-08',
    number: '08',
    shortTitle: '레트로 UX 디자인 인사이트',
    fullTitle: '레트로 UX 디자인 인사이트',
    summary: 'Tactile Feedback · Meaningful Process · Aesthetic Personalization 3가지 인사이트와 컬러 팔레트 (Part 2에서 업데이트 예정).',
    isPartTwo: true,
  },
  {
    id: 'ch-09',
    number: '09',
    shortTitle: '결론',
    fullTitle: '결론',
    summary: '전체 모방이 아닌 선택적인 레트로 인터랙션 — 연구 종합 결론 (Part 2에서 업데이트 예정).',
    isPartTwo: true,
  },
  {
    id: 'ch-10',
    number: '10',
    shortTitle: '참고문헌',
    fullTitle: '참고문헌',
    summary: '본 리서치 보고서에 인용된 전체 학술 논문 및 기사 목록 (Part 2에서 업데이트 예정).',
    isPartTwo: true,
  },
];

export const COVER_CONTENT = {
  label: 'DESIGN TREND 2026 · 발행일: 2026. 10. 26',
  headline: "왜 완벽한 디지털 시대에 '빛바랜 아날로그'를 찾을까?",
  sub: '레트로 트렌드 리서치 보고서',
  lead: '디지털 환경의 편리함과 초연결성, 자동화에서 벗어나 과거의 물리적 조작성, 불완전한 미학을 재해석하는 문화적·소비적 현상',
  authors: '작성자 | 유혜진, 유슈, 왕유셩',
  keywords: '핵심 키워드 | #RetroTrend #Anemoia #PostDigital #TactileRitual',
  skipCrt: '건너뛰기',
  powerPrompt: '전원 버튼을 눌러 보고서 열기 (Enter)',
  replayCrt: 'CRT 오프닝 다시 보기',
};

export const DEFINITION_CONTENT = {
  chapterNum: '01 / 10',
  headline: '개념의 고도화: 우리가 정의하는 레트로',
  dictionaryLabel: '사전적 정의',
  dictionaryText:
    "레트로(Retro)의 사전적 의미는 회상, 회고, 추억을 뜻하는 영어 'Retrospect'의 줄임말로, 과거로 거슬러 올라간다는 뜻의 '복고'를 상징한다.",
  redefinitionLabel: "개념 재정의 — 단순한 추억 회상을 넘어선 '과거의 것을 재해석'",
  redefinitionText:
    '과거로 거슬러 올라가는 복고(Retrospect)를 넘어, 디지털 환경의 극단적 편리함과 AI 알고리즘에서 벗어나 과거의 물리적 조작성, 과정의 경험, 그리고 불완전한 미학을 능동적으로 선택하고 재해석하는 문화·소비 패러다임이다.',
  cards: [
    {
      id: 'tactile',
      code: 'CARD 01',
      frontTitle: '물리적 조작성 (Tactile)',
      frontEn: 'TACTILE INTERACTION',
      backText: '다이얼을 돌리고 셔터를 누르는 손끝의 감각적 반작용',
    },
    {
      id: 'process',
      code: 'CARD 02',
      frontTitle: '과정적 탐색 (Process)',
      frontEn: 'MEANINGFUL PROCESS',
      backText: '즉각적 결과 대신 결과를 기다리고 발견해 나가는 재미',
    },
    {
      id: 'imperfect',
      code: 'CARD 03',
      frontTitle: '불완전한 미학 (Imperfect)',
      frontEn: 'EXPRESSIVE AESTHETICS',
      backText: '노이즈, 뭉개짐, 빛 번짐이 만들어내는 나만의 개성',
    },
  ],
  pullQuote:
    '"매끈하고 완벽한 고화질은 가짜처럼 느껴진다. 손 끝으로 느껴지는 물리적 감촉과 불편함이 정통성의 증표가 되었다."',
  source: '김동훈. (1998). 세기말 Retro 현상을 대변하는 복고주의. 마케팅, 86-91.',
};

export interface CaseMetric {
  label: string;
  valuePrefix?: string;
  valueNumber: number;
  valueSuffix?: string;
  note?: string;
}

export interface CaseStudyItem {
  id: string;
  caseNumber: string;
  shortLabel: string;
  title: string;
  imageCaption: string;
  metrics?: CaseMetric[];
  highlights?: { heading: string; text: string }[];
  bodyIntro?: string;
  comparison?: {
    pastLabel: string;
    pastText: string;
    nowLabel: string;
    nowText: string;
  };
  designElements?: string;
  psychology?: string;
  extraNote?: { heading: string; text: string };
  source?: string;
  miniInteraction?: 'past-now-slider' | 'aero-button';
}

export const CASES_CONTENT = {
  chapterNum: '02 / 10',
  headline: '대표 사례 분석',
  intro:
    '소셜 미디어, 하드웨어 카메라, 구형 스마트폰, 엔터테인먼트, 빈티지 패션, 그리고 최신 OS UI에 이르기까지 6개의 대표 사례를 통해 레트로 트렌드의 구체적 양상과 심리적 기제를 분석한다.',
  cases: [
    {
      id: 'case-01',
      caseNumber: 'CASE 01',
      shortLabel: '#2026isTheNew2016',
      title: 'CASE 01 — 디지털 틱톡 되감기: #2026isTheNew2016',
      imageCaption: '[이미지: TikTok #2026isTheNew2016 핑크 필터 및 4:3 셀피 프레임 사례]',
      metrics: [
        {
          label: "TikTok '2016' 검색량",
          valuePrefix: '+',
          valueNumber: 452,
          valueSuffix: '%',
          note: '전년 대비 급증, 2026년 1월 기준',
        },
        {
          label: "TikTok '2016' 필터 영상 수",
          valueNumber: 5500,
          valueSuffix: '만+',
        },
        {
          label: "Spotify '2016' 스트리밍",
          valuePrefix: '+',
          valueNumber: 71,
          valueSuffix: '%',
        },
        {
          label: '봄버 재킷 검색량',
          valuePrefix: '+',
          valueNumber: 612,
          valueSuffix: '%',
          note: '2016 패션 트렌드의 상징',
        },
      ],
      designElements: '흐릿한 사진, 핑크 필터, 입자가 거친 디지털 노이즈, 4:3 비율의 셀피 프레임.',
      psychology:
        "생성형 AI와 숏폼 알고리즘이 피드를 완전 지배하기 직전, '피로도가 덜했던 개인적 SNS 시절'로 피신하고자 하는 Z세대의 심리적 도피 욕구 반영.",
      source: '박주범, 〈틱톡·인스타가 과거로 되감긴 이유〉, 《더피알》, 2026.01.19.',
    },
    {
      id: 'case-02',
      caseNumber: 'CASE 02',
      shortLabel: '의도적 스펙 하향',
      title: 'CASE 02 — 의도적 스펙 하향: 불완전한 새 카메라',
      imageCaption: '[이미지: 후지필름 인스탁스 Mini Evo Cinema / 라이카 M11·리코 GR IIIx HDF 카메라 실물]',
      metrics: [
        {
          label: '글로벌 콤팩트 카메라 판매량 증가율',
          valuePrefix: '+',
          valueNumber: 30,
          valueSuffix: '%',
          note: '전년 대비 상승',
        },
      ],
      highlights: [
        {
          heading: 'Fujifilm Instax Mini Evo Cinema',
          text: '8mm Super 8 영화 카메라 외형과 조작 다이얼을 재현한 디지털 디카.',
        },
        {
          heading: 'Leica / Ricoh M11 / GR IIIx HDF',
          text: '컬러 필터를 제거하여 흑백 전용으로 만들거나 확산 필터로 빛 번짐 유도.',
        },
      ],
      designElements:
        '아날로그 셔터음, 돌리는 다이얼의 묵직한 클릭감(Tactile feedback), 즉각적인 확인 불가능성.',
      psychology:
        'AI가 초고화질의 완벽한 이미지를 1초 만에 만들어내는 시대가 되면서, 역설적으로 "완벽한 고화질 사진은 가짜처럼 느껴진다"는 정서가 형성되었다. 노이즈와 불완전함이 정통성(Authenticity)의 증표가 됨.',
      source: 'Coleman, T. (2026). CIPA 2025 numbers confirm a 30% rise in compact camera shipments year-on-year. TechRadar.',
    },
    {
      id: 'case-03',
      caseNumber: 'CASE 03',
      shortLabel: '구형 아이폰',
      title: 'CASE 03 — 구형 아이폰: Old Tech의 개성적 재발견 (5s · 6s · SE)',
      imageCaption: '[이미지: iPhone 5s · 6s · SE 촬영 결과물과 최신 스마트폰 AI HDR 보정 비교]',
      bodyIntro:
        '최신 프리미엄 스마트폰을 보유한 유저들이 사진 및 영상 촬영 전용 보조 기기로 10여 년 전 구형 아이폰을 중고 시장에서 구매하여 휴대하는 현상이 확산됨.',
      comparison: {
        pastLabel: 'PAST (과거의 관점) — 더 높은 화소 경쟁',
        pastText: '선명한 야간 모드, ultra-HD 초고화질을 위해 끊임없이 최신 프리미엄 기기로 교체.',
        nowLabel: 'NOW (현재의 대반전) — 독특한 뭉개짐 & 색감',
        nowText: "iPhone 5s, 6s의 낮게 뭉개지는 화질, 쿨톤/웜톤 렌즈 플레어를 '독창적 필터'로 소비.",
      },
      extraNote: {
        heading: 'AI HDR 보정에 대한 피로감',
        text: '최신 스마트폰이 자동으로 명암과 밝기를 일괄 보정해버리는 AI HDR 기능에 거부감을 느끼고, 광학적 한계가 만드는 예기치 못한 미적 스타일을 주도적으로 선택함.',
      },
      miniInteraction: 'past-now-slider',
    },
    {
      id: 'case-04',
      caseNumber: 'CASE 04',
      shortLabel: 'KiiiKiii & 초기 웹',
      title: 'CASE 04 — KiiiKiii: Y2K 및 초기 웹 미학의 재해석',
      imageCaption: '[이미지: KiiiKiii Y2K 초기 웹·싸이월드 감성 픽셀 그래픽 및 비주얼 컨셉]',
      highlights: [
        {
          heading: '엔터테인먼트 컨셉 혁신',
          text: '1990년대 후반 Y2K 감성과 2000년대 초기 개인 홈페이지(싸이월드), 저해상도 픽셀 아트를 조합하여 Z세대의 폭발적 유대감 형성.',
        },
      ],
      comparison: {
        pastLabel: 'Aespa 초기 비주얼',
        pastText: '정교하고 차가운 3D 가상 세계관 및 퓨처리즘(Futurism)',
        nowLabel: 'KiiiKiii 비주얼',
        nowText: '손으로 그린 듯한 삐뚤빼뚤한 그래픽, B급 감성의 키치(Kitsch)함, 친근하고 따뜻한 복고 요소.',
      },
      extraNote: {
        heading: '산업적 시사점',
        text: '완벽하게 기획된 아티스트 컨셉보다, 덜 다듬어지고 소비자가 쉽게 패러디할 수 있는 레트로 미학이 Z세대와의 친밀한 유대감 형성에 훨씬 유리함을 증명함.',
      },
      source: '장유진. (2026. 8. 17). [Opinion] 2026 is the new 2016?. 아트인사이트.',
    },
    {
      id: 'case-05',
      caseNumber: 'CASE 05',
      shortLabel: '빈티지 패션 소비',
      title: 'CASE 05 — 헌 옷에서 취향으로: 빈티지 패션 소비',
      imageCaption: '[이미지: 동묘 구제 시장 및 빈티지숍 디자이너 아카이브 의류 스타일링]',
      bodyIntro:
        '중고의류 소비의 대중화: 아이돌 CORTIS 등 트렌드 리더들이 동묘 구제 시장이나 빈티지숍에서 구한 구형 디자이너 의류를 착용하면서, 중고 의류 소비가 대중화되었다.',
      comparison: {
        pastLabel: 'PAST — 대체품',
        pastText: '예산이 부족해서 선택하는 저렴한 대체품에 불과했음.',
        nowLabel: 'NOW — 취향의 자원',
        nowText: '오랜 세월의 세월감, 희소성, 스토리를 통해 타인과 나를 차별화하는 고급 취향 자원.',
      },
      psychology:
        "SPA 브랜드의 패스트패션이 가져온 획일화에 대한 반발이자, 나만의 희귀한 아이템을 발굴해내는 '보물찾기(Treasure hunting)'의 재미 소환.",
      source: 'ThredUp, & GlobalData. (2026). 2026 Resale Report.',
    },
    {
      id: 'case-06',
      caseNumber: 'CASE 06',
      shortLabel: 'Frutiger Aero → Liquid Glass',
      title: 'CASE 06 — Retro UI/UX: Frutiger Aero에서 Liquid Glass로',
      imageCaption: '[이미지: Frutiger Aero 입체 UI와 Apple iOS 26 Liquid Glass 인터페이스 비교]',
      bodyIntro:
        'Apple iOS 26의 Liquid Glass 도입. 차갑고 평면적인 플랫 디자인에서 입체적 촉각 인터페이스 및 유체 질감으로 회귀.',
      designElements: '빛 반사 디테일, 3D 반투명 유리 레이어, 묵직한 눌림 반응',
      psychology:
        '단순화에 치중했던 차갑고 평면적인 플랫 디자인에 시각적 지루함을 느낀 사용자들에게, "알고리즘과 둠스크롤링이 존재하지 않던 스크린 초창기의 순수함과 풍부한 촉각적 즐거움"을 복원해주는 역할을 한다.',
      source:
        'Richards, D. (2025, November 12). The return of Skeuomorphism: How Frutiger Aero and Liquid Glass are redefining modern UI. UX Collective.',
      miniInteraction: 'aero-button',
    },
  ] as CaseStudyItem[],
};

export interface DesktopFolderItem {
  id: string;
  folderName: string;
  category: '거시적 배경' | '미시적 배경' | 'Nostalgia의 심리적 기능';
  windowTitle: string;
  subtitle?: string;
  paragraphs: string[];
  citations?: string[];
  takeaway?: string;
  functionsList?: { num: string; title: string; desc: string }[];
  defaultPos: { x: number; y: number };
}

export const BACKGROUND_CONTENT = {
  chapterNum: '03 / 10',
  headline: '거시·미시 배경',
  macroHeader: '거시적 배경: 왜 지금 과거로 끌리는가?',
  microHeader: '미시적 배경: 디지털 과부화, 심리적 정서 조절, 그리고 아날로그 실천',
  nostalgiaFuncHeader:
    'Nostalgia의 심리적 기능 — "Nostalgia는 부정적 상태를 조절하는 homeostatic(항상성) 반응이다" (Wildschut & Sedikides, 2022)',
  folders: [
    {
      id: 'macro-01',
      folderName: '거시요인_01',
      category: '거시적 배경',
      windowTitle: "거시 요인 01 — 디지털 과부하 & '알고리즘 및 AI'에 대한 반작용",
      paragraphs: [
        '과학기술정보통신부 조사(2026)에 따르면 10대의 43.0%, 20~30대의 29.5%가 스마트폰 과의존 위험군에 속하며, 동영상 이용자의 91.7%가 숏폼을 이용한다. 초연결 환경 속 끊임없는 알림과 숏폼 도파민은 뇌 피로(Brain Fatigue)를 가중시켰다.',
        "AI가 1초 만에 무결점의 고화질 이미지와 완벽한 글을 만들어내면서, 역설적으로 최첨단 Seamlessness이 '가짜'나 '공장형 콘텐츠'로 인식되기 시작했다.",
      ],
      citations: [
        'Liu & He (2021): 정보 과부하(Information Overload)와 사회적 비교 스트레스가 청년층의 미디어 피로(Social Media Fatigue)와 중단 행동(Discontinuance)을 유발함을 실증함.',
        'Fu et al. (2020): 미디어 과부하로 인한 정신적 고갈(Exhaustion)이 디지털 서비스 이탈 행동의 직접 원인이 됨을 규명함.',
      ],
      defaultPos: { x: 24, y: 20 },
    },
    {
      id: 'macro-02',
      folderName: '거시요인_02',
      category: '거시적 배경',
      windowTitle: '거시 요인 02 — 불확실성 증대 & 보상적 통제감 회귀',
      paragraphs: [
        '경제 불안과 미래 무력감: 경기 침체 및 사회적 불확실성이 가중될 때, 개인은 예측할 수 없는 미래 대신 이미 검증되고 안정적이었던 과거의 자산을 찾는다.',
        "인상 관리 스트레스: SNS에서 타인의 시선을 의식하며 자신을 포장해야 하는 '상상된 관객(Imagined Audience)' 스트레스가 소비자를 가식 없는 과거로 회귀하게 만든다.",
      ],
      citations: [
        'Bi et al. (2024): 무력감(Powerlessness)을 느낄 때 인간은 본능적으로 노스탤직 제품을 소비함으로써 심리적 통제감(Sense of Control)을 회복한다고 밝힘.',
        'Sun et al. (2025): SNS 내 상상된 관객(Imagined Audience)의 압박이 증가할수록 자기 연출 피로도가 극대화되어 아날로그적 매체로 피신하게 됨을 검증함.',
      ],
      defaultPos: { x: 72, y: 54 },
    },
    {
      id: 'micro-01',
      folderName: '미시_01',
      category: '미시적 배경',
      windowTitle: '01. Digital Overload — 정보 과부하와 소셜 미디어 피로',
      paragraphs: [
        '18–35세 청년층은 정보·사회적 과부하와 타인과의 비교, 인상 관리 압박으로 SNS 피로와 심리적 소진을 겪으며 플랫폼 이탈을 시도하는 것으로 드러남(Liu & He, 2021; J. Sun et al., 2025; Fu et al., 2020). 그러나 이탈 후 오프라인 활동 유지는 지속되기 어렵고, 접속 시의 불안과 끊었을 때의 소외감(FOMO) 사이에서 갈등함(Dias et al., 2023; Nguyen, 2023). 이에 따라 Z세대를 중심으로 알고리즘 기반 기억 대신 직접 손으로 만질 수 있는 실체적인 기억을 선호하는 경향이 강화되고 있음(Joanroy et al., 2025).',
      ],
      takeaway:
        '→ 디지털 연결로 인한 심리적 소진과 이탈의 한계 속에서, 청년층은 실체적 기억을 갖기 위한 대체재를 필요로 함.',
      defaultPos: { x: 110, y: 36 },
    },
    {
      id: 'micro-02',
      folderName: '미시_02',
      category: '미시적 배경',
      windowTitle: '02. Imagined Audience — 심리적 정서 조절 기제로서의 노스탤지어',
      paragraphs: [
        '노스탤지어는 부정적 기분과 외로움에 대응하는 심리적 항상성 기제로 작용한다고 설명함(Wildschut & Sedikides, 2022). 자존감과 긍정적 정서를 증진하며, 삶의 의미가 위협받을 때 이를 회복시킴(Wildschut et al., 2006; Routledge et al., 2011). 또한 과거와 현재의 자아를 연결하고 대인관계적 유대감을 높여 사회적 자신감과 미래를 향한 동기를 복원하는 것으로 드러남(Sedikides et al., 2015; FioRito & Routledge, 2020).',
      ],
      takeaway:
        '→ 노스탤지어는 과거 회상을 넘어 심리적 불안을 완화하고 삶의 의미와 사회적 연결감을 회복하는 정서 조절 장치임.',
      defaultPos: { x: 48, y: 82 },
    },
    {
      id: 'micro-03',
      folderName: '미시_03',
      category: '미시적 배경',
      windowTitle: '03. Nostalgic Consumption — 스트레스 반응 및 불안정성과 노스탤직 제품 선택',
      paragraphs: [
        '소속 욕구 고조, 무력감, 불확실성, 질병이나 사회적 단절에 대한 위협감은 노스탤직 제품 및 서비스 선호로 이어짐(Loveland et al., 2010; Bi et al., 2023; Chark, 2022). 특히 졸업·취업·은퇴 등 생애주기적 전환기나 학기 말과 같은 시간적 경계선에서 정서적 안정을 얻기 위한 Nostalgic 구매 의도가 크게 증가한다고 드러남(Song et al., 2024; Yao et al., 2025).',
      ],
      takeaway:
        '→ 소비자는 환경적 불확실성과 생애 전환기의 스트레스에 대응해 정서적 안정을 줄 수 있는 노스탤직 제품을 선택함.',
      defaultPos: { x: 92, y: 74 },
    },
    {
      id: 'micro-04',
      folderName: '미시_04',
      category: '미시적 배경',
      windowTitle: '04. Analog Practice — 레트로·아날로그 실천을 통한 주체성 및 기억의 재구성',
      paragraphs: [
        "레트로와 빈티지 등은 '진정성'이라는 가치를 공유하며, 진정성이 위협받을 때 어린 시절과 연결된 아날로그 선호가 급증함(Dam et al., 2024; Lasaleta & Loveland, 2019). 종이 노트, 필름 카메라, 바이닐 등 아날로그 매체는 디지털 감시로부터의 탈출, 몰입형 여가, 주체성 회복을 제공함(Humayun & Belk, 2020; Beverland et al., 2024). 청년층에게 아날로그 사진은 차별화된 자기표현이자 마인드풀니스, 스트레스 완화, 공동체 경험을 제공하는 깊은 노스탤지어 소비로 기능함(Zhong & Wu, 2023; Zhu, 2025).",
      ],
      takeaway:
        '→ 아날로그 실천은 디지털 피로 속에서 진정성과 주체성을 회복하고 자신만의 기억을 선명히 다듬는 행위임.',
      defaultPos: { x: 64, y: 40 },
    },
    {
      id: 'nostalgia-func',
      folderName: 'Nostalgia의_기능',
      category: 'Nostalgia의 심리적 기능',
      windowTitle: 'Nostalgia의 심리적 기능 (Wildschut & Sedikides, 2022)',
      subtitle: '"Nostalgia는 부정적 상태를 조절하는 homeostatic(항상성) 반응이다" (Wildschut & Sedikides, 2022)',
      paragraphs: [],
      functionsList: [
        {
          num: '01',
          title: 'Belonging (소속감 회복)',
          desc: '외로움과 부정적 기분이 nostalgia를 유발하고, nostalgia는 사회적 유대감을 회복시킴 (Wildschut et al., 2006 / Abeyta et al., 2020)',
        },
        {
          num: '02',
          title: 'Meaning (존재론적 의미)',
          desc: '삶의 의미가 위협받을 때 nostalgia가 의미를 회복하는 existential resource로 작용함 (Routledge et al., 2011)',
        },
        {
          num: '03',
          title: 'Self-continuity (자아 연속성)',
          desc: '과거의 나와 현재의 나를 연결해 identity의 연속성을 회복시킴 (Sedikides et al., 2015, 2016)',
        },
        {
          num: '04',
          title: 'Uncertainty (불확실성 감소)',
          desc: '무력감을 느낄 때 nostalgic 제품 선호가 높아지며, 이를 매개체로 불확실성을 감소시킨다고 여김 (Bi et al., 2024)',
        },
      ],
      takeaway:
        'Key Takeaway: Nostalgia는 단순한 과거 도피가 아니라 현재를 버티고 미래로 나아가게 하는 심리적 자원',
      defaultPos: { x: 36, y: 60 },
    },
  ] as DesktopFolderItem[],
};

export interface RetroSortObject {
  id: string;
  label: string;
  eraHint: string;
}

export const NOSTALGIA_ANEMOIA_CONTENT = {
  chapterNum: '04 / 10',
  headline: 'Nostalgia vs Anemoia',
  subtitle: 'Time Capsule Sorter — 기억하는 레트로와 발견하는 레트로',
  steps: [
    { num: 1, label: 'STEP 1 / 3 · 분류하기', principle: 'Tactile Feedback' },
    { num: 2, label: 'STEP 2 / 3 · 현상하기', principle: 'Meaningful Process' },
    { num: 3, label: 'STEP 3 / 3 · 비교하기', principle: 'Aesthetic Personalization' },
  ],
  objects: [
    { id: 'lp', label: 'LP 레코드', eraHint: '1970s–80s' },
    { id: 'cassette', label: '카세트테이프', eraHint: '1980s–90s' },
    { id: 'crt', label: 'CRT 브라운관 TV', eraHint: '1980s–90s' },
    { id: 'folderphone', label: '폴더폰', eraHint: '2000s' },
    { id: 'mp3', label: 'MP3 플레이어', eraHint: '2000s' },
    { id: 'digicam', label: '디지털카메라(디카)', eraHint: '2000s' },
    { id: 'cyworld', label: '싸이월드 미니홈피', eraHint: '2000s' },
    { id: 'handheld', label: '휴대용 게임기', eraHint: '1990s–2000s' },
  ] as RetroSortObject[],
  boxes: {
    nostalgia: {
      prompt: '써 본 적 있어요 · 기억나요',
      label: 'NOSTALGIA',
      keyHint: '키보드 1',
    },
    anemoia: {
      prompt: '써 본 적 없어요 · 그래도 끌려요',
      label: 'ANEMOIA',
      keyHint: '키보드 2',
    },
  },
  polaroidReadings: {
    mostlyNostalgia: "당신에게 레트로는 '안식처'에 가깝습니다.",
    mostlyAnemoia: "당신에게 레트로는 '신선한 팝컬처'에 가깝습니다.",
    balanced: '당신은 기억하는 레트로와 발견하는 레트로를 모두 즐기고 있습니다.',
  },
  compareView: {
    nostalgiaCaption: '원형 유지, 정통 클래식 선호',
    anemoiaCaption: '키치, 위트, 현대적 재조합 및 혼합',
  },
  researchSectionTitle: 'Nostalgia 대신 Anemoia를 즐기는 Z세대',
  mediaReinterpretationTitle: '과거·아날로그 문화의 미디어 재해석 및 수용 심리',
  mediaReinterpretationItems: [
    {
      heading: '미디어와 타인을 통한 비경험 시대의 향수',
      text: '젊은 소비자들은 직접 살아보지 않은 시대를 미디어, 가족, 이상화를 통해 그리워함(Neave et al., 2026; Setiffi & Scotto, 2018).',
    },
    {
      heading: '어린 시절 기억과 디지털 플랫폼에서의 재창조',
      text: 'Z세대는 어린 시절 만화 캐릭터를 온라인 정체성으로 재창조함(Zhou, 2025).',
    },
    {
      heading: '아날로그 매체/트렌드의 의미 재생산',
      text: '필름 사진의 의미를 Bilibili 등에서 재생산하며(X.-Y. Sun, 2025), 로모그래피는 진정성과 상업성을 동시에 지님(Simunek, 2018).',
    },
    {
      heading: '하위문화와 현실 도피 동기',
      text: '드림코어, Y2K 유행은 어린 시절 기억, 현실 도피, 하위문화 소속감에서 기인함(Han, 2025).',
    },
  ],
  authenticityBrandTitle: '아네모이아의 진정성, 그리고 브랜드 및 상업적 효과',
  authenticityBrandItems: [
    {
      heading: 'Personal Nostalgia vs Anemoia',
      text: "Z세대는 개인적 경험 기반의 캐릭터를 선호하며, 경험해보지 못한 캐릭터는 '코스프레'처럼 어색하게 느끼기도 함(Jiang et al., 2021).",
    },
    {
      heading: '브랜드 태도에 미치는 영향',
      text: '개인적/역사적 노스탤지어 캐릭터 두 유형 모두 브랜드 태도를 높이는 효과가 있음(Jiang et al., 2023).',
    },
    {
      heading: '공간의 진정성과 아네모이아',
      text: '노스탤지어 테마 공간의 진정성은 대리 노스탤지어(아네모이아)를 자극하고 재방문 의도로 이어짐(n=554)(Gao & Jin, 2026).',
    },
  ],
  microPsychTitle: '미시적 심리: Nostalgia vs Anemoia',
  microPsychIntro: '레트로를 소비하는 심리적 루트는 세대의 직접 경험 유무에 따라 상이하게 작동함.',
  nostalgiaDef:
    '실제 자신의 어린 시절 경험에 기반한다. 후각, 촉각, 청각적 자극을 통해 자전적 기억이 소환되어 정서적 위로를 얻는다.',
  anemoiaDef:
    "Koenig(2021)이 명명한 개념으로, 학술적으로는 '역사적 향수(Historical Nostalgia)'(Stern, 1992)라 부른다. Z세대가 Y2K나 80년대 픽셀 아트를 향유하는 것은 과거의 복원이 아니라, 경험해보지 못한 시공간을 탐색하는 '신선한 팝컬처 소비'이다.",
  comparisonTableHeaders: ['비교 항목', 'Nostalgia', 'Anemoia'] as const,
  comparisonTableRows: [
    {
      criterion: '경험 여부 및 타겟',
      nostalgia: '직접 경험함 (30~50대 이상)',
      anemoia: '경험해본 적 없음 (10~20대 Z/Alpha)',
    },
    {
      criterion: '심리적 메커니즘',
      nostalgia: '자전적 기억 소환',
      anemoia: '판타지적 상상과 시공간 탐색',
    },
    {
      criterion: '핵심 정서',
      nostalgia: '안식, 위로, 그리움',
      anemoia: '호기심, 힙함, 신선한 팝컬처',
    },
    {
      criterion: '디자인 수용 방식',
      nostalgia: '원형 유지, 정통 클래식 선호',
      anemoia: '키치, 위트, 현대적 재조합 및 혼합',
    },
  ],
  academicSources:
    '학술적 출처: Chu & Downes (2000), Reid et al. (2015), Lasaleta & Loveland (2019), Koenig (2021), Stern (1992)',
  personalExperienceExample: {
    title: '개인의 경험에 따른 구분',
    nostalgiaCase: '2000년대 싸이월드를 사용했던 사람 (Nostalgia)',
    anemoiaCase: '싸이월드를 사용하지 않았지만 미니홈피 감성을 좋아하는 사람 (Anemoia)',
  },
};

export const PART_TWO_PLACEHOLDERS = [
  {
    id: 'ch-05',
    number: '05 / 10',
    title: '수용 프레임워크',
    componentHint: 'Framework',
  },
  {
    id: 'ch-06',
    number: '06 / 10',
    title: '트렌드 업데이트',
    componentHint: 'SignalsRadio',
  },
  {
    id: 'ch-07',
    number: '07 / 10',
    title: '변화 동인',
    componentHint: 'DriversMixer',
  },
  {
    id: 'ch-08',
    number: '08 / 10',
    title: '레트로 UX 디자인 인사이트',
    componentHint: 'PrinciplesLab',
  },
  {
    id: 'ch-09',
    number: '09 / 10',
    title: '결론',
    componentHint: 'ConclusionTape',
  },
  {
    id: 'ch-10',
    number: '10 / 10',
    title: '참고문헌',
    componentHint: 'References',
  },
];

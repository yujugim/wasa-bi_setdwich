// PRICELESS 세계 상태 지표: 0을 기준선으로 -50 ~ +50 범위의 수직선 누적 질서
export const WORLD_AXIS_MIN = -50;
export const WORLD_AXIS_MAX = 50;

export const INITIAL_WORLD_STATUS = {
  stability: 0,      // Economic Stability (경제 안정성)
  security: 0,       // Resource Security (자원 안보)
  trust: 0,          // Social Trust (사회적 신뢰)
  accessibility: 0,  // Accessibility (접근성)
};

export const WORLD_METRICS_META = [
  {
    key: 'stability',
    label: '경제 안정성',
    en: 'Economic Stability',
    icon: '🌿',
    posColor: '#7EA185',
    negColor: '#D48C8C',
  },
  {
    key: 'security',
    label: '자원 안보',
    en: 'Resource Security',
    icon: '💧',
    posColor: '#7EA3BC',
    negColor: '#D48C8C',
  },
  {
    key: 'trust',
    label: '사회적 신뢰',
    en: 'Social Trust',
    icon: '🤝',
    posColor: '#8CA89B',
    negColor: '#CF8A8A',
  },
  {
    key: 'accessibility',
    label: '접근성',
    en: 'Accessibility',
    icon: '🏡',
    posColor: '#A1AA7B',
    negColor: '#D48C8C',
  },
];

export const STAGES = [
  { id: 'intro', label: '도입' },
  { id: 'crisis', label: '위기' },
  { id: 'investigate', label: '조사' },
  { id: 'evaluate', label: '평가' },
  { id: 'decide', label: '결정' },
  { id: 'result', label: '결과' },
  { id: 'impact', label: '변화' },
  { id: 'archive', label: '아카이브' },
];

export const EPISODES = [
  {
    id: 'ep01',
    code: 'EP.01',
    title: 'THE LAST DROP',
    subtitle: '식수 위기',
    mode: 'simple',
    modeLabel: '간단형 평가 (Simple Valuation)',
    unitLabel: '깨끗한 식수 1L',
    expectedTrend: 'up', // 'up' (>50%), 'down' (<50%), 'neutral' (~50%)
    idealPercent: 80,
    recommendedVP: 80,
    introDialogue:
      '안녕, 나는 너와 함께 이 세계를 기록할 동반자야. 어느 날 모든 가격표와 돈이 사라졌어. 이제 네가 직접 사물의 가치(VP)를 0%~100%로 가늠해 줘야 해.',
    crisisSummary:
      '가뭄이 40일째 이어지며 중앙 저수지의 식수 잔량이 18% 아래로 떨어졌어. 마을 사람들은 내일 마실 물 한 병의 가치를 두고 불안해하고 있어.',
    clues: [
      { label: '현재 저수지 잔량', value: '18% (약 12일분)' },
      { label: '1인당 일일 최소 생존량', value: '2L (비상 기준)' },
      { label: '정수 필터 가동률', value: '62% (부품 부족)' },
    ],
    evaluationPrompt:
      '화폐가 없는 지금, "깨끗한 식수 1L"의 상대적 가치(VP)는 평소(50%) 대비 몇 % 수준이라고 생각하나요?',
    evaluationHint:
      '40일 가뭄에 저수지 물이 18%밖에 남지 않았어. 물처럼 생존에 꼭 필요한 자원이 부족해질 때 가치는 평소(50%)보다 어느 방향으로 움직일까?',
    realEconomyHint: {
      conceptTitle: '필수재의 희소성과 수요의 가격 비탄력성',
      episodeTip:
        '식수 잔량이 18%까지 줄었지만 마실 물은 생존에 꼭 필요해서 수요가 줄지 않아. 이럴 땐 평소(50%)보다 가치가 오르는 50% 초과(상승) 방향이 합리적이야!',
      realWorldCase:
        '현실에서도 극심한 가뭄이나 재난이 오면 생수와 농산물 가격이 크게 올라. 그래서 정부는 비상시 사재기를 막고 최소 생존 물량을 배분하는 제도를 함께 운영해.',
      tags: ['희소성', '필수재', '비탄력적 수요'],
    },
    choices: [
      {
        id: 'ep01_ration',
        title: '생존 기본 배급제 도입',
        description: '모든 주민에게 하루 2L를 무상 배급하고, 초과 사용에만 높은 VP를 적용한다.',
        tag: '공동체 · 접근성',
        effects: { stability: -2, security: +4, trust: +12, accessibility: +14 },
        reaction: '모두가 최소한의 물은 마실 수 있게 되었어. 사람들의 표정에 안도감이 번지고 있어.',
        mood: 'happy',
      },
      {
        id: 'ep01_efficiency',
        title: '기여도 기반 차등 배분',
        description: '정수장 복구·농업 등 필수 노동 참여자에게 우선적으로 물을 공급한다.',
        tag: '효율 · 자원 안보',
        effects: { stability: +10, security: +12, trust: -6, accessibility: -8 },
        reaction: '정수장 복구 속도는 빨라졌지만, 몸이 약한 주민들의 불만이 조금씩 커지고 있어.',
        mood: 'worried',
      },
      {
        id: 'ep01_infra',
        title: '공공 빗물·지하수 설비 집중 투자',
        description: '당장의 배급을 조금 줄이는 대신, 장기 정수 인프라 확충에 자원을 몰아준다.',
        tag: '균형 · 장기 안정',
        effects: { stability: +8, security: +10, trust: +2, accessibility: +2 },
        reaction: '지금은 조금 아껴 마셔야 하지만, 다음 달부터는 물 걱정이 한결 줄어들 거야.',
        mood: 'wise',
      },
    ],
  },
  {
    id: 'ep02',
    code: 'EP.02',
    title: 'THE EMPTY TABLE',
    subtitle: '식량 위기',
    mode: 'advanced',
    modeLabel: '심층형 평가 (Advanced Valuation)',
    unitLabel: '균형 잡힌 한 끼 식량',
    expectedTrend: 'up',
    idealPercent: 75,
    recommendedVP: 75,
    introDialogue:
      '두 번째 시험이야. 물 다음으로 식탁이 비어가고 있어. 이번에는 5가지 경제 변수를 꼼꼼히 살펴보고 가치(VP)를 정해보자.',
    crisisSummary:
      '이상 기온으로 밀과 채소 수확량이 절반으로 줄었어. 저장 창고에는 곡물이 남아 있지만, 어떻게 나누느냐에 따라 굶는 사람이 생길 수도 있어.',
    dynamicCondition: (status) =>
      status.security >= 8
        ? '✨ [이전 선택 영향] 이전의 수자원 관리 덕분에 최소한의 농업용수가 지켜져 최악의 흉작은 피했어.'
        : '⚠️ [이전 선택 영향] 자원 안보 여력이 부족해 관개용수가 모자랐고, 채소 수확량이 평소보다 더 줄었어.',
    clues: [
      { label: '창고 곡물 비축량', value: '3주분 (배분 방식 중요)' },
      { label: '수확 감소율', value: '-45% (기후 이상)' },
      { label: '대체 식량(감자·콩)', value: '제한적 공급 가능' },
    ],
    variables: [
      { name: '공급 (Supply)', level: '매우 부족', detail: '수확량 급감으로 신선 채소·곡물 유입이 절반 이하로 감소' },
      { name: '수요 (Demand)', level: '필수 고정', detail: '모든 주민이 매일 섭취해야 하므로 가격에 관계없이 줄어들지 않음' },
      { name: '희소성 (Scarcity)', level: '높음', detail: '특히 단백질·신선 과일류의 희소성이 급격히 높아짐' },
      { name: '접근성 (Accessibility)', level: '보통', detail: '중앙 창고에서 외곽 마을까지 운송 인력이 부족함' },
      { name: '대체 가능성 (Substitutability)', level: '낮음', detail: '기본 열량 외에 영양을 대체할 수단이 마땅치 않음' },
    ],
    evaluationPrompt:
      '5가지 경제 변수를 바탕으로 "균형 잡힌 한 끼 식량"의 가치(VP)를 0%~100% 범위에서 평가해 주세요.',
    evaluationHint:
      '공급이 절반 가까이 줄었고 대체 수단도 적지만, 매일 꼭 필요한 식량이야. 평소(50%)와 비교해 가치가 올랐는지 내렸는지 판단해 봐.',
    realEconomyHint: {
      conceptTitle: '기후 충격(애그플레이션)과 대체재 효과',
      episodeTip:
        '밀과 채소 공급이 -45% 감소한 반면 매일 먹어야 하는 필수 수요는 줄지 않아서 가치는 상승(>50%) 압력을 받아. 정책을 고를 땐 굶는 이웃이 없도록 접근성과 신뢰 변화도 함께 살펴봐!',
      realWorldCase:
        '현실에서는 가뭄·폭염 같은 이상 기후로 농산물과 식료품 물가가 함께 오르는 현상을 "애그플레이션(Agflation)"이라고 불러. 이때 사람들은 대체재(감자·콩)를 찾게 돼.',
      tags: ['애그플레이션', '대체재', '공급 충격'],
    },
    choices: [
      {
        id: 'ep02_community_kitchen',
        title: '마을 공동 부엌 운영',
        description: '개별 배급 대신 공동 조리로 식재료 손실을 줄이고 모두에게 따뜻한 한 끼를 제공한다.',
        tag: '신뢰 · 접근성',
        effects: { stability: +2, security: +6, trust: +12, accessibility: +10 },
        reaction: '함께 밥을 나누며 마을에 온기가 돌기 시작했어. 버려지는 음식도 크게 줄었지.',
        mood: 'happy',
      },
      {
        id: 'ep02_reserve',
        title: '비상 비축고 동결 & 교환 시장 허용',
        description: '곡물의 40%는 비상용으로 잠그고, 나머지는 주민 간 자율 교환(물물·VP)에 맡긴다.',
        tag: '안정 · 시장 효율',
        effects: { stability: +12, security: +10, trust: -4, accessibility: -6 },
        reaction: '비상 식량은 안전하게 지켰지만, 교환할 물건이 적은 집은 식탁이 단출해졌어.',
        mood: 'curious',
      },
      {
        id: 'ep02_seed_subsidy',
        title: '단기 작물 재배 지원',
        description: '빈 공터를 개방해 3주 만에 자라는 잎채소·콩 재배에 인력과 물을 집중한다.',
        tag: '자원 안보 · 균형',
        effects: { stability: +6, security: +12, trust: +6, accessibility: +4 },
        reaction: '모두가 흙을 만지며 희망을 심고 있어. 곧 푸른 싹이 올라올 거야.',
        mood: 'wise',
      },
    ],
  },
  {
    id: 'ep03',
    code: 'EP.03',
    title: 'THE SILENT CITY',
    subtitle: '에너지 위기',
    mode: 'simple',
    modeLabel: '간단형 평가 (Simple Valuation)',
    unitLabel: '비상 전력 1kWh',
    expectedTrend: 'up',
    idealPercent: 85,
    recommendedVP: 85,
    introDialogue:
      '해가 지자 도시의 불빛이 하나둘 꺼지고 있어. 병원의 의료 기기부터 작은 가로등까지, 전기는 보이지 않는 생명선이야.',
    crisisSummary:
      '태양광 저장소 고장과 한파가 겹쳐 도시 가용 전력이 평소의 35%로 떨어졌어. 밤사이 난방과 병원 전력을 지키기 위한 가치 기준이 필요해.',
    dynamicCondition: (status) =>
      status.trust >= 8
        ? '✨ [이전 선택 영향] 높은 사회적 신뢰 덕분에 주민들이 자발적으로 심야 절전에 동참하고 있어.'
        : '⚠️ [이전 선택 영향] 신뢰가 낮아 일부 구역에서 전기를 선점하려는 축전지 사재기가 나타나고 있어.',
    clues: [
      { label: '가용 전력량', value: '평소 대비 35%' },
      { label: '병원·정수장 필수 전력', value: '전체 가용량의 50%' },
      { label: '야간 최저 기온', value: '영하 8°C (난방 필수)' },
    ],
    evaluationPrompt:
      '추운 밤을 버티게 해주는 "비상 전력 1kWh"의 가치(VP)는 0%~100% 중 어느 정도로 평가할까요?',
    evaluationHint:
      '전기는 저장이 어렵고 한파 속에서 가용량이 35%로 줄었어. 평소(50%)에 비해 희소성이 크게 높아진 상황이야.',
    realEconomyHint: {
      conceptTitle: '피크 가격제(Peak-load Pricing)와 공공재 우선 배분',
      episodeTip:
        '전력은 저장하기 어렵고 영하 8°C 한파에선 난방 수요가 폭증해. 공급(35%)이 모자랄 때 가치는 50% 초과(상승)가 자연스러워! 병원 전력과 가정 난방 사이에서 균형을 골라봐.',
      realWorldCase:
        '현실에서도 여름·겨울 전력 피크 시간대에는 발전 비용이 급등해 시간대별 차등 요금제(피크 가격제)를 쓰거나, 취약계층을 위해 에너지 바우처를 지원해.',
      tags: ['에너지 피크', '공공재', '차등 요금제'],
    },
    choices: [
      {
        id: 'ep03_public_first',
        title: '병원·난방 쉼터 100% 우선 공급',
        description: '가정용 전력을 일시 제한하고, 모두가 모일 수 있는 따뜻한 공공 쉼터를 개방한다.',
        tag: '접근성 · 생명 우선',
        effects: { stability: +2, security: +4, trust: +10, accessibility: +12 },
        reaction: '가장 약한 사람들이 추위에서 지켜졌어. 공공 쉼터에 작은 난로처럼 온기가 퍼져.',
        mood: 'happy',
      },
      {
        id: 'ep03_smart_grid',
        title: '시간대별 차등 VP 요금제',
        description: '전력 피크 시간대에는 매우 높은 VP를 매겨 자발적인 사용 분산을 유도한다.',
        tag: '경제 안정 · 효율',
        effects: { stability: +14, security: +8, trust: -4, accessibility: -6 },
        reaction: '피크 시간 전력 붕괴는 막았어. 가격 신호가 사람들 행동을 정확히 바꿨네.',
        mood: 'wise',
      },
      {
        id: 'ep03_microgrid',
        title: '소형 풍력·수동 발전기 보급',
        description: '남는 부품으로 지역별 소형 발전기를 만들어 에너지 자립도를 높인다.',
        tag: '자원 안보 · 혁신',
        effects: { stability: +6, security: +14, trust: +4, accessibility: +4 },
        reaction: '골목마다 작은 발전기가 돌아가기 시작했어! 위기를 기술로 돌파했구나.',
        mood: 'happy',
      },
    ],
  },
  {
    id: 'ep04',
    code: 'EP.04',
    title: 'THE LAST HOUR',
    subtitle: '노동과 시간',
    mode: 'advanced',
    modeLabel: '심층형 평가 (Advanced Valuation)',
    unitLabel: '숙련된 돌봄·수리 노동 1시간',
    expectedTrend: 'up',
    idealPercent: 80,
    recommendedVP: 80,
    introDialogue:
      '물건이 아니라 "사람의 시간"에 가치를 매겨볼 차례야. 돈이 없어진 뒤로 누가 힘든 일을 맡을지 모두가 고민하고 있어.',
    crisisSummary:
      '망가진 설비를 고칠 기술자와 아픈 이웃을 돌볼 인력이 부족해졌어. 눈에 보이지 않는 시간과 노력의 가치를 어떻게 인정해야 할까?',
    dynamicCondition: (status) =>
      status.stability >= 10
        ? '✨ [이전 선택 영향] 경제 시스템이 안정되어 있어 장기 기술 교육에 참여하려는 주민이 늘고 있어.'
        : '⚠️ [이전 선택 영향] 단기 생존에 쫓기는 분위기로 숙련 노동 기피 현상이 심해졌어.',
    clues: [
      { label: '필수 수리·돌봄 대기 건수', value: '일일 42건 (인력 18명)' },
      { label: '1인당 하루 가용 집중 시간', value: '최대 6시간' },
      { label: '기술 습득 소요 기간', value: '평균 6개월 이상' },
    ],
    variables: [
      { name: '공급 (Supply)', level: '부족', detail: '숙련 기술자와 돌봄 인력이 필요량의 절반 수준' },
      { name: '수요 (Demand)', level: '급증', detail: '설비 노후화와 겨울철 돌봄 수요가 동시에 증가' },
      { name: '희소성 (Scarcity)', level: '매우 높음', detail: '사람의 시간은 복제하거나 미리 비축해 둘 수 없음' },
      { name: '접근성 (Accessibility)', level: '낮음', detail: '도움이 필요한 노약자일수록 교환할 자원이 부족함' },
      { name: '대체 가능성 (Substitutability)', level: '매우 낮음', detail: '세심한 수리와 따뜻한 돌봄은 기계로 완전히 대체 불가' },
    ],
    evaluationPrompt:
      '복제할 수 없는 유한한 자원, "숙련된 돌봄·수리 노동 1시간"의 가치(VP)는 0%~100% 중 몇 %가 적절할까요?',
    evaluationHint:
      '숙련 인력은 필요량의 절반뿐이고, 기술을 익히는 데 6개월 이상 걸려. 시간과 전문성의 가치는 평소(50%)보다 높을까, 낮을까?',
    realEconomyHint: {
      conceptTitle: '인적 자본(Human Capital)과 노동의 기회비용',
      episodeTip:
        '시간은 되돌릴 수 없고 숙련 기술은 단기간에 늘릴 수 없어서 가치(VP)가 50% 이상으로 높게 형성돼. 다만 전문 보상을 높일지, 시간은행으로 평등을 지킬지에 따라 신뢰와 안정이 달라져!',
      realWorldCase:
        '현실에서도 전문 기술과 돌봄 인력이 부족하면 임금이 오르는 한편, 취약계층이 서비스를 이용하기 어려워지기도 해. 실제로 지역사회에선 시간은행(Time Bank)으로 품앗이 경제를 실험하기도 해.',
      tags: ['인적 자본', '타임뱅크', '기회비용'],
    },
    choices: [
      {
        id: 'ep04_timebank',
        title: '상호 시간은행 (Time Bank) 설립',
        description: '누구의 1시간이든 동등한 시간 크레딧으로 적립해, 미래에 돌봄으로 돌려받게 한다.',
        tag: '신뢰 · 평등 가치',
        effects: { stability: +4, security: +4, trust: +14, accessibility: +12 },
        reaction: '모든 사람의 시간이 존중받는 따뜻한 규칙이 생겼어. 서로 돕는 손길이 늘어나고 있어.',
        mood: 'happy',
      },
      {
        id: 'ep04_skill_premium',
        title: '숙련 기술 프리미엄 인정',
        description: '고난도 수리·의료 노동에는 높은 추가 VP를 부여해 전문 인력 유입을 늘린다.',
        tag: '경제 안정 · 전문성',
        effects: { stability: +12, security: +10, trust: -2, accessibility: -4 },
        reaction: '전문가들이 현장에 적극 나서기 시작했어. 고장 난 설비들이 빠르게 고쳐지고 있네.',
        mood: 'wise',
      },
      {
        id: 'ep04_apprentice',
        title: '청년·주민 도제 교육 프로그램',
        description: '숙련자가 기술을 가르치면 교육 보너스 VP를 주어 전체 공급을 늘린다.',
        tag: '장기 안보 · 균형',
        effects: { stability: +8, security: +12, trust: +8, accessibility: +6 },
        reaction: '배움이 또 다른 가치를 만들고 있어. 다음 세대가 든든해지는 선택이야.',
        mood: 'wise',
      },
    ],
  },
  {
    id: 'ep05',
    code: 'EP.05',
    title: 'THE DIVIDED WORLD',
    subtitle: '자원 불균형',
    mode: 'advanced',
    modeLabel: '심층형 평가 (Advanced Valuation)',
    unitLabel: '지역 간 연대 자원 패키지 1단위',
    expectedTrend: 'neutral', // 북부 잉여(+28%)와 남부 결핍(-32%) 사이 공정 균형(50% 부근)
    idealPercent: 50,
    recommendedVP: 50,
    introDialogue:
      '마지막 질문이야. 우리 마을은 이제 어느 정도 질서를 찾았지만, 산 너머 이웃 구역은 여전히 굶주리고 있어. 어떤 세계를 선택할래?',
    crisisSummary:
      '북부 구역에는 잉여 식량과 태양광 전력이 남지만, 남부 구역은 극심한 결핍을 겪고 있어. 두 세계를 잇는 마지막 결정이 남았어.',
    dynamicCondition: (status) =>
      status.accessibility >= 8
        ? '✨ [누적 세계 영향] 그동안 다져온 높은 접근성과 배려 문화가 지역 간 협력 논의의 발판이 되고 있어.'
        : '⚠️ [누적 세계 영향] 구역 간 장벽과 불신이 쌓여, 자원을 나누자는 제안에 반발이 거센 편이야.',
    clues: [
      { label: '북부 구역 잉여 자원', value: '총생산의 +28% (가치 하락 압력)' },
      { label: '남부 구역 부족 자원', value: '최소치 대비 -32% (가치 상승 압력)' },
      { label: '전체 합계 & 연결 비용', value: '총량은 충분 · 운송 12% 소모' },
    ],
    variables: [
      { name: '공급 (Supply)', level: '지역 편중', detail: '전체 합계는 충분하나 북부에 쏠려 있음' },
      { name: '수요 (Demand)', level: '양극화', detail: '남부는 생존 절박, 북부는 미래 대비 비축 희망' },
      { name: '희소성 (Scarcity)', level: '구조적', detail: '절대량 부족이 아니라 분배와 연결 통로의 부족' },
      { name: '접근성 (Accessibility)', level: '단절', detail: '구역 간 도로·교환 규칙이 아직 연결되지 않음' },
      { name: '대체 가능성 (Substitutability)', level: '보통', detail: '남부 노동력과 북부 자원을 상호 교환할 여지 존재' },
    ],
    evaluationPrompt:
      '북부 잉여(+28%)와 남부 결핍(-32%)을 잇는 "연대 자원 패키지"의 공정 가치(VP)는 0%~100% 중 어느 지점이 균형일까요?',
    evaluationHint:
      '북부는 남아서 가치가 낮고(-), 남부는 부족해서 가치가 높아(+). 두 지역이 서로 손해 보지 않고 교환하려면 어느 지점(중간 50% 부근 vs 극단)이 맞을까?',
    realEconomyHint: {
      conceptTitle: '지역 간 자원 불균형과 공정 교역(균형점 찾기)',
      episodeTip:
        '이번엔 전체 자원 총량이 충분한데 한쪽에 쏠려 있는 상황이야! 너무 높게(>60%) 매기면 남부가 받을 수 없고, 너무 낮게(<40%) 매기면 북부가 내놓지 않으니 50% 부근(중간 균형)이 가장 공정해!',
      realWorldCase:
        '현실의 국제 무역과 지역 균형 발전에서도 한쪽엔 농산물·원자재가 남고 다른 쪽엔 기술·자본이 모이는 일이 흔해. 공정한 교역 기준과 상호 연대가 모두를 살리는 길이지.',
      tags: ['균형 가격', '공정 교역', '분배의 경제학'],
    },
    choices: [
      {
        id: 'ep05_union',
        title: '상호 연대 협약 체결',
        description: '북부의 잉여 자원을 남부에 지원하고, 남부는 복구 인력과 농산물로 화답하는 순환 협약을 맺는다.',
        tag: '공동체 · 균형',
        effects: { stability: +8, security: +8, trust: +14, accessibility: +14 },
        reaction: '산 너머로 이어진 길에 사람들이 마주 보고 웃고 있어. 가격 너머의 가치가 빛나는 순간이야.',
        mood: 'happy',
      },
      {
        id: 'ep05_trade_hub',
        title: '자유 가치 교환 허브 개설',
        description: '구역 간 투명한 VP 교환소를 열어 수요와 공급에 따라 자원이 스스로 흐르게 한다.',
        tag: '경제 안정 · 효율',
        effects: { stability: +14, security: +10, trust: +2, accessibility: +4 },
        reaction: '투명한 규칙이 생기자 막혀 있던 교류가 물 흐르듯 열렸어.',
        mood: 'wise',
      },
      {
        id: 'ep05_autonomy',
        title: '북부 우선 비축 & 기술 이전만 지원',
        description: '자원은 북부에 안전하게 보관하고, 남부에는 자립을 위한 기술과 설계도만 전달한다.',
        tag: '자원 안보 · 신중',
        effects: { stability: +6, security: +12, trust: -8, accessibility: -8 },
        reaction: '우리 구역은 안전하지만, 산 너머 불빛이 조금은 쓸쓸해 보이기도 해.',
        mood: 'curious',
      },
    ],
  },
];

/**
 * 유연한 백분위(0%~100%) VP 평가 판정
 * - > 50% : '상승' 판정 (expectedTrend === 'up' 이면 정답)
 * - < 50% : '하락' 판정 (expectedTrend === 'down' 이면 정답)
 * - ~ 50% (40%~60% 또는 50%) : '중간' 성향 판정 (expectedTrend === 'neutral' 이면 정답)
 */
export function evaluateVpJudgment(vpPercent, episode) {
  const val = Math.max(0, Math.min(100, Math.round(Number(vpPercent) || 0)));
  const expected = episode?.expectedTrend || 'up';
  const ideal =
    episode?.idealPercent ?? (expected === 'up' ? 75 : expected === 'down' ? 25 : 50);

  let playerTrend = 'neutral';
  let playerTrendLabel = '중간 균형 (~50%)';
  if (val > 50) {
    playerTrend = 'up';
    playerTrendLabel = '상승 판단 (50% 초과)';
  } else if (val < 50) {
    playerTrend = 'down';
    playerTrendLabel = '하락 판단 (50% 미만)';
  }

  let isCorrect = false;
  if (expected === 'up') {
    isCorrect = val > 50;
  } else if (expected === 'down') {
    isCorrect = val < 50;
  } else {
    // 'neutral': 50% 부근(40%~60%)이면 중간 성향 정답 인정
    isCorrect = val >= 40 && val <= 60;
  }

  const expectedLabel =
    expected === 'up'
      ? '가치 상승 (>50%)'
      : expected === 'down'
      ? '가치 하락 (<50%)'
      : '중간 균형 (50% 부근)';

  const accuracy = isCorrect
    ? Math.max(82, Math.min(100, Math.round(100 - (Math.abs(val - ideal) / 50) * 18)))
    : Math.max(25, Math.min(62, Math.round(62 - (Math.abs(val - ideal) / 60) * 35)));

  let feedback = '';
  if (isCorrect) {
    if (expected === 'up') {
      feedback = `정답이에요! 50% 초과(${val}%)로 '가치 상승' 흐름을 정확히 읽어냈어요.`;
    } else if (expected === 'down') {
      feedback = `정답이에요! 50% 미만(${val}%)으로 '가치 하락' 흐름을 정확히 포착했어요.`;
    } else {
      feedback = `정답이에요! 50% 부근(${val}%)의 '중간 균형' 가치 판단이 상황에 딱 맞았어요.`;
    }
  } else {
    feedback = `아쉬워요! 이번 상황은 '${expectedLabel}' 쪽이 더 현실에 가까웠어요.`;
  }

  return {
    vpPercent: val,
    playerTrend,
    playerTrendLabel,
    expectedTrend: expected,
    expectedLabel,
    isCorrect,
    accuracy,
    feedback,
  };
}

export function evaluateEnding(worldStatus, history) {
  const { stability, security, trust, accessibility } = worldStatus;
  const values = [stability, security, trust, accessibility];
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const avgVal = values.reduce((a, b) => a + b, 0) / 4;

  const avgAccuracy =
    history.length > 0
      ? Math.round(history.reduce((sum, h) => sum + h.accuracy, 0) / history.length)
      : 0;

  if (minVal < -10 || avgVal < 0) {
    return {
      id: 'fragile',
      title: '불안정한 세계',
      subtitle: 'World of Fragility',
      badge: 'ENDING 04 · 경고의 기록',
      summary:
        '효율이나 분배 한쪽에 치우치면서 균열이 생겼어요. 가격은 지워졌지만, 모두가 납득할 수 있는 새로운 신뢰의 기준은 아직 완성되지 않았습니다.',
      insight: '경제는 숫자만으로, 혹은 선의만으로 굴러가지 않아요. 다음 탐험에서는 4가지 수직선 지표가 마이너스(-)로 기울지 않도록 균형을 지켜보세요.',
      guideDialogue: '비록 흔들렸지만, 네가 내린 고민의 기록은 다음 세계를 더 단단하게 만들 씨앗이 될 거야.',
      accentColor: '#C5B4B4',
    };
  }

  if (avgAccuracy >= 78 && minVal >= 0 && trust >= 10 && stability >= 10) {
    return {
      id: 'beyond_price',
      title: '가격 너머의 세계',
      subtitle: 'World Beyond Price',
      badge: 'ENDING 05 · 히든 트루 엔딩',
      summary:
        '당신은 사물의 희소성과 사람들의 절박함, 그리고 보이지 않는 노동의 무게까지 정확히 읽어냈습니다. 가격표가 없어도 스스로 조화를 이루는 성숙한 경제 질서가 열렸습니다.',
      insight: `평균 가치 추론 정확도 ${avgAccuracy}%! 숫자로 매길 수 없는 존엄과 합리적 자원 배분을 동시에 달성했습니다.`,
      guideDialogue: '대단해! 너는 가격이 사라진 자리에서 진짜 "가치"가 무엇인지 완벽히 증명해 냈어.',
      accentColor: '#B8C2B3',
    };
  }

  if (maxVal - minVal <= 18 && minVal >= 4) {
    return {
      id: 'equilibrium',
      title: '균형의 세계',
      subtitle: 'World of Equilibrium',
      badge: 'ENDING 01 · 조화로운 질서',
      summary:
        '생존의 안전망과 자원의 효율적 생산이 어느 한쪽으로 기울지 않고 조화를 이루었습니다. 주민들은 내일을 두려워하지 않고 각자의 하루를 가꾸어 갑니다.',
      insight: '안정성, 안보, 신뢰, 접근성 네 축이 모두 기준선 0 이상의 플러스(+) 영역에서 고르게 성장했습니다.',
      guideDialogue: '어느 한쪽도 놓치지 않은 차분하고 지혜로운 선택이었어. 참 평온한 풍경이지?',
      accentColor: '#B8C2B3',
    };
  }

  if (stability + security >= trust + accessibility) {
    return {
      id: 'efficiency',
      title: '효율의 세계',
      subtitle: 'World of Efficiency',
      badge: 'ENDING 02 · 견고한 생산력',
      summary:
        '체계적인 자원 관리와 명확한 인센티브 덕분에 생산력과 인프라가 빠르게 회복되었습니다. 다만 효율의 바깥에 놓인 이웃을 어떻게 보듬을지가 다음 과제로 남았습니다.',
      insight: '경제 안정성과 자원 안보가 특히 플러스(+) 방향으로 크게 성장한 합리적 성장 모델입니다.',
      guideDialogue: '도시의 불빛은 가장 밝고 튼튼해졌어. 이제 그 빛이 골목 끝까지 닿도록 한 번 더 살펴보자.',
      accentColor: '#C5D1D5',
    };
  }

  return {
    id: 'community',
    title: '공동체의 세계',
    subtitle: 'World of Community',
    badge: 'ENDING 03 · 연대의 온기',
    summary:
      '서로의 시간과 식탁을 나누며 누구도 소외되지 않는 따뜻한 질서를 세웠습니다. 비록 자원은 넉넉하지 않을지라도, 함께 버텨낼 수 있다는 단단한 믿음이 마을을 지킵니다.',
    insight: '사회적 신뢰와 접근성이 플러스(+) 방향으로 크게 높아진 포용적 연대 모델입니다.',
    guideDialogue: '가격보다 서로의 얼굴을 먼저 떠올린 네 선택 덕분에, 이 세계는 다시 웃을 수 있게 되었어.',
    accentColor: '#D9D9D4',
  };
}

export const INITIAL_PROPERTIES = [
  {
    id: 'bakery',
    name: '작은 동네 빵집 (1층 점포)',
    type: '상업 공간',
    owned: true,
    value: 450000,
    dailyBaseIncome: 38000,
    dailyMaintenance: 9000,
    vacancyRisk: 0.12,
    description: '기본 생계 기반이 되는 아담한 빵집. 밀가루 시세와 경기 영향을 직접 받아요.',
  },
  {
    id: 'studio_room',
    name: '역세권 미니 원룸',
    type: '소규모 주거',
    owned: false,
    purchasePrice: 320000,
    value: 320000,
    dailyBaseIncome: 24000,
    dailyMaintenance: 6000,
    vacancyRisk: 0.22,
    description: '세입자를 들이면 임대 수익이 들어오지만, 경기 침체 시 공실이 날 수 있어요.',
  },
  {
    id: 'cafe_corner',
    name: '골목 로스터리 키오스크',
    type: '소규모 상가',
    owned: false,
    purchasePrice: 520000,
    value: 520000,
    dailyBaseIncome: 42000,
    dailyMaintenance: 12000,
    vacancyRisk: 0.26,
    description: '수익성이 높지만 고정 유지비와 금리·소비 위축 리스크가 큰 편이에요.',
  },
];

export const URGENT_TAX_EVENT = {
  id: 'urgent_progressive_tax',
  envelopeType: 'cold-blue',
  title: '[긴급 고지] 누진 재산세 및 금리 인상 폭탄',
  sender: '마을 세무·금융 관리국',
  description:
    '마을 중앙 광장의 작은 우편함에 파스텔톤의 차가운 파란색 봉투가 꽂힙니다. "금리 인상 여파로 보유 중인 소규모 부동산의 재산세가 30% 급등했습니다. 이번 주 금요일까지 납부하지 못하면 신용 등급 하락 및 압류 페널티가 부여됩니다."',
  taxAmount: 115000,
  choices: [
    {
      id: 'choice_a',
      label: '선택 A [긴급 대출 상환 및 현금 확보]',
      summary: '가지고 있는 예금을 깨서 세금을 즉시 납부 (스트레스 +18, 유동성/예금 감소)',
      effects: {
        useSavingsFirst: true,
        cashDelta: -115000,
        stressDelta: 18,
        fatigueDelta: 6,
        trustDelta: 2,
        creditDelta: 1,
        log: '예금을 해지해 누진 재산세 115,000원을 즉시 납부했습니다. 유동성이 줄어 마음이 무겁습니다.',
      },
    },
    {
      id: 'choice_b',
      label: '선택 B [가게 운영비 쥐어짜기]',
      summary: '일주일간 식비와 개인 생활비를 최저 수준으로 감축 (주민 신뢰도 -10, 피로·스트레스 상승)',
      effects: {
        cashDelta: -45000,
        stressDelta: 14,
        fatigueDelta: 18,
        trustDelta: -10,
        costCutDays: 4,
        log: '운영비와 식비를 극한으로 줄여 세금 일부를 막았지만, 빵 품질 저하로 주민 신뢰도가 떨어졌습니다.',
      },
    },
    {
      id: 'choice_c',
      label: '선택 C [위험한 단기 알바 병행]',
      summary: '무리한 야간 노동으로 체력을 소모해 추가 현금 확보 (피로 높으면 실패·병원비 70,000원 지출 리스크!)',
      isRiskyJob: true,
      effects: {
        successCash: 135000,
        failHospitalCost: 70000,
        fatigueDelta: 28,
        stressDelta: 16,
      },
    },
  ],
};

export const EXTRA_EVENTS = [
  {
    id: 'flour_spike',
    envelopeType: 'warm-amber',
    title: '[시장 속보] 인근 밀가루 & 버터 원가 15% 급등',
    sender: '마을 상인 연합',
    description:
      '이상 기후와 물류비 상승으로 제빵 원재료 가격이 15% 올랐어요. 가격을 올리면 손님이 줄고, 그대로 두면 마진이 줄어듭니다.',
    choices: [
      {
        id: 'absorb_cost',
        label: '가격 동결 (마진 축소 감수)',
        summary: '단골 손님과의 신뢰를 지킵니다. (신뢰 +6, 당분간 일일 수익 소폭 감소)',
        effects: { cashDelta: -20000, trustDelta: 6, stressDelta: 6, log: '원가 상승을 감수하고 빵 가격을 유지해 단골들의 박수를 받았습니다.' },
      },
      {
        id: 'raise_price',
        label: '메뉴 가격 10% 인상',
        summary: '수익성을 방어하지만 일부 주민이 발길을 돌립니다. (현금 +25,000원, 신뢰 -7)',
        effects: { cashDelta: 25000, trustDelta: -7, stressDelta: 5, log: '빵 가격을 10% 인상해 당장의 적자는 막았으나 손님 수가 줄었습니다.' },
      },
    ],
  },
  {
    id: 'vacancy_warning',
    envelopeType: 'cold-blue',
    title: '[관리 고지] 경기 침체로 임대료 미납·공실 주의보',
    sender: '마을 부동산 관리소',
    description:
      '마을 경기가 식으면서 세입자와 상가 임차인들이 월세를 버거워하고 있어요. 유지보수 압박에 대비해야 합니다.',
    choices: [
      {
        id: 'rent_discount',
        label: '한시적 임대·운영 배려 (-30,000원)',
        summary: '당장 현금은 줄지만 장기 신뢰와 안정성을 지킵니다. (신뢰 +8, 스트레스 +4)',
        effects: { cashDelta: -30000, trustDelta: 8, stressDelta: 4, log: '임대 부담을 나눠 져 지역 신뢰를 지켰습니다.' },
      },
      {
        id: 'strict_contract',
        label: '원칙대로 정액 청구 & 시설 점검',
        summary: '현금 흐름을 방어하지만 갈등 스트레스가 커집니다. (현금 +15,000원, 신뢰 -6, 스트레스 +12)',
        effects: { cashDelta: 15000, trustDelta: -6, stressDelta: 12, log: '계약 원칙대로 정산해 현금 흐름을 방어했습니다.' },
      },
    ],
  },
];

export const MARKET_LOG_TEMPLATES = [
  { text: '인근 밀가루 가격 15% 상승 — 제빵 순수익 압박', tone: 'warn' },
  { text: '기준금리 동결 유지 — 대출 이자 부담 지속', tone: 'neutral' },
  { text: '마을 축제 시즌 유입 — 빵집 방문객 소폭 증가', tone: 'good' },
  { text: '임대료 미납 리스크 증가 — 유동성 점검 필요', tone: 'warn' },
  { text: '전기·수도 공공요금 8% 인상 예고', tone: 'warn' },
  { text: '주변 상권 소비 심리 회복 — 소규모 거래 활발', tone: 'good' },
];

/**
 * 위시리스트 품목별 시세 및 가격 변동 요인 분석 서비스
 * - 현재 단계: Mock 데이터 기반 동작
 * - 추후 확장: DATA_SOURCE_MODE를 'NAVER_API'로 전환하고
 *   백엔드 프록시(/api/naver/shop, /api/naver/datalab)를 연결해 실시간 시세로 교체 가능
 */

export const NAVER_API_CONFIG = {
  mode: 'MOCK', // 'MOCK' | 'NAVER_API'
  endpoints: {
    shoppingSearch: '/api/naver/v1/search/shop.json',
    trendSearch: '/api/naver/v1/datalab/search',
  },
};

const PRODUCT_PROFILES = [
  {
    id: 'airpods',
    keywords: ['에어팟', 'airpod', '에어팟 프로', '무선 이어폰', '버즈', '이어폰'],
    displayName: '에어팟 프로 2세대 (USB-C)',
    category: '음향·IT 기기',
    emoji: '🎧',
    naverNewAvg: 329000,
    completedTradeAvg: 245000,
    completedTradeRange: { min: 220000, max: 268000 },
    sellerAskingAvg: 279000,
    demandScore: 86,
    supplyEaseScore: 68,
    pricePressure: '완만한 상승·강보합 압력',
    pressureSummary:
      '신학기·통학 수요가 꾸준히 높은 반면 정품 미개봉·상태 좋은 매물은 빠르게 소진되어 실거래가가 탄탄하게 유지되고 있어요.',
    manufacturingDifficulty: '조금 어려워지는 중 (핵심 칩·환율 부담)',
    manufacturingSummary:
      '초소형 음향 칩셋(H2)과 고밀도 리튬 배터리, 환율 상승이 제조·수입 원가를 밀어 올리고 있어요. 다만 대량 생산 공정이 안정화되어 극단적인 품귀는 아닌 상태예요.',
    costTrends: [
      { name: '오디오·노이즈캔슬링 반도체 칩', direction: 'up', change: '+7%', reason: '고성능 초소형 칩 수요 증가' },
      { name: '소형 리튬이온 배터리 셀', direction: 'flat', change: '+1%', reason: '원자재(리튬) 가격 안정화 추세' },
      { name: '정밀 조립·친환경 재활용 소재', direction: 'up', change: '+4%', reason: '재활용 희토류·친환경 공정 확대' },
      { name: '해외 생산·운송 및 원/달러 환율', direction: 'up', change: '+6%', reason: '달러 강세로 국내 수입 단가 상승' },
    ],
    tenFactors: [
      { id: 1, name: '수요', impact: '상승', strength: 5, note: '등하교·공부용 노이즈캔슬링 필수템으로 10~20대 수요 매우 높음' },
      { id: 2, name: '공급', impact: '중립', strength: 3, note: '공식 물량은 넉넉하나 상태 좋은 중고 정품 매물은 제한적' },
      { id: 3, name: '제품 상태', impact: '하락', strength: 5, note: '배터리 수명·유닛 흠집·이어팁 위생 상태에 따라 최대 8만원 이상 차이' },
      { id: 4, name: '브랜드 가치', impact: '상승', strength: 5, note: '애플 생태계 연동성과 높은 브랜드 신뢰도로 가격 방어력 우수' },
      { id: 5, name: '신제품 출시', impact: '하락', strength: 4, note: '에어팟 4 및 차기 프로 루머 시 이전 세대 시세가 빠르게 조정됨' },
      { id: 6, name: '희소성', impact: '중립', strength: 2, note: '한정판은 아니지만 미개봉·애플케어+ 포함 매물은 희소 프리미엄 발생' },
      { id: 7, name: '계절성', impact: '상승', strength: 3, note: '3월 신학기, 5월 어린이날·성년의날, 연말 선물 시즌에 수요 집중' },
      { id: 8, name: '유행', impact: '상승', strength: 4, note: '헤드폰과 함께 패션·데일리 테크 아이템으로 꾸준한 인기' },
      { id: 9, name: '경쟁 제품', impact: '하락', strength: 3, note: '갤럭시 버즈·소니 WF 시리즈 할인 행사 시 대체 수요로 가격 견제' },
      { id: 10, name: '경제 상황', impact: '상승', strength: 4, note: '고환율·물가 상승 시 신품 출고가 부담이 커져 중고 실거래 수요 증가' },
    ],
    fourDimensions: {
      economic: {
        title: '경제적 요인',
        subtitle: '수요 · 공급 · 물가 · 구매력',
        points: [
          '수요·공급: 학생층 필수 IT 기기로 수요가 매우 꾸준하며, 신품 대비 저렴한 중고 거래가 활발해요.',
          '물가·환율: 원/달러 환율이 높을수록 애플 공식 출고가 인하가 어려워 중고 시세 하단이 단단해집니다.',
          '구매력: 용돈·체감 물가 부담이 커질수록 신품보다 상태 좋은 실거래 매물로 수요가 이동해요.',
        ],
      },
      product: {
        title: '제품적 요인',
        subtitle: '품질 · 성능 · 내구성 · 세부 상태',
        points: [
          '모델·세대: 1세대 vs 2세대(라이트닝/USB-C) 구분이 시세를 크게 가릅니다.',
          '배터리 수명: 소형 배터리 특성상 사용 기간(충전 사이클)에 따라 재생 시간이 줄어 가격에 직접 반영돼요.',
          '외관·구성품: 케이스 스크래치, 여분 이어팁·충전 케이블·풀박스 유무가 1~3만원 차이를 만듭니다.',
          '정품 여부: 가품이 많은 품목이라 시리얼 번호 조회·영수증·애플케어+ 여부가 핵심 시세 기준이에요.',
        ],
      },
      market: {
        title: '시장적 요인',
        subtitle: '경쟁 제품 · 유행 · 신제품 출시 · 희소성',
        points: [
          '신제품 출시: 새 세대 발표 직전·직후 2개월간 구형 모델 시세가 가장 크게 하락해요.',
          '경쟁 제품: 갤럭시 버즈·소니·QCY 등 가성비 경쟁작 프로모션이 가격 상단을 눌러줍니다.',
          '유행·희소성: 일반 양산품이지만 "미개봉 정품 + 보증 잔여" 조합은 매물이 적어 빠르게 팔려요.',
        ],
      },
      external: {
        title: '외부적 요인',
        subtitle: '계절 · 기술 발전 · 브랜드 이미지 · 사회적 이슈',
        points: [
          '계절성: 입학·개학(2~3월)과 연말 선물 시즌(12월)에 검색량과 거래가가 소폭 올라가요.',
          '기술 발전: USB-C 전환, 적응형 오디오·청력 보조 같은 소프트웨어 업데이트가 제품 수명을 늘려줍니다.',
          '브랜드 이미지: 아이폰 사용자 비중이 높은 청소년층에서 강력한 팬덤과 브랜드 프리미엄을 유지해요.',
        ],
      },
    },
    mockListings: [
      { channel: '네이버 쇼핑 (Mock)', label: '공식 신품 평균가', price: 329000, status: '신품' },
      { channel: '실제 거래 완료 (Mock)', label: 'S급 풀박스·배터리 양호 실거래', price: 255000, status: '거래완료' },
      { channel: '실제 거래 완료 (Mock)', label: 'A급 생활기스·정품 인증 실거래', price: 235000, status: '거래완료' },
      { channel: '판매자 희망가 (Mock)', label: '미체결 호가 평균 (협상 전)', price: 279000, status: '희망가' },
    ],
  },
  {
    id: 'iphone',
    keywords: ['아이폰', 'iphone', '스마트폰', '휴대폰', '핸드폰', '갤럭시'],
    displayName: '아이폰 16 (128GB 자급제)',
    category: '스마트폰·모바일',
    emoji: '📱',
    naverNewAvg: 1210000,
    completedTradeAvg: 980000,
    completedTradeRange: { min: 920000, max: 1050000 },
    sellerAskingAvg: 1070000,
    demandScore: 90,
    supplyEaseScore: 62,
    pricePressure: '강한 수요 · 완만한 하락(주기적)',
    pressureSummary:
      '항상 찾는 사람이 많지만 매년 가을 신제품이 출시되기 때문에 시간이 지날수록 점진적으로 시세가 내려가는 구조예요.',
    manufacturingDifficulty: '높아지는 중 (AI 칩·카메라 모듈 고도화)',
    manufacturingSummary:
      '온디바이스 AI용 첨단 3나노 반도체 칩셋, 고배율 카메라 센서, OLED 디스플레이 원가 비중이 높아 제조 난이도와 부품 단가가 꾸준히 상승하고 있어요.',
    costTrends: [
      { name: '첨단 3nm 모바일 AP 반도체', direction: 'up', change: '+12%', reason: 'AI 연산용 최신 파운드리 공정 단가 상승' },
      { name: 'OLED 디스플레이 패널', direction: 'flat', change: '+2%', reason: '고주사율·고휘도 패널 공급 안정' },
      { name: '카메라 광학 센서·모듈', direction: 'up', change: '+6%', reason: '고화소·손떨림 보정 부품 고도화' },
      { name: '메모리(RAM/저장장치) & 환율', direction: 'up', change: '+8%', reason: 'AI용 메모리 수요 및 환율 영향' },
    ],
    tenFactors: [
      { id: 1, name: '수요', impact: '상승', strength: 5, note: '중고폰 시장에서 가장 거래 회전율이 빠른 최상위 수요 품목' },
      { id: 2, name: '공급', impact: '하락', strength: 4, note: '신제품 교체기마다 대량 중고 매물이 쏟아지며 공급 증가' },
      { id: 3, name: '제품 상태', impact: '하락', strength: 5, note: '배터리 성능 최대치(%), 액정 잔기스, 수리 이력이 시세를 결정' },
      { id: 4, name: '브랜드 가치', impact: '상승', strength: 5, note: '타 브랜드 대비 중고 감가율이 낮아 가격 방어가 매우 뛰어남' },
      { id: 5, name: '신제품 출시', impact: '하락', strength: 5, note: '매년 9월 신작 발표 전후로 기존 모델 시세가 계단식 하락' },
      { id: 6, name: '희소성', impact: '상승', strength: 3, note: '인기 색상(화이트·티타늄 등) 및 대용량 자급제는 프리미엄 형성' },
      { id: 7, name: '계절성', impact: '상승', strength: 4, note: '수능 직후(11~12월)와 새 학기(2~3월) 청소년 교체 수요 급증' },
      { id: 8, name: '유행', impact: '상승', strength: 4, note: '카메라 색감·에어드롭 등 10대 커뮤니티 내 높은 선호도' },
      { id: 9, name: '경쟁 제품', impact: '하락', strength: 3, note: '갤럭시 S 시리즈 AI 기능 강화 및 통신사 공시지원금 확대' },
      { id: 10, name: '경제 상황', impact: '상승', strength: 4, note: '고물가·고환율로 100만원대 신품 부담이 커지며 리퍼·중고 수요 증가' },
    ],
    fourDimensions: {
      economic: {
        title: '경제적 요인',
        subtitle: '수요 · 공급 · 물가 · 구매력',
        points: [
          '수요·공급: 연중 내내 수요가 높지만 매년 신작 출시 직후 중고 공급이 폭증해 가격 변곡점이 생겨요.',
          '물가·환율: 미국 달러 기준 출고가 책정 때문에 원/달러 환율 상승이 국내 가격에 바로 반영됩니다.',
          '구매력: 고가 기기일수록 카드 할인, 자급제 특가, 중고 실거래 비교가 구매 결정의 핵심이에요.',
        ],
      },
      product: {
        title: '제품적 요인',
        subtitle: '품질 · 성능 · 내구성 · 세부 상태',
        points: [
          '모델·저장용량: 일반/프로 라인업과 128GB·256GB 용량 차이가 15~30만원 시세 차이를 만듭니다.',
          '배터리 효율: 설정의 배터리 성능 최대치 90% 이상 여부가 중고 시세의 핵심 지표예요.',
          '외관·정품/수리 이력: 사설 수리 여부, 침수 라벨, 자급제(선택약정 가능) 여부가 매우 중요해요.',
        ],
      },
      market: {
        title: '시장적 요인',
        subtitle: '경쟁 제품 · 유행 · 신제품 출시 · 희소성',
        points: [
          '신제품 출시: 신모델 공개 1개월 전후가 직전 세대를 가장 합리적으로 살 수 있는 타이밍이에요.',
          '경쟁 제품: 갤럭시 AI·폴더블 신작 할인 프로모션이 시장 전체 가격 경쟁을 유도합니다.',
          '희소성: 출시 초기 인기 컬러·자급제 물량 부족 시 일시적인 웃돈 거래가 발생하기도 해요.',
        ],
      },
      external: {
        title: '외부적 요인',
        subtitle: '계절 · 기술 발전 · 브랜드 이미지 · 사회적 이슈',
        points: [
          '계절성: 수능 종료 후와 졸업·입학 시즌에 구매 수요가 뚜렷하게 증가합니다.',
          '기술 발전: 온디바이스 AI 지원 여부와 장기 OS 업데이트 지원 기간이 중고 수명을 늘려줘요.',
          '사회적 이슈: 글로벌 반도체 공급망 이슈나 관세·환율 뉴스에 민감하게 반응하는 품목이에요.',
        ],
      },
    },
    mockListings: [
      { channel: '네이버 쇼핑 (Mock)', label: '자급제 신품 최저가 평균', price: 1210000, status: '신품' },
      { channel: '실제 거래 완료 (Mock)', label: '배터리 97%·무기스 자급제 실거래', price: 1010000, status: '거래완료' },
      { channel: '실제 거래 완료 (Mock)', label: '배터리 91%·생활기스 실거래', price: 950000, status: '거래완료' },
      { channel: '판매자 희망가 (Mock)', label: '미체결 호가 평균 (협상 전)', price: 1070000, status: '희망가' },
    ],
  },
  {
    id: 'sneakers',
    keywords: ['신발', '운동화', '스니커즈', '나이키', '조던', '덩크', '뉴발란스', '아디다스', '아식스'],
    displayName: '인기 스니커즈 (나이키·뉴발란스 등)',
    category: '패션·스니커즈',
    emoji: '👟',
    naverNewAvg: 159000,
    completedTradeAvg: 138000,
    completedTradeRange: { min: 119000, max: 165000 },
    sellerAskingAvg: 168000,
    demandScore: 78,
    supplyEaseScore: 54,
    pricePressure: '사이즈·컬러별 양극화',
    pressureSummary:
      '인기 황금 사이즈(240~275mm)와 콜라보 컬러는 공급이 부족해 웃돈이 붙는 반면, 일반 컬러는 리스탁(재입고) 시 빠르게 안정돼요.',
    manufacturingDifficulty: '보통 (인건비·친환경 소재·물류비 영향)',
    manufacturingSummary:
      '신발 자체의 기술 장벽보다는 천연/합성 가죽·쿠셔닝 폼 단가, 해외 공장 인건비와 해상 물류비가 제조 원가를 움직이는 핵심 요인이에요.',
    costTrends: [
      { name: '미드솔 쿠셔닝 폼·고무 원료', direction: 'up', change: '+4%', reason: '석유화학 기반 고기능 폼 단가 변동' },
      { name: '가죽·메쉬·친환경 리사이클 원단', direction: 'up', change: '+5%', reason: '친환경 인증 소재 적용 확대' },
      { name: '해외 생산 인건비 및 봉제 공정', direction: 'up', change: '+6%', reason: '동남아 주요 생산 거점 임금 상승' },
      { name: '글로벌 해상 운임·물류비', direction: 'down', change: '-3%', reason: '물류 병목 완화 및 직배송 효율화' },
    ],
    tenFactors: [
      { id: 1, name: '수요', impact: '상승', strength: 4, note: '황금 사이즈(240~275mm)에 구매 수요가 집중되어 가격 격차 발생' },
      { id: 2, name: '공급', impact: '상승', strength: 4, note: '한정 수량 드롭(Draw) 모델은 공급 제한으로 리셀가 형성' },
      { id: 3, name: '제품 상태', impact: '하락', strength: 5, note: '새상품(탭·박스 포함) vs 실착 중고의 시세 차이가 매우 큼' },
      { id: 4, name: '브랜드 가치', impact: '상승', strength: 5, note: '나이키·뉴발란스·아식스 등 브랜드 헤리티지가 시세의 기본 바탕' },
      { id: 5, name: '신제품 출시', impact: '하락', strength: 3, note: '유사 컬러 리스탁(재발매) 소식이 뜨면 기존 리셀가가 즉시 하락' },
      { id: 6, name: '희소성', impact: '상승', strength: 5, note: '콜라보·한정판 넘버링 여부가 시세를 정가 이상으로 끌어올림' },
      { id: 7, name: '계절성', impact: '상승', strength: 4, note: '봄·가을 야외활동기, 신학기, 여름 메쉬/겨울 방한화 등 계절 영향 큼' },
      { id: 8, name: '유행', impact: '상승', strength: 5, note: '셀럽·인플루언서 착용 여부에 따라 단기간에 시세가 급등·급락' },
      { id: 9, name: '경쟁 제품', impact: '하락', strength: 4, note: '러닝화·고프코어 등 대체 트렌드 부상 시 기존 인기 모델 가격 하락' },
      { id: 10, name: '경제 상황', impact: '하락', strength: 3, note: '소비 심리 위축 시 고가 리셀 스니커즈 프리미엄이 가장 먼저 빠짐' },
    ],
    fourDimensions: {
      economic: {
        title: '경제적 요인',
        subtitle: '수요 · 공급 · 물가 · 구매력',
        points: [
          '수요·공급: 정가 발매 수량 대비 원하는 사람이 많으면 리셀가가 오르고, 재입고되면 즉시 정가 이하로 내려와요.',
          '구매력: 경기 침체나 용돈 부담이 커질수록 고가 리셀 프리미엄이 빠르게 식는 특징이 있어요.',
          '물가·환율: 글로벌 브랜드 정가가 환율과 원가 상승을 반영해 꾸준히 오르는 추세입니다.',
        ],
      },
      product: {
        title: '제품적 요인',
        subtitle: '품질 · 성능 · 내구성 · 세부 상태',
        points: [
          '사이즈·착화감: 발볼·쿠셔닝(러닝/워킹 성능)과 내구성이 좋은 모델은 유행이 지나도 꾸준히 거래돼요.',
          '상태·구성품: 신발 박스 훼손 여부, 나코탭/정품 택, 여분 신발끈, 밑창 마모도가 핵심 가격 기준이에요.',
          '정품 검수: 가품 리스크 때문에 정품 검수 플랫폼 실거래 체결가가 기준 시세 역할을 합니다.',
        ],
      },
      market: {
        title: '시장적 요인',
        subtitle: '경쟁 제품 · 유행 · 신제품 출시 · 희소성',
        points: [
          '유행 주기: SNS·연예인 착용 직후 급등했다가 유행이 지나면 반값 가까이 떨어지기도 하므로 주의가 필요해요.',
          '희소성 & 재발매: 한정판은 비싸지만, 인기 모델은 브랜드가 다시 발매(리스탁)하는 순간 시세가 내려갑니다.',
          '경쟁 제품: 아식스·살로몬·뉴발란스 등 대체 인기 브랜드가 많아 합리적 대안을 찾기 좋아요.',
        ],
      },
      external: {
        title: '외부적 요인',
        subtitle: '계절 · 기술 발전 · 브랜드 이미지 · 사회적 이슈',
        points: [
          '계절성: 통기성 메쉬 운동화는 봄·여름, 스웨이드·부츠류는 가을·겨울에 시세가 올라가요.',
          '브랜드 이미지: 협업(콜라보) 스토리와 브랜드 평판이 가격 프리미엄을 크게 좌우합니다.',
          '사회적 이슈: 친환경 비건 가죽, 러닝 크루 열풍 같은 라이프스타일 트렌드가 수요를 바꿉니다.',
        ],
      },
    },
    mockListings: [
      { channel: '네이버 쇼핑 (Mock)', label: '공식 정가·온라인 평균가', price: 159000, status: '신품' },
      { channel: '실제 거래 완료 (Mock)', label: '새상품 검수완료 최근 체결가', price: 145000, status: '거래완료' },
      { channel: '실제 거래 완료 (Mock)', label: '단순 시착·풀박스 실거래', price: 131000, status: '거래완료' },
      { channel: '판매자 희망가 (Mock)', label: '리셀 희망 등록가 평균', price: 168000, status: '희망가' },
    ],
  },
  {
    id: 'ipad',
    keywords: ['아이패드', 'ipad', '태블릿', '갤럭시탭', '노트북', '맥북'],
    displayName: '아이패드 에어 / 학습용 태블릿',
    category: '학습·태블릿 IT',
    emoji: '💻',
    naverNewAvg: 899000,
    completedTradeAvg: 710000,
    completedTradeRange: { min: 650000, max: 770000 },
    sellerAskingAvg: 785000,
    demandScore: 84,
    supplyEaseScore: 70,
    pricePressure: '신학기 상승 · 평소 안정',
    pressureSummary:
      '디지털 필기·인강 수요가 높아 신학기 직전에는 시세가 오르지만, 평소에는 공급이 넉넉해 실거래가가 안정적으로 형성돼요.',
    manufacturingDifficulty: '조금 어려워지는 중 (대형 패널·M칩 원가)',
    manufacturingSummary:
      '고해상도 디스플레이 패널과 노트북급 고성능 칩셋 탑재로 부품 단가가 높아졌으나, 공급망 자체는 안정적이에요.',
    costTrends: [
      { name: '고성능 M시리즈/모바일 칩셋', direction: 'up', change: '+9%', reason: 'AI 및 멀티태스킹 성능 고도화' },
      { name: '대형 LCD/OLED 디스플레이', direction: 'up', change: '+5%', reason: '고주사율·반사방지 코팅 적용' },
      { name: '알루미늄 유니바디 외장재', direction: 'flat', change: '+1%', reason: '재활용 알루미늄 공정 안정' },
      { name: '수입 물류 및 환율 영향', direction: 'up', change: '+6%', reason: '원/달러 환율 강세 반영' },
    ],
    tenFactors: [
      { id: 1, name: '수요', impact: '상승', strength: 4, note: '필기·인강·그림 작업용으로 중고등·대학생 수요 꾸준' },
      { id: 2, name: '공급', impact: '중립', strength: 3, note: '교육할인·신모델 교체 매물이 꾸준히 유입됨' },
      { id: 3, name: '제품 상태', impact: '하락', strength: 5, note: '화면 휘어짐, 펜슬 자석 흔적, 배터리 사이클에 따라 시세 차이' },
      { id: 4, name: '브랜드 가치', impact: '상승', strength: 5, note: '굿노트·프로크리에이트 등 학습 앱 생태계로 높은 가치 유지' },
      { id: 5, name: '신제품 출시', impact: '하락', strength: 4, note: '신세대 출시 시 이전 세대 리퍼/중고 가격 즉시 조정' },
      { id: 6, name: '희소성', impact: '중립', strength: 2, note: '셀룰러 모델이나 펜슬 일괄 구성은 상대적으로 빠르게 거래됨' },
      { id: 7, name: '계절성', impact: '상승', strength: 5, note: '1~3월 입학·새학기 교육할인 시즌에 검색량과 거래량 폭증' },
      { id: 8, name: '유행', impact: '상승', strength: 4, note: '디지털 다이어리·태블릿 필기 문화 확산' },
      { id: 9, name: '경쟁 제품', impact: '하락', strength: 4, note: '갤럭시 탭(S펜 기본 포함)과 가성비 경쟁' },
      { id: 10, name: '경제 상황', impact: '상승', strength: 3, note: '환율 상승 시 신품가 부담으로 중고 거래 관심 증가' },
    ],
    fourDimensions: {
      economic: {
        title: '경제적 요인',
        subtitle: '수요 · 공급 · 물가 · 구매력',
        points: [
          '수요·공급: 학습 필수 기기로 수요가 탄탄하며, 교육할인 시즌 이후 중고 매물이 늘어납니다.',
          '물가·환율: 수입 IT 기기라 환율 변동이 신품가와 중고 시세에 함께 영향을 줘요.',
          '구매력: 펜슬·키보드 액세서리 비용까지 합쳐 총 예산을 계산해야 현명해요.',
        ],
      },
      product: {
        title: '제품적 요인',
        subtitle: '품질 · 성능 · 내구성 · 세부 상태',
        points: [
          '세대·칩셋: M1/M2 등 칩셋 세대와 저장용량(64GB/128GB/256GB)이 핵심 시세 기준이에요.',
          '외관·디스플레이: 본체 휨(벤딩) 여부, 액정 빛샘·기스, 배터리 사이클 횟수를 꼭 확인해야 해요.',
          '구성품·정품: 애플펜슬 호환 세대 여부, 정품 충전기·박스 포함 시 체감 가치가 올라갑니다.',
        ],
      },
      market: {
        title: '시장적 요인',
        subtitle: '경쟁 제품 · 유행 · 신제품 출시 · 희소성',
        points: [
          '경쟁 제품: S펜이 기본 제공되는 갤럭시 탭과 비교하며 총비용을 따져보는 소비자가 많아요.',
          '신제품 출시: 새 모델 발표 시 직전 세대 중고 매물이 쏟아지며 좋은 가격대가 열립니다.',
          '유행: 공부 브이로그·디지털 필기 트렌드가 수요를 꾸준히 지탱하고 있어요.',
        ],
      },
      external: {
        title: '외부적 요인',
        subtitle: '계절 · 기술 발전 · 브랜드 이미지 · 사회적 이슈',
        points: [
          '계절성: 신학기(2~3월)에 가장 비싸고, 방학 비수기(5~6월)에 상대적으로 차분해져요.',
          '기술 발전: AI 필기·멀티태스킹 기능 지원 여부가 장기 사용 가치를 결정합니다.',
          '사회적 이슈: 디지털 교과서 도입 등 교육 환경 변화가 장기 수요를 자극하고 있어요.',
        ],
      },
    },
    mockListings: [
      { channel: '네이버 쇼핑 (Mock)', label: '신품 온라인 평균가', price: 899000, status: '신품' },
      { channel: '실제 거래 완료 (Mock)', label: 'S급 필름부착·풀박스 실거래', price: 735000, status: '거래완료' },
      { channel: '실제 거래 완료 (Mock)', label: 'A급 본품·케이스 포함 실거래', price: 685000, status: '거래완료' },
      { channel: '판매자 희망가 (Mock)', label: '미체결 호가 평균 (협상 전)', price: 785000, status: '희망가' },
    ],
  },
];

function buildGenericProfile(query, fallbackAmount) {
  const cleanName = query.trim() || '관심 위시리스트 상품';
  const basePrice = Math.max(20000, Number(fallbackAmount) || 120000);
  const completedAvg = Math.round((basePrice * 0.86) / 1000) * 1000;
  const askingAvg = Math.round((basePrice * 0.96) / 1000) * 1000;
  const minTrade = Math.round((completedAvg * 0.88) / 1000) * 1000;
  const maxTrade = Math.round((completedAvg * 1.1) / 1000) * 1000;

  return {
    id: 'custom',
    displayName: cleanName,
    category: '맞춤 위시리스트 품목',
    emoji: '🛍️',
    naverNewAvg: basePrice,
    completedTradeAvg: completedAvg,
    completedTradeRange: { min: minTrade, max: maxTrade },
    sellerAskingAvg: askingAvg,
    demandScore: 72,
    supplyEaseScore: 66,
    pricePressure: '수요·공급 균형 (관찰 구간)',
    pressureSummary: `"${cleanName}"은(는) 신품과 실거래 가격 차이를 비교해 보면 평균 약 ${Math.round(((basePrice - completedAvg) / basePrice) * 100)}% 절약 여지가 있는 구간이에요.`,
    manufacturingDifficulty: '보통 (원자재·물류비에 따라 완만히 변동)',
    manufacturingSummary:
      '핵심 원자재 가격, 생산 인건비, 환율 및 물류비 흐름이 제조 원가를 결정해요. 대량 생산 품목일수록 원가는 안정되지만, 수입 부품 비중이 높으면 환율 영향을 받습니다.',
    costTrends: [
      { name: '핵심 원자재·부품 단가', direction: 'up', change: '+4%', reason: '글로벌 원자재 및 물가 흐름 반영' },
      { name: '제조 공정·인건비', direction: 'up', change: '+3%', reason: '생산 품질 관리 및 인건비 상승' },
      { name: '포장·친환경 소재 비용', direction: 'flat', change: '+1%', reason: '패키징 단가 안정 추세' },
      { name: '유통·배송 및 환율 비용', direction: 'up', change: '+5%', reason: '환율 및 택배·물류 단가 영향' },
    ],
    tenFactors: [
      { id: 1, name: '수요', impact: '상승', strength: 4, note: '원하는 사람이 많아질수록 가격 상승 압력이 커짐' },
      { id: 2, name: '공급', impact: '하락', strength: 3, note: '시중에 매물·재고가 많아지면 가격이 자연스럽게 내려감' },
      { id: 3, name: '제품 상태', impact: '하락', strength: 5, note: '사용감, 작동 성능, 구성품 및 정품 여부가 시세를 크게 가름' },
      { id: 4, name: '브랜드 가치', impact: '상승', strength: 4, note: '인지도와 신뢰도가 높은 브랜드일수록 중고 시세가 잘 유지됨' },
      { id: 5, name: '신제품 출시', impact: '하락', strength: 4, note: '후속 모델이 나오면 기존 제품 가격은 빠르게 하락하는 경향' },
      { id: 6, name: '희소성', impact: '상승', strength: 3, note: '한정판·단종 인기 모델은 구하기 어려워 프리미엄이 붙음' },
      { id: 7, name: '계절성', impact: '중립', strength: 3, note: '신학기·방학·명절·계절 변화에 따라 수요가 출렁임' },
      { id: 8, name: '유행', impact: '상승', strength: 4, note: 'SNS·유튜브에서 화제가 되면 단기 시세가 급등할 수 있음' },
      { id: 9, name: '경쟁 제품', impact: '하락', strength: 3, note: '비슷한 성능의 더 저렴한 대체재가 나오면 가격 상승이 억제됨' },
      { id: 10, name: '경제 상황', impact: '중립', strength: 4, note: '기준금리·소비자물가·환율 변화가 구매력과 출고가에 영향' },
    ],
    fourDimensions: {
      economic: {
        title: '경제적 요인',
        subtitle: '수요 · 공급 · 물가 · 구매력',
        points: [
          '수요·공급: 사고 싶은 사람(수요)과 팔려는 물량(공급)의 균형점이 곧 현재 시세예요.',
          '물가·구매력: 전체 물가가 오르고 용돈 여유가 줄면 필수품 외 품목의 가격 상승이 둔화돼요.',
        ],
      },
      product: {
        title: '제품적 요인',
        subtitle: '품질 · 성능 · 내구성 · 세부 상태',
        points: [
          '품질·내구성: 오래 써도 고장이 적고 성능 저하가 작은 제품일수록 시세가 높게 유지됩니다.',
          '상태·구성품·정품: 외관 상태, 박스·부속품 유무, 정품 인증 여부가 실제 거래가를 결정해요.',
        ],
      },
      market: {
        title: '시장적 요인',
        subtitle: '경쟁 제품 · 유행 · 신제품 출시 · 희소성',
        points: [
          '경쟁 제품·신제품: 더 좋은 신제품이나 가성비 경쟁작이 등장하면 기존 시세는 하락 압력을 받아요.',
          '유행·희소성: 구하기 어렵거나 지금 유행하는 아이템은 단기적으로 가격이 치솟을 수 있어요.',
        ],
      },
      external: {
        title: '외부적 요인',
        subtitle: '계절 · 기술 발전 · 브랜드 이미지 · 사회적 이슈',
        points: [
          '계절·이슈: 시즌 수요나 사회적 트렌드 변화에 따라 같은 물건도 시기에 따라 가격이 달라져요.',
          '기술·브랜드: 새로운 기술 등장과 브랜드 평판 변화가 장기적인 시세 방향을 만듭니다.',
        ],
      },
    },
    mockListings: [
      { channel: '네이버 쇼핑 (Mock)', label: '신품 예상 평균가', price: basePrice, status: '신품' },
      { channel: '실제 거래 완료 (Mock)', label: '상태 양호 최근 실거래', price: completedAvg, status: '거래완료' },
      { channel: '실제 거래 완료 (Mock)', label: '보통 상태 최근 실거래', price: minTrade, status: '거래완료' },
      { channel: '판매자 희망가 (Mock)', label: '미체결 호가 평균 (협상 전)', price: askingAvg, status: '희망가' },
    ],
  };
}

/**
 * 품목명과 현재 ECOS 거시지표를 받아 시세 & 가격 변동 요인 분석 데이터 반환
 * (추후 네이버 쇼핑 API 연동 시 이 함수 내부만 교체하면 UI는 그대로 유지됨)
 */
export async function fetchProductMarketAnalysis(query, { fallbackAmount = 180000, marketIndicators } = {}) {
  const normalized = String(query || '').trim().toLowerCase();

  // 향후 네이버 쇼핑 API 비동기 요청을 대비한 구조 (Mock 응답)
  const matched = PRODUCT_PROFILES.find((profile) =>
    profile.keywords.some((kw) => normalized.includes(kw.toLowerCase()))
  );

  const baseProfile = matched ? { ...matched } : buildGenericProfile(query, fallbackAmount);

  // 현재 ECOS 거시지표(금리·물가·환율)를 10번 요소(경제 상황) 및 경제적 요인에 실시간 반영
  const rateVal = marketIndicators?.baseRate?.value;
  const cpiYoy = marketIndicators?.cpi?.yoyRate;
  const fxVal = marketIndicators?.exchangeRate?.value;

  const macroNote =
    rateVal !== undefined && fxVal !== undefined
      ? `현재 기준금리 ${rateVal.toFixed(2)}% · 물가 ${cpiYoy !== null && cpiYoy !== undefined ? `${cpiYoy >= 0 ? '+' : ''}${cpiYoy}%` : '안정'} · 환율 ${Math.round(fxVal).toLocaleString()}원 흐름이 수입 원가와 소비 심리에 영향을 주고 있어요.`
      : null;

  const enrichedTenFactors = baseProfile.tenFactors.map((factor) =>
    factor.id === 10 && macroNote ? { ...factor, note: `${factor.note} (${macroNote})` } : factor
  );

  const askingDiff = Math.max(0, baseProfile.sellerAskingAvg - baseProfile.completedTradeAvg);
  const askingDiffPct =
    baseProfile.completedTradeAvg > 0
      ? Math.round((askingDiff / baseProfile.completedTradeAvg) * 100)
      : 0;

  return {
    ...baseProfile,
    query: query?.trim() || baseProfile.displayName,
    tenFactors: enrichedTenFactors,
    sourceMode: NAVER_API_CONFIG.mode,
    priceGapInsight: `판매자 희망가(${baseProfile.sellerAskingAvg.toLocaleString()}원)는 실제 거래 완료가(${baseProfile.completedTradeAvg.toLocaleString()}원)보다 평균 ${askingDiff.toLocaleString()}원(+${askingDiffPct}%) 더 높게 올라와 있어요. 시세를 판단할 때는 '올려둔 가격'이 아니라 반드시 '실제로 팔린 가격(거래 완료가)'을 기준으로 봐야 합니다!`,
    coreFormulaExplanation:
      '시세 = 사람들이 그 물건을 얼마나 원하고(수요), 얼마나 쉽게 구할 수 있는가(공급). 원하는 사람이 많고 구하기 어려울수록 가격은 오르고, 쉽게 구할 수 있거나 대체품이 많으면 가격은 내려갑니다.',
  };
}

export const QUICK_ANALYZE_PRESETS = [
  { name: '에어팟 프로 2세대', amount: 245000, emoji: '🎧' },
  { name: '아이폰 16', amount: 980000, emoji: '📱' },
  { name: '나이키 덩크 로우 운동화', amount: 138000, emoji: '👟' },
  { name: '아이패드 에어', amount: 710000, emoji: '💻' },
];

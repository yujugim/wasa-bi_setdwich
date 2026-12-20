/**
 * What If? 청소년 맞춤형 무한 생성 & 랜덤 금융 위기 시나리오 엔진
 * - 소비 습관, 금리·예적금, 할부·BNPL 함정, 불법 사금융·소액결제 리스크, 인플레이션, 세금·고정지출 포함
 */

const DYNAMIC_ITEMS = ['한정판 스니커즈', '아이돌 시즌그리팅', '무선 게이밍 마우스', '인기 브랜드 후드티'];
const DYNAMIC_SNACKS = ['편의점 신상 디저트', '프랜차이즈 버블티', '야식 떡볶이 세트', '카페 시즌 음료'];

const SCENARIO_TEMPLATES = [
  {
    id: 'impulse_limited_drop',
    category: '소비 습관',
    icon: '🛍️',
    build: () => {
      const item = DYNAMIC_ITEMS[Math.floor(Math.random() * DYNAMIC_ITEMS.length)];
      const price = (Math.floor(Math.random() * 5) + 4) * 10000; // 40,000 ~ 80,000원
      return {
        title: `오늘 밤 마감! "${item}" 한정 세일 알림`,
        description: `SNS에서 딱 오늘만 ${price.toLocaleString()}원에 파는 "${item}" 광고가 떴어요! 지금 안 사면 품절될 것 같아 손가락이 근질거려요.`,
        choices: [
          {
            label: '24시간 룰! 장바구니에만 넣고 하루 참기',
            hint: '충동구매 방어 · 저축 보너스',
            effects: { cash: 0, savings: 15000, condition: 4, stress: -4, credit: 1 },
            feedback: '하루를 참았더니 충동이 싹 사라졌어요! 아낀 돈 일부를 예금에 넣는 성숙한 선택이었어요.',
            lesson: '충동구매는 24시간만 미뤄도 70% 이상 줄일 수 있어요.',
          },
          {
            label: '지금 바로 결제! 내 기분이 우선이야',
            hint: `현금 -${price.toLocaleString()}원 · 일시적 기분 상승`,
            effects: { cash: -price, savings: 0, condition: 8, stress: -6, credit: 0 },
            feedback: `물건을 받아 기분은 좋지만, 현금 ${price.toLocaleString()}원이 한 번에 빠져나가 고정 지출 압박이 커졌어요.`,
            lesson: '예산 밖 지출은 다음 고정 지출일(월세·세금)에 유동성 위기를 부를 수 있어요.',
          },
          {
            label: '중고 실거래가 먼저 검색해보고 30% 싸게 사기',
            hint: `현금 -${Math.round(price * 0.7).toLocaleString()}원 · 합리적 소비`,
            effects: { cash: -Math.round(price * 0.7), savings: 0, condition: 5, stress: -2, credit: 1 },
            feedback: '실거래 시세를 비교해 30% 아껴 구매했어요! 똑똑한 가격 비교 능력이 빛났네요.',
            lesson: '정가보다 실제 거래 시세를 비교하면 같은 만족을 더 낮은 비용으로 얻을 수 있어요.',
          },
        ],
      };
    },
  },
  {
    id: 'bnpl_installment_trap',
    category: '할부의 함정',
    icon: '💳',
    build: () => {
      const monthlyFee = (Math.floor(Math.random() * 3) + 2) * 10000; // 2만~4만원
      const totalFee = monthlyFee * 6;
      return {
        title: '달콤한 "월 0원? 6개월 무이자 할부 / 후불결제" 유혹',
        description: `총 ${totalFee.toLocaleString()}원짜리 기기를 지금 돈 한 푼 없이 "매달 ${monthlyFee.toLocaleString()}원씩만 내면 된다"는 후불결제(BNPL) 제안이 왔어요.`,
        choices: [
          {
            label: '거절하고 목표 금액 모일 때까지 현금 저축하기',
            hint: '고정지출 0원 유지 · 신용점수 상승',
            effects: { cash: 0, savings: 10000, condition: 2, stress: -3, credit: 2 },
            feedback: '미래의 용돈을 미리 당겨 쓰지 않았어요! 빚 없는 가벼운 현금 흐름을 지켰습니다.',
            lesson: '무이자 할부도 결국 미래의 고정 지출(빚)이에요. 여러 개가 쌓이면 감당하기 어려워져요.',
          },
          {
            label: '부담 없겠지! 6개월 후불결제 바로 신청',
            hint: `매달 고정비 증가 · 부채 +${totalFee.toLocaleString()}원`,
            effects: { cash: 0, debt: totalFee, condition: 6, stress: 12, credit: -1 },
            feedback: '당장은 공짜 같았지만 부채가 늘어나고 매달 고정 지출 압박이 커졌어요.',
            lesson: '선구매 후결제(BNPL)는 연체 시 높은 수수료와 신용 하락으로 이어질 수 있어요.',
          },
        ],
      };
    },
  },
  {
    id: 'illegal_micro_loan',
    category: '사금융·소액결제 위험',
    icon: '🚨',
    build: () => {
      const needCash = 50000;
      return {
        title: '[경고] SNS "수수료 20% 대리입금(댈입) · 휴대폰 소액결제 현금화"',
        description: `급하게 ${needCash.toLocaleString()}원이 필요한 순간, SNS DM으로 "학생도 신분증 없이 바로 빌려주고 이틀 뒤 15,000원만 더 갚으면 된다"는 달콤한 메시지가 왔어요!`,
        choices: [
          {
            label: '즉시 차단하고 안전하게 기존 예금/알바 활용하기',
            hint: '불법 사금융 원천 차단 · 안전 확보',
            effects: { cash: 15000, savings: 0, condition: -4, stress: -4, credit: 2 },
            feedback: '연이율 수천%에 달하는 불법 대리입금 사기를 완벽히 피했어요! 안전한 정식 경로를 선택했습니다.',
            lesson: 'SNS 대리입금·소액결제 현금화는 대표적인 불법 사금융으로 협박과 빚 폭탄의 시작이에요.',
          },
          {
            label: '당장 급하니까 한 번만 빌려 쓰자...',
            hint: '고금리 연체 늪 · 부채 +95,000원 · 스트레스 급증',
            effects: { cash: 40000, debt: 95000, condition: -10, stress: 28, credit: -3 },
            feedback: '수수료를 떼고 4만원만 받았는데, 이틀 만에 이자와 연체료가 불어나 95,000원의 빚더미에 앉았어요!',
            lesson: '법정 최고금리(연 20%)를 넘는 개인 간 고금리 대출은 절대 이용하면 안 됩니다.',
          },
        ],
      };
    },
  },
  {
    id: 'interest_rate_shift',
    category: '금리와 예적금',
    icon: '🏦',
    build: () => {
      const ratePct = (Math.random() * 1.5 + 2.5).toFixed(2);
      const bonus = Math.floor(Math.random() * 3 + 2) * 5000;
      return {
        title: `한국은행 기준금리 ${ratePct}% 변동! 예금 통장 어떻게 할까?`,
        description: `금리가 오르면서 은행에서 특판 적금·예금 이자 우대 소식이 들려왔어요. 지금 가진 현금 일부를 묶어두면 만기 이자를 받을 수 있대요.`,
        choices: [
          {
            label: '여유 현금 40,000원을 예금에 추가 납입하기',
            hint: `현금 -40,000원 · 예금 +${(40000 + bonus).toLocaleString()}원(이자 포함)`,
            effects: { cash: -40000, savings: 40000 + bonus, condition: 2, stress: -5, credit: 2 },
            feedback: `금리 혜택을 톡톡히 챙겨 이자 +${bonus.toLocaleString()}원까지 불어났어요!`,
            lesson: '금리가 높을 때는 소비를 조금 줄이고 예·적금을 활용하면 돈이 스스로 일하게 만들 수 있어요.',
          },
          {
            label: '비상 상황을 위해 현금(유동성) 그대로 쥐고 있기',
            hint: '유동성 방어 · 세금/고정지출 대비',
            effects: { cash: 0, savings: 0, condition: 0, stress: -2, credit: 0 },
            feedback: '갑작스러운 고지서나 급한 지출에 바로 꺼내 쓸 수 있는 현금 유동성을 지켰어요.',
            lesson: '수익성만큼이나 언제든 쓸 수 있는 현금(유동성) 비율을 유지하는 것도 중요해요.',
          },
        ],
      };
    },
  },
  {
    id: 'inflation_snack_cost',
    category: '물가·인플레이션',
    icon: '📈',
    build: () => {
      const snack = DYNAMIC_SNACKS[Math.floor(Math.random() * DYNAMIC_SNACKS.length)];
      const rise = Math.floor(Math.random() * 15) + 12; // 12~26%
      return {
        title: `인플레이션 체감! 자주 먹던 "${snack}" 가격 ${rise}% 인상`,
        description: `원재료비와 물가가 오르면서 평소 5,000원이던 "${snack}" 가격이 훌쩍 뛰었어요. 예전처럼 사 먹으면 월말 용돈이 부족할 수 있어요.`,
        choices: [
          {
            label: '주 3회 → 주 1회로 횟수 줄이고 가성비 대체품 찾기',
            hint: '실질 구매력 방어 · 현금 +18,000원 절약',
            effects: { cash: 18000, savings: 0, condition: 2, stress: 2, credit: 1 },
            feedback: '물가 상승에 맞춰 소비 습관을 유연하게 조절해 지출 증가를 막아냈어요!',
            lesson: '인플레이션 시기에는 "같은 돈으로 살 수 있는 양"이 줄어드므로 우선순위를 다시 정해야 해요.',
          },
          {
            label: '먹고 싶은 건 참을 수 없어! 그냥 전처럼 사 먹기',
            hint: '생활비 지출 증가 · 현금 -24,000원',
            effects: { cash: -24000, savings: 0, condition: 6, stress: 4, credit: 0 },
            feedback: '입은 즐거웠지만 물가 상승분을 그대로 떠안아 통장 잔고가 빠르게 줄었어요.',
            lesson: '작은 간식비라도 물가가 오를 땐 누적 지출이 예상보다 훨씬 커집니다.',
          },
        ],
      };
    },
  },
  {
    id: 'progressive_tax_bill',
    category: '세금·고정지출',
    icon: '📩',
    build: () => {
      const tax = (Math.floor(Math.random() * 4) + 5) * 10000; // 50,000 ~ 80,000원
      return {
        title: '[긴급 고지] 고정 생활비 & 누진 재산세 납부 마감일!',
        description: `우편함에 차가운 파란색 고지서가 도착했어요. 이번 주기 세금 및 공공요금 ${tax.toLocaleString()}원을 오늘 납부해야 신용 하락을 막을 수 있어요.`,
        choices: [
          {
            label: '보유 현금으로 깔끔하게 즉시 완납하기',
            hint: `현금 -${tax.toLocaleString()}원 · 신용점수 +1`,
            effects: { cash: -tax, savings: 0, condition: 0, stress: 6, credit: 1 },
            feedback: '세금과 고정 지출을 제때 납부해 신용 등급을 튼튼하게 지켰어요.',
            lesson: '고정 지출은 피할 수 없으므로 항상 비상 현금을 미리 떼어 두어야 해요.',
          },
          {
            label: '부족한 만큼 단기 알바로 몸을 굴려 메우기',
            hint: '현금 +45,000원 순확보 · 체력 -18 · 스트레스 +12',
            effects: { cash: Math.max(-tax + 45000, -15000), savings: 0, condition: -18, stress: 12, credit: 0 },
            feedback: '땀 흘려 일해 현금은 방어했지만 캐릭터가 꽤 지쳤어요. 다음엔 휴식을 챙겨주세요!',
            lesson: '노동으로 소득을 늘릴 수 있지만, 건강과 체력을 잃으면 병원비로 더 큰 손해가 날 수 있어요.',
          },
        ],
      };
    },
  },
  {
    id: 'phishing_link_scam',
    category: '금융 보안',
    icon: '🔐',
    build: () => ({
      title: '문자 알림: "[국세청/택배] 환급금 50,000원 수령 링크 클릭"',
      description: '모르는 번호로 "미수령 환급금이 있으니 아래 단축 URL을 눌러 계좌 비밀번호를 입력하세요"라는 문자가 왔어요!',
      choices: [
        {
          label: '스미싱 의심! 링크 안 누르고 공식 앱에서 확인하기',
          hint: '금융 사기 예방 · 신용·자산 완벽 방어',
          effects: { cash: 0, savings: 5000, condition: 4, stress: -4, credit: 2 },
          feedback: '딱 봐도 수상한 스미싱 문자를 가볍게 걸러냈어요! 자산 보안 감각이 최고예요.',
          lesson: '출처 불명 URL 클릭과 비밀번호·보안카드 입력 요구는 100% 금융 사기(스미싱)예요.',
        },
        {
          label: '5만원 준다니 혹시 모르니까 눌러볼까?',
          hint: '소액결제 피해 · 현금 -60,000원 · 스트레스 +22',
          effects: { cash: -60000, savings: 0, condition: -8, stress: 22, credit: -2 },
          feedback: '악성 앱이 설치되어 나도 모르게 소액결제 60,000원이 빠져나가 버렸어요!',
          lesson: '공공기관이나 은행은 절대 문자 링크로 계좌 비밀번호나 인증번호를 요구하지 않아요.',
        },
      ],
    }),
  },
  {
    id: 'part_time_wage_rule',
    category: '근로·소득 관리',
    icon: '💼',
    build: () => {
      const wage = (Math.floor(Math.random() * 4) + 5) * 10000;
      return {
        title: `주말 단기 알바 정산! 정당한 급여 ${wage.toLocaleString()}원 입금`,
        description: `열심히 일한 보람으로 정당한 급여 ${wage.toLocaleString()}원이 들어왔어요! 근로계약서도 꼼꼼히 챙겼죠. 이 돈을 어떻게 배분할까요?`,
        choices: [
          {
            label: '선저축 후소비! 절반은 예금, 절반은 현금 보유',
            hint: `현금 +${Math.round(wage / 2).toLocaleString()}원 · 예금 +${Math.round(wage / 2).toLocaleString()}원`,
            effects: {
              cash: Math.round(wage / 2),
              savings: Math.round(wage / 2),
              condition: -6,
              stress: -5,
              credit: 2,
            },
            feedback: '월급의 절반을 먼저 저축하고 나머지로 생활하는 황금 습관을 실천했어요!',
            lesson: '돈을 모으는 가장 확실한 방법은 "쓰고 남은 돈을 저축"이 아니라 "저축하고 남은 돈을 쓰는 것"이에요.',
          },
          {
            label: '수고한 나에게 선물! 전액 현금으로 쓰기 준비',
            hint: `현금 +${wage.toLocaleString()}원 · 체력 회복`,
            effects: { cash: wage, savings: 0, condition: 4, stress: -8, credit: 0 },
            feedback: '현금이 두둑해져서 기분은 최고지만, 저축 습관은 다음 기회로 미뤘어요.',
            lesson: '소득이 늘었을 때 소비도 같이 늘어나면 자산이 쌓이기 어려워요.',
          },
        ],
      };
    },
  },
];

export function generateRandomScenario(recentIds = []) {
  const candidates = SCENARIO_TEMPLATES.filter((t) => !recentIds.includes(t.id));
  const pool = candidates.length > 0 ? candidates : SCENARIO_TEMPLATES;
  const picked = pool[Math.floor(Math.random() * pool.length)];
  const built = picked.build();

  return {
    id: `${picked.id}_${Date.now()}`,
    templateId: picked.id,
    category: picked.category,
    icon: picked.icon,
    ...built,
  };
}

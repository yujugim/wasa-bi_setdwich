const ECOS_API_KEY = import.meta.env.VITE_ECOS_API_KEY;
const ECOS_BASE_PATH = '/ecos';

function assertApiKey() {
  if (!ECOS_API_KEY || ECOS_API_KEY.trim() === '') {
    throw new Error('VITE_ECOS_API_KEY가 .env 파일에 설정되어 있지 않습니다.');
  }
  return ECOS_API_KEY.trim();
}

async function requestEcos(path) {
  const response = await fetch(`${ECOS_BASE_PATH}${path}`);
  if (!response.ok) {
    throw new Error(`ECOS API HTTP 오류 (${response.status})`);
  }

  const data = await response.json();
  if (data.RESULT) {
    if (data.RESULT.CODE === 'INFO-200') {
      return {};
    }
    if (data.RESULT.CODE !== 'INFO-000') {
      throw new Error(`${data.RESULT.CODE}: ${data.RESULT.MESSAGE}`);
    }
  }

  return data;
}

/**
 * 한국은행 ECOS 통계 세부 조회 (StatisticSearch)
 * - 기준금리: statCode='722Y001', cycle='M', itemCode='0101000'
 * - 소비자물가지수(총지수): statCode='901Y009', cycle='M', itemCode='0'
 * - 원/달러 환율(월별): statCode='731Y004', cycle='M', itemCode='0000001'
 */
export async function fetchEcosStatistic({
  statCode,
  cycle = 'M',
  startDate,
  endDate,
  itemCode = '',
  startRow = 1,
  endRow = 24,
}) {
  const apiKey = assertApiKey();
  const itemSegment = itemCode ? `/${encodeURIComponent(itemCode)}` : '';
  const path = `/StatisticSearch/${encodeURIComponent(apiKey)}/json/kr/${startRow}/${endRow}/${statCode}/${cycle}/${startDate}/${endDate}${itemSegment}`;

  const data = await requestEcos(path);
  return data.StatisticSearch?.row ?? [];
}

/**
 * 한국은행 ECOS 100대 통계지표 조회 (KeyStatisticList)
 */
export async function fetchKeyStatistics({ startRow = 1, endRow = 100 } = {}) {
  const apiKey = assertApiKey();
  const path = `/KeyStatisticList/${encodeURIComponent(apiKey)}/json/kr/${startRow}/${endRow}`;

  const data = await requestEcos(path);
  return data.KeyStatisticList?.row ?? [];
}

/**
 * ECOS TIME 문자열(YYYY, YYYYMM, YYYYMMDD)을 읽기 쉬운 표기로 변환
 */
export function formatEcosTime(timeValue = '') {
  const str = String(timeValue);
  if (/^\d{6}$/.test(str)) {
    return `${str.slice(0, 4)}.${str.slice(4, 6)}`;
  }
  if (/^\d{8}$/.test(str)) {
    return `${str.slice(0, 4)}.${str.slice(4, 6)}.${str.slice(6, 8)}`;
  }
  if (/^\d{4}$/.test(str)) {
    return `${str}년`;
  }
  return str;
}

function getValidNumericRows(rows) {
  return (rows || []).filter(
    (row) => row.DATA_VALUE !== undefined && row.DATA_VALUE !== '' && !Number.isNaN(Number(row.DATA_VALUE))
  );
}

/**
 * WASA:BI 실생활 경제용 핵심 3대 시장 지표(기준금리 · 소비자물가지수 · 원/달러 환율) 일괄 조회
 */
export async function fetchMarketIndicators() {
  const [rateResult, cpiResult, fxResult] = await Promise.allSettled([
    fetchEcosStatistic({
      statCode: '722Y001',
      cycle: 'M',
      startDate: '202401',
      endDate: '202612',
      itemCode: '0101000',
      endRow: 48,
    }),
    fetchEcosStatistic({
      statCode: '901Y009',
      cycle: 'M',
      startDate: '202301',
      endDate: '202612',
      itemCode: '0',
      endRow: 60,
    }),
    fetchEcosStatistic({
      statCode: '731Y004',
      cycle: 'M',
      startDate: '202401',
      endDate: '202612',
      itemCode: '0000001',
      endRow: 100,
    }),
  ]);

  const errors = [];

  // 1. 기준금리
  let baseRate = null;
  if (rateResult.status === 'fulfilled') {
    const valid = getValidNumericRows(rateResult.value);
    if (valid.length > 0) {
      const sorted = [...valid].sort((a, b) => String(a.TIME).localeCompare(String(b.TIME)));
      const latest = sorted[sorted.length - 1];
      baseRate = {
        value: Number(latest.DATA_VALUE),
        date: formatEcosTime(latest.TIME),
        unit: latest.UNIT_NAME || '%',
        live: true,
        history: sorted.slice(-12).map((r) => ({
          date: formatEcosTime(r.TIME),
          value: Number(r.DATA_VALUE),
        })),
      };
    }
  } else {
    errors.push(`기준금리: ${rateResult.reason?.message || '조회 실패'}`);
  }

  // 2. 소비자물가지수 (CPI) & 전년동월비 상승률 계산
  let cpi = null;
  if (cpiResult.status === 'fulfilled') {
    const valid = getValidNumericRows(cpiResult.value);
    if (valid.length > 0) {
      const sorted = [...valid].sort((a, b) => String(a.TIME).localeCompare(String(b.TIME)));
      const latest = sorted[sorted.length - 1];
      const latestVal = Number(latest.DATA_VALUE);
      const latestTime = String(latest.TIME);
      let yoyRate = null;

      if (/^\d{6}$/.test(latestTime)) {
        const prevYearTime = `${Number(latestTime.slice(0, 4)) - 1}${latestTime.slice(4, 6)}`;
        const prevYearRow = sorted.find((r) => String(r.TIME) === prevYearTime);
        if (prevYearRow && Number(prevYearRow.DATA_VALUE) > 0) {
          yoyRate = Number((((latestVal - Number(prevYearRow.DATA_VALUE)) / Number(prevYearRow.DATA_VALUE)) * 100).toFixed(1));
        }
      }

      cpi = {
        value: latestVal,
        yoyRate,
        date: formatEcosTime(latest.TIME),
        unit: latest.UNIT_NAME || '2020=100',
        live: true,
        history: sorted.slice(-12).map((r) => ({
          date: formatEcosTime(r.TIME),
          value: Number(r.DATA_VALUE),
        })),
      };
    }
  } else {
    errors.push(`소비자물가지수: ${cpiResult.reason?.message || '조회 실패'}`);
  }

  // 3. 원/달러 환율
  let exchangeRate = null;
  if (fxResult.status === 'fulfilled') {
    const valid = getValidNumericRows(fxResult.value);
    if (valid.length > 0) {
      // 동일 TIME에 평균/말일 항목이 섞여 있을 경우 TIME별 마지막 값으로 정리
      const sorted = [...valid].sort((a, b) => String(a.TIME).localeCompare(String(b.TIME)));
      const byTimeMap = new Map();
      sorted.forEach((r) => {
        byTimeMap.set(String(r.TIME), {
          date: formatEcosTime(r.TIME),
          value: Number(r.DATA_VALUE),
        });
      });
      const deduped = Array.from(byTimeMap.values());
      const latest = deduped[deduped.length - 1];
      exchangeRate = {
        value: latest.value,
        date: latest.date,
        unit: sorted[sorted.length - 1].UNIT_NAME || '원',
        live: true,
        history: deduped.slice(-12),
      };
    }
  } else {
    errors.push(`원/달러 환율: ${fxResult.reason?.message || '조회 실패'}`);
  }

  return {
    baseRate,
    cpi,
    exchangeRate,
    errors,
  };
}

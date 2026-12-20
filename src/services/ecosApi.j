const ECOS_KEY = import.meta.env.VITE_ECOS_API_KEY;

/**
 * ECOS 통계 시계열 조회
 * 예) 기준금리: statCode='722Y001', cycle='M', itemCode='0101000'
 * 예) 소비자물가지수: statCode='901Y009', cycle='M', itemCode='0'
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
  if (!ECOS_KEY) {
    throw new Error('VITE_ECOS_API_KEY가 .env에 설정되어 있지 않습니다.');
  }
  const itemSegment = itemCode ? `/${itemCode}` : '';
  const url = `/ecos/StatisticSearch/${ECOS_KEY}/json/kr/${startRow}/${endRow}/${statCode}/${cycle}/${startDate}/${endDate}${itemSegment}`;
  
  const res = await fetch(url);
  if (!res.ok) {
    throw new Error(`ECOS API 요청 실패 (${res.status})`);
  }
  
  const data = await res.json();
  
  // ECOS API는 HTTP 200이어도 RESULT 필드로 오류를 내려주므로 확인 필요
  if (data.RESULT && data.RESULT.CODE !== 'INFO-000') {
    throw new Error(`${data.RESULT.CODE}: ${data.RESULT.MESSAGE}`);
  }
  
  return data.StatisticSearch?.row ?? [];
}
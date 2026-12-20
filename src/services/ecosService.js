// .env 파일에 숨겨둔 API 키를 가져옵니다.
const API_KEY = import.meta.env.VITE_ECOS_API_KEY;

/**
 * 한국은행 통계 데이터를 가져오는 함수 (프록시 적용)
 * @param {string} statCode - 통계표 코드 (예: '721Y001' 등)
 * @param {string} cycle - 주기 (A: 연, M: 월, Q: 분기, D: 일)
 * @param {string} startDt - 시작일 (예: '202301')
 * @param {string} endDt - 종료일 (예: '202312')
 */
export async function fetchEcosData(statCode, cycle, startDt, endDt) {
  try {
    // CORS 에러 방지를 위해 직접 주소 대신 '/ecos' 프록시 주소를 사용합니다.
    const url = `/ecos/StatisticSearch/${API_KEY}/json/kr/1/10/${statCode}/${cycle}/${startDt}/${endDt}`;

    const response = await fetch(url);
    const data = await response.json();

    // 데이터가 잘 들어왔는지 확인
    if (data.StatisticSearch) {
      return data.StatisticSearch.row;
    } else {
      console.error("ECOS 데이터 로드 실패:", data);
      return [];
    }
  } catch (error) {
    console.error("한국은행 API 연동 중 에러 발생:", error);
    return [];
  }
}
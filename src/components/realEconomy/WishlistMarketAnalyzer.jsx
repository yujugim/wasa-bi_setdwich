import React, { useEffect, useState } from 'react';
import { QUICK_ANALYZE_PRESETS } from '../../services/marketPriceService';

export default function WishlistMarketAnalyzer({
  analysis,
  loading,
  isDeepOpen,
  onToggleDeep,
  onAnalyzeItem,
  onApplyCompletedPrice,
  theme,
}) {
  const [searchText, setSearchText] = useState(analysis?.query || '');
  const [factorFilter, setFactorFilter] = useState('전체'); // '전체' | '상승' | '하락' | '중립'

  useEffect(() => {
    if (analysis?.query) {
      setSearchText(analysis.query);
    }
  }, [analysis?.query]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (searchText.trim() && typeof onAnalyzeItem === 'function') {
      onAnalyzeItem(searchText.trim());
    }
  };

  if (!analysis) {
    return null;
  }

  const filteredFactors =
    factorFilter === '전체'
      ? analysis.tenFactors
      : analysis.tenFactors.filter((f) => f.impact === factorFilter);

  return (
    <section className="flex flex-col gap-6 animate-pop-in">
      {/* 상단 검색 & "심층 분석" 버튼 헤더 */}
      <div
        className="p-5 sm:p-7 rounded-3xl shadow-md border-2"
        style={{
          backgroundColor: theme?.cardBg || '#ffffff',
          borderColor: theme?.cardBorder || '#e5d9ec',
          color: theme?.heroText || '#332c3d',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="px-3.5 py-1 rounded-full text-xs font-extrabold border"
              style={{
                backgroundColor: theme?.accentBg || '#ffd15c',
                color: theme?.accentText || '#332c3d',
                borderColor: theme?.accentBorder || '#d9ac3e',
              }}
            >
              🔍 위시리스트 시세 &amp; 가격 요인 심층 분석
            </span>
            <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-200">
              {analysis.sourceMode === 'MOCK'
                ? 'Mock 시세 엔진 · 네이버 쇼핑/검색 API 연동 대비'
                : '네이버 쇼핑 API 실시간 연동'}
            </span>
          </div>
          <span className="text-xs font-bold opacity-75">카테고리: {analysis.category}</span>
        </div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold">
              {analysis.emoji} {analysis.displayName}
            </h2>
            <p className="text-xs sm:text-sm opacity-80 mt-1">
              품목을 바꾸어 다시 조회하거나, 아래 <strong>&lsquo;심층 분석&rsquo;</strong> 버튼을 눌러 5가지 상세 분석을 확인하세요.
            </p>
          </div>

          <button
            type="button"
            onClick={onToggleDeep}
            style={{
              backgroundColor: theme?.primaryBtnBg || '#5e4f73',
              color: theme?.primaryBtnText || '#fff6d6',
            }}
            className="min-h-[50px] px-6 py-3 rounded-2xl text-sm sm:text-base font-extrabold shadow-md hover:opacity-95 cursor-pointer shrink-0 transition-all"
          >
            {isDeepOpen ? '🔍 심층 분석 접기 ▲' : '🔍 심층 분석'}
          </button>
        </div>

        {/* 품목 직접 검색 폼 + 인기 프리셋 */}
        <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2.5 mb-3">
          <input
            type="text"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            placeholder="다른 물건 검색 (예: 에어팟, 아이폰, 나이키 신발, 아이패드)"
            className="flex-1 min-h-[50px] px-4 py-3 rounded-2xl border-2 border-gray-200 focus:outline-none text-base font-semibold bg-white/80"
          />
          <button
            type="submit"
            disabled={loading}
            style={{
              backgroundColor: theme?.accentBg || '#ffd15c',
              color: theme?.accentText || '#332c3d',
              borderColor: theme?.accentBorder || '#d9ac3e',
            }}
            className="min-h-[50px] px-5 py-3 rounded-2xl border-2 font-extrabold text-sm cursor-pointer shrink-0 disabled:opacity-50"
          >
            {loading ? '조회 중...' : '품목 변경 조회'}
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold opacity-70">빠른 예시:</span>
          {QUICK_ANALYZE_PRESETS.map((preset) => (
            <button
              key={preset.name}
              type="button"
              onClick={() => {
                setSearchText(preset.name);
                onAnalyzeItem(preset.name, preset.amount);
              }}
              style={{ backgroundColor: theme?.softBg || '#f5eff9', borderColor: theme?.cardBorder }}
              className="min-h-[36px] px-3 py-1 rounded-full border text-xs font-bold hover:brightness-95 transition-colors cursor-pointer"
            >
              {preset.emoji} {preset.name}
            </button>
          ))}
        </div>
      </div>

      {/* '심층 분석' 버튼을 눌렀을 때만 노출되는 5가지 핵심 분석 영역 */}
      {isDeepOpen && (
        <div className="flex flex-col gap-6 animate-pop-in">
          {/* 1. 실제 거래 완료가 vs 판매자 희망가 + 2. 시세 결정 핵심 공식 */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div
              className="lg:col-span-7 p-5 sm:p-6 rounded-3xl shadow-md border-2 flex flex-col justify-between gap-4"
              style={{
                backgroundColor: theme?.cardBg || '#ffffff',
                borderColor: theme?.cardBorder || '#e5d9ec',
              }}
            >
              <div>
                <span
                  className="inline-block px-3 py-1 rounded-full text-xs font-extrabold mb-2"
                  style={{ backgroundColor: theme?.softBg, color: theme?.heroText }}
                >
                  실제 거래 완료가 vs 판매자 희망가
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold">
                  진짜 시세는 &lsquo;올려둔 가격&rsquo;이 아니라 &lsquo;팔린 가격&rsquo;이에요!
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-2xl bg-gray-50 border border-gray-200">
                  <div className="text-xs font-bold text-gray-500">네이버 쇼핑 신품가 (Mock)</div>
                  <div className="text-lg sm:text-xl font-extrabold text-gray-800 mt-1">
                    {analysis.naverNewAvg.toLocaleString()}원
                  </div>
                  <div className="text-[11px] text-gray-400 mt-0.5">새 상품 평균 시세</div>
                </div>

                <div
                  className="p-4 rounded-2xl border-2 shadow-sm"
                  style={{
                    backgroundColor: theme?.primaryBtnBg || '#5e4f73',
                    color: theme?.primaryBtnText || '#fff6d6',
                    borderColor: theme?.accentBorder || '#d9ac3e',
                  }}
                >
                  <div className="text-xs font-bold opacity-90">⭐ 실제 거래 완료 평균가</div>
                  <div className="text-xl sm:text-2xl font-extrabold mt-1">
                    {analysis.completedTradeAvg.toLocaleString()}원
                  </div>
                  <div className="text-[11px] opacity-80 mt-0.5">
                    {analysis.completedTradeRange.min.toLocaleString()} ~{' '}
                    {analysis.completedTradeRange.max.toLocaleString()}원
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200">
                  <div className="text-xs font-bold text-rose-700">판매자 희망가 (미체결)</div>
                  <div className="text-lg sm:text-xl font-extrabold text-rose-700 mt-1 line-through decoration-rose-400">
                    {analysis.sellerAskingAvg.toLocaleString()}원
                  </div>
                  <div className="text-[11px] text-rose-500 mt-0.5">아직 팔리지 않은 호가</div>
                </div>
              </div>

              <div
                className="p-4 rounded-2xl border text-xs sm:text-sm font-semibold leading-relaxed"
                style={{ backgroundColor: theme?.softBg, borderColor: theme?.accentBorder }}
              >
                💡 {analysis.priceGapInsight}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                <span className="text-xs opacity-70 font-semibold">
                  실거래 평균가로 목표 금액을 맞출 수 있어요.
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onApplyCompletedPrice &&
                    onApplyCompletedPrice(analysis.displayName, analysis.completedTradeAvg)
                  }
                  style={{
                    backgroundColor: theme?.accentBg,
                    color: theme?.accentText,
                    borderColor: theme?.accentBorder,
                  }}
                  className="min-h-[44px] px-4 py-2 rounded-2xl border-2 text-xs sm:text-sm font-extrabold cursor-pointer transition-all"
                >
                  🚩 이 실거래가({analysis.completedTradeAvg.toLocaleString()}원)로 목표 설정하기
                </button>
              </div>
            </div>

            {/* 시세 결정 핵심 공식 */}
            <div
              className="lg:col-span-5 p-5 sm:p-6 rounded-3xl shadow-md border-2 flex flex-col justify-between gap-4"
              style={{
                background: theme?.heroGradient,
                borderColor: theme?.heroBorder,
                color: theme?.heroText,
              }}
            >
              <div>
                <span
                  className="inline-block px-3 py-1 rounded-full text-xs font-extrabold mb-2 border"
                  style={{
                    backgroundColor: theme?.accentBg,
                    color: theme?.accentText,
                    borderColor: theme?.accentBorder,
                  }}
                >
                  시세 결정 핵심 공식
                </span>
                <h3 className="text-lg sm:text-xl font-extrabold leading-snug">
                  &ldquo;시세 = 얼마나 원하고(수요), 얼마나 쉽게 구할 수 있는가(공급)&rdquo;
                </h3>
                <p className="text-xs sm:text-sm opacity-85 mt-2 leading-relaxed">
                  {analysis.coreFormulaExplanation}
                </p>
              </div>

              <div
                className="space-y-3.5 p-4 rounded-2xl border"
                style={{ backgroundColor: theme?.heroGlassBg, borderColor: theme?.heroGlassBorder }}
              >
                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>🔥 사람들이 원하는 정도 (수요)</span>
                    <span>{analysis.demandScore} / 100</span>
                  </div>
                  <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-black/10">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${analysis.demandScore}%`,
                        backgroundColor: theme?.accentBg || '#ffd15c',
                      }}
                    />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs font-bold mb-1">
                    <span>📦 쉽게 구할 수 있는 정도 (공급 여유)</span>
                    <span>{analysis.supplyEaseScore} / 100</span>
                  </div>
                  <div className="w-full h-3 bg-white rounded-full overflow-hidden border border-black/10">
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${analysis.supplyEaseScore}%`,
                        backgroundColor: theme?.progressBarBg || '#5e4f73',
                      }}
                    />
                  </div>
                </div>

                <div className="pt-2 border-t border-black/10 text-xs leading-relaxed">
                  <span
                    className="inline-block px-2.5 py-0.5 rounded-lg font-extrabold mr-2"
                    style={{ backgroundColor: theme?.accentBg, color: theme?.accentText }}
                  >
                    {analysis.pricePressure}
                  </span>
                  <span>{analysis.pressureSummary}</span>
                </div>
              </div>
            </div>
          </div>

          {/* ① 재료비 및 제조 원가 업다운 분석 */}
          <div
            className="p-5 sm:p-7 rounded-3xl shadow-md border-2"
            style={{ backgroundColor: theme?.cardBg, borderColor: theme?.cardBorder }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h3 className="text-xl font-extrabold">
                🏭 ① 요즘 만들기 어려워지고 있을까? (재료비·제조 원가 트렌드)
              </h3>
              <span
                className="px-3 py-1 rounded-full text-xs font-extrabold border"
                style={{ backgroundColor: theme?.softBg, borderColor: theme?.accentBorder }}
              >
                제조 난이도: {analysis.manufacturingDifficulty}
              </span>
            </div>
            <p className="text-xs sm:text-sm opacity-80 leading-relaxed mb-4">
              {analysis.manufacturingSummary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {analysis.costTrends.map((cost) => {
                const isUp = cost.direction === 'up';
                const isDown = cost.direction === 'down';
                return (
                  <div
                    key={cost.name}
                    className="p-4 rounded-2xl border-2 flex flex-col justify-between gap-2"
                    style={{ backgroundColor: theme?.softBg, borderColor: theme?.cardBorder }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-extrabold leading-snug">{cost.name}</span>
                      <span
                        className={`px-2 py-0.5 rounded-lg text-xs font-extrabold shrink-0 ${
                          isUp
                            ? 'bg-rose-100 text-rose-700'
                            : isDown
                            ? 'bg-emerald-100 text-emerald-700'
                            : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {isUp ? '▲' : isDown ? '▼' : '━'} {cost.change}
                      </span>
                    </div>
                    <p className="text-xs opacity-80 leading-relaxed">{cost.reason}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ② 시세에 영향을 주는 10가지 핵심 요소 */}
          <div
            className="p-5 sm:p-7 rounded-3xl shadow-md border-2"
            style={{ backgroundColor: theme?.cardBg, borderColor: theme?.cardBorder }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-xl font-extrabold">
                  🧩 ② 시세에 영향을 주는 10가지 핵심 요소
                </h3>
                <p className="text-xs sm:text-sm opacity-75 mt-0.5">
                  수요·공급·상태·브랜드·신제품·희소성·계절성·유행·경쟁제품·경제상황을 종합 점수화했어요.
                </p>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {['전체', '상승', '하락', '중립'].map((filter) => (
                  <button
                    key={filter}
                    type="button"
                    onClick={() => setFactorFilter(filter)}
                    style={
                      factorFilter === filter
                        ? { backgroundColor: theme?.primaryBtnBg, color: theme?.primaryBtnText }
                        : { backgroundColor: theme?.softBg, borderColor: theme?.cardBorder }
                    }
                    className="min-h-[36px] px-3 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer"
                  >
                    {filter === '전체' ? '전체 10개' : `${filter} 요인`}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
              {filteredFactors.map((factor) => {
                const badgeStyle =
                  factor.impact === '상승'
                    ? 'bg-rose-100 text-rose-700 border-rose-200'
                    : factor.impact === '하락'
                    ? 'bg-sky-100 text-sky-700 border-sky-200'
                    : 'bg-gray-100 text-gray-700 border-gray-200';
                return (
                  <div
                    key={factor.id}
                    className="p-4 rounded-2xl border-2 flex flex-col justify-between gap-2.5"
                    style={{ backgroundColor: theme?.softBg, borderColor: theme?.cardBorder }}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-1 mb-1.5">
                        <span className="text-xs font-extrabold">
                          {factor.id}. {factor.name}
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded-full text-[11px] font-extrabold border ${badgeStyle}`}
                        >
                          {factor.impact === '상승'
                            ? '▲ 상승'
                            : factor.impact === '하락'
                            ? '▼ 하락'
                            : '━ 중립'}
                        </span>
                      </div>
                      <p className="text-xs opacity-80 leading-relaxed">{factor.note}</p>
                    </div>

                    <div className="flex items-center gap-1 pt-1">
                      <span className="text-[10px] font-bold opacity-60 mr-1">영향도</span>
                      {[1, 2, 3, 4, 5].map((n) => (
                        <span
                          key={n}
                          className="w-2.5 h-2.5 rounded-full"
                          style={{
                            backgroundColor:
                              n <= factor.strength ? theme?.primaryBtnBg || '#5e4f73' : '#e2e0e8',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 🛒 시세 비교 스냅샷 (네이버 쇼핑 API 연동 대비 Mock) */}
          <div
            className="p-5 sm:p-6 rounded-3xl shadow-md border-2"
            style={{ backgroundColor: theme?.cardBg, borderColor: theme?.cardBorder }}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <h3 className="text-base sm:text-lg font-extrabold">
                🛒 시세 비교 스냅샷 (네이버 쇼핑 API 연동 대비 Mock)
              </h3>
              <span className="text-xs opacity-70 font-semibold">
                실제 거래 완료 매물을 우선 기준으로 참고하세요
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {analysis.mockListings.map((item, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl border-2 flex flex-col justify-between gap-2"
                  style={{
                    backgroundColor:
                      item.status === '거래완료' ? theme?.softBg : '#faf9fc',
                    borderColor:
                      item.status === '거래완료' ? theme?.accentBorder : theme?.cardBorder,
                  }}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[11px] font-bold opacity-70">{item.channel}</span>
                    <span
                      className="px-2 py-0.5 rounded-full text-[10px] font-extrabold"
                      style={
                        item.status === '거래완료'
                          ? { backgroundColor: theme?.primaryBtnBg, color: theme?.primaryBtnText }
                          : { backgroundColor: '#e8e6ee', color: '#4c4957' }
                      }
                    >
                      {item.status}
                    </span>
                  </div>
                  <div className="text-xs sm:text-sm font-bold">{item.label}</div>
                  <div className="text-lg font-extrabold">{item.price.toLocaleString()}원</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

import React from 'react';
import {
  WORLD_AXIS_MAX,
  WORLD_AXIS_MIN,
  WORLD_METRICS_META,
} from '../../data/pricelessData';

function clampAxis(val) {
  return Math.max(WORLD_AXIS_MIN, Math.min(WORLD_AXIS_MAX, val));
}

/**
 * 동물의 숲 감성 + 심오한 분위기의 수직선(- / 0 / +) 세계 상태 지표 바
 * 4개 지표를 한 줄로 나란히 배치하고 중앙 0을 기준으로 좌(-)·우(+) 확장을 시각화합니다.
 */
export default function WorldStatusNumberLine({
  worldStatus,
  lastDeltas = null,
  showDeltas = false,
  compact = false,
}) {
  const halfSpan = WORLD_AXIS_MAX; // 50

  return (
    <section
      aria-label="누적 세계 질서 수직선 지표"
      className="bg-[#FAF8F2]/95 border-2 border-[#D9D9D4] rounded-[28px] p-4 sm:p-5 shadow-sm"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#EAE5D7] text-[#4C4F4A] text-[11px] font-extrabold tracking-wide">
            🧭 WORLD ORDER · 수직선 균형표
          </span>
          <span className="text-xs font-bold text-[#6E726D] hidden sm:inline">
            중앙 0을 기준으로 왼쪽(-) · 오른쪽(+) 흐름이 누적돼요
          </span>
        </div>
        <span className="text-[11px] font-bold text-[#858982]">
          범위 {WORLD_AXIS_MIN} ~ 0 ~ +{WORLD_AXIS_MAX}
        </span>
      </div>

      {/* 한 줄(4열) 수직선 게이지 그리드 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
        {WORLD_METRICS_META.map((metric) => {
          const rawVal = worldStatus[metric.key] || 0;
          const val = clampAxis(rawVal);
          const delta = lastDeltas ? lastDeltas[metric.key] || 0 : 0;

          const isNegative = val < 0;
          const magnitudePct = (Math.abs(val) / halfSpan) * 50; // 0 ~ 50%
          const fillLeftPct = isNegative ? 50 - magnitudePct : 50;
          const markerLeftPct = 50 + (val / halfSpan) * 50;
          const fillColor = isNegative ? metric.negColor : metric.posColor;

          return (
            <div
              key={metric.key}
              className={`bg-white/90 border border-[#DFD9C9] rounded-2xl ${
                compact ? 'p-3' : 'p-3.5'
              } flex flex-col gap-2 shadow-[0_2px_6px_rgba(90,85,70,0.05)]`}
            >
              {/* 상단 라벨 & 현재 수치 */}
              <div className="flex items-center justify-between gap-1.5">
                <div className="flex items-center gap-1.5 min-w-0">
                  <span className="text-sm shrink-0">{metric.icon}</span>
                  <span className="text-xs font-extrabold text-[#3A3D3B] truncate">
                    {metric.label}
                  </span>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <span
                    className={`text-xs font-extrabold px-2 py-0.5 rounded-full border ${
                      val > 0
                        ? 'bg-[#EEF5EF] border-[#C5DBC8] text-[#2F5738]'
                        : val < 0
                        ? 'bg-[#FBEEEE] border-[#EAC8C8] text-[#7D3A3A]'
                        : 'bg-[#F2F0E9] border-[#D9D9D4] text-[#5B5F5B]'
                    }`}
                  >
                    {val > 0 ? `+${val}` : val}
                  </span>
                  {showDeltas && delta !== 0 && (
                    <span
                      className={`text-[10px] font-extrabold px-1.5 py-0.5 rounded-md ${
                        delta > 0
                          ? 'bg-[#B8C2B3]/60 text-[#2E4230]'
                          : 'bg-[#E5C5C5]/70 text-[#6E3434]'
                      }`}
                    >
                      ({delta > 0 ? `+${delta}` : delta})
                    </span>
                  )}
                </div>
              </div>

              {/* 수직선(- / 0 / +) 게이지 바 */}
              <div className="relative pt-1 pb-0.5">
                <div className="relative w-full h-3.5 rounded-full bg-[#F3EFE4] border border-[#DCD5C3] overflow-hidden">
                  {/* -25 / +25 보조 눈금 */}
                  <span
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 w-px bg-[#DFD8C6]"
                    style={{ left: '25%' }}
                  />
                  <span
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 w-px bg-[#DFD8C6]"
                    style={{ left: '75%' }}
                  />

                  {/* 0에서 좌(-) 또는 우(+)로 뻗어나가는 바 */}
                  {val !== 0 && (
                    <div
                      className="absolute top-0 bottom-0 transition-all duration-500"
                      style={{
                        left: `${fillLeftPct}%`,
                        width: `${magnitudePct}%`,
                        backgroundColor: fillColor,
                        borderRadius: isNegative ? '9999px 0 0 9999px' : '0 9999px 9999px 0',
                      }}
                    />
                  )}

                  {/* 중앙 0 기준선 */}
                  <span
                    aria-hidden="true"
                    className="absolute top-0 bottom-0 w-[2px] bg-[#6A6E68] z-10"
                    style={{ left: 'calc(50% - 1px)' }}
                  />
                </div>

                {/* 아기자기한 위치 핀 마커 */}
                <span
                  aria-hidden="true"
                  className="absolute top-[3px] w-4 h-4 rounded-full border-2 border-white shadow-sm transition-all duration-500 z-20 -translate-x-1/2"
                  style={{
                    left: `${markerLeftPct}%`,
                    backgroundColor: val === 0 ? '#8B8F87' : fillColor,
                  }}
                />
              </div>

              {/* 수직선 눈금 텍스트 (- / 0 / +) */}
              <div className="flex items-center justify-between text-[10px] font-bold text-[#8A8E86] px-0.5">
                <span>-{WORLD_AXIS_MAX}</span>
                <span className="text-[#4F544E] font-extrabold">0</span>
                <span>+{WORLD_AXIS_MAX}</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

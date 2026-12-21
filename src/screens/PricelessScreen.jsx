import React, { useEffect, useMemo, useState } from 'react';
import CharacterGuide from '../components/priceless/CharacterGuide';
import WorldStatusNumberLine from '../components/priceless/WorldStatusNumberLine';
import FloatingCharacterBuddy from '../components/common/FloatingCharacterBuddy';
import BgmControl from '../components/common/BgmControl';
import GoalCelebrationOverlay from '../components/common/GoalCelebrationOverlay';
import InteractiveTutorialGuide from '../components/common/InteractiveTutorialGuide';
import { getCharacter } from '../constants/characters';
import {
  EPISODES,
  INITIAL_WORLD_STATUS,
  STAGES,
  WORLD_AXIS_MAX,
  WORLD_AXIS_MIN,
  WORLD_METRICS_META,
  evaluateEnding,
  evaluateVpJudgment,
} from '../data/pricelessData';

const PRICELESS_STORAGE_KEY = 'wasabi_priceless_state_v2';
const VELU_TUTORIAL_KEY = 'wasabi_velu_tutorial_done_v2';

const VELU_TUTORIAL_STEPS = [
  {
    key: 'start',
    title: '에피소드 목록 열기',
    description: '먼저 [시작하기] 버튼을 눌러 가격 없는 세계의 5부작 에피소드를 확인해 보세요.',
    actionHint: '반짝이는 [시작하기 →] 버튼을 직접 눌러보세요!',
  },
  {
    key: 'enter_ep1',
    title: 'EP.01 식수 위기 입장하기',
    description: '첫 번째 위기인 EP.01에 입장해 단서를 살펴보고 가치(VP %)를 평가해요.',
    actionHint: '반짝이는 [에피소드 입장] 버튼을 직접 눌러보세요!',
  },
  {
    key: 'crisis',
    title: '위기 상황 & 힌트 살펴보기',
    description: '상황을 살펴보며 진행하고, 막힐 땐 우측 하단 캐릭터를 눌러 현실 경제 힌트를 얻어요!',
    actionHint: '반짝이는 [상황 살펴보기] 버튼을 눌러 체험을 마쳐보세요!',
  },
];

function clampWorldAxis(value) {
  return Math.max(WORLD_AXIS_MIN, Math.min(WORLD_AXIS_MAX, value));
}

function loadSavedProgress() {
  try {
    const raw = localStorage.getItem(PRICELESS_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (parsed && parsed.worldStatus && Array.isArray(parsed.history)) {
      return parsed;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export default function PricelessScreen({
  setCurrentScreen,
  playerName = '탐험가',
  characterId,
  bgmControl,
}) {
  const character = getCharacter(characterId);
  const saved = useMemo(() => loadSavedProgress(), []);

  // 화면 뷰 모드: 'intro' | 'episodes' | 'play' | 'archive' | 'ending'
  const [viewMode, setViewMode] = useState(() => saved?.viewMode || 'intro');

  // 누적 세계 상태 지표 (0 기준선, -50 ~ +50)
  const [worldStatus, setWorldStatus] = useState(
    () => saved?.worldStatus || INITIAL_WORLD_STATUS
  );
  const [lastDeltas, setLastDeltas] = useState(null);

  // 진행 상태 및 아카이브 히스토리
  const [currentEpIndex, setCurrentEpIndex] = useState(() =>
    typeof saved?.currentEpIndex === 'number' ? saved.currentEpIndex : 0
  );
  const [stageIndex, setStageIndex] = useState(() =>
    typeof saved?.stageIndex === 'number' ? saved.stageIndex : 0
  );
  const [history, setHistory] = useState(() => saved?.history || []);

  // 현재 에피소드 내 플레이어 입력 상태 (0% ~ 100% 백분위)
  const currentEpisode = EPISODES[currentEpIndex] || EPISODES[0];
  const [vpPercent, setVpPercent] = useState(() =>
    typeof saved?.vpPercent === 'number' ? saved.vpPercent : 50
  );
  const [lastVpJudgment, setLastVpJudgment] = useState(() => saved?.lastVpJudgment || null);
  const [selectedChoice, setSelectedChoice] = useState(() => saved?.selectedChoice || null);
  const [inspectedVarIndex, setInspectedVarIndex] = useState(0);
  const [previousWorldSnapshot, setPreviousWorldSnapshot] = useState(INITIAL_WORLD_STATUS);

  // 우측 하단 캐릭터 클릭 시 열리는 현실 경제 힌트 모달 & 목표 달성 축하
  const [showHintModal, setShowHintModal] = useState(false);
  const [hasCelebratedAllClear, setHasCelebratedAllClear] = useState(
    () => Boolean(saved?.hasCelebratedAllClear)
  );
  const [showCelebration, setShowCelebration] = useState(false);

  // 1회성 체험형 튜토리얼 상태
  const [tutorialStep, setTutorialStep] = useState(() => {
    try {
      return localStorage.getItem(VELU_TUTORIAL_KEY) === 'true' ? -1 : 0;
    } catch {
      return -1;
    }
  });

  const finishTutorial = () => {
    setTutorialStep(-1);
    try {
      localStorage.setItem(VELU_TUTORIAL_KEY, 'true');
    } catch {
      // ignore storage errors
    }
  };

  useEffect(() => {
    try {
      localStorage.setItem(
        PRICELESS_STORAGE_KEY,
        JSON.stringify({
          worldStatus,
          history,
          viewMode,
          currentEpIndex,
          stageIndex,
          vpPercent,
          lastVpJudgment,
          selectedChoice,
          hasCelebratedAllClear,
        })
      );
    } catch {
      // ignore storage errors
    }
  }, [
    worldStatus,
    history,
    viewMode,
    currentEpIndex,
    stageIndex,
    vpPercent,
    lastVpJudgment,
    selectedChoice,
    hasCelebratedAllClear,
  ]);

  const currentStage = STAGES[stageIndex];

  const endingResult = useMemo(
    () => evaluateEnding(worldStatus, history),
    [worldStatus, history]
  );

  const liveVpPreview = useMemo(
    () => evaluateVpJudgment(vpPercent, currentEpisode),
    [vpPercent, currentEpisode]
  );

  const handleGoHome = () => {
    if (typeof setCurrentScreen === 'function') {
      setCurrentScreen('home');
    }
  };

  const startEpisode = (epIdx) => {
    setCurrentEpIndex(epIdx);
    setStageIndex(0);
    setVpPercent(50);
    setLastVpJudgment(null);
    setSelectedChoice(null);
    setInspectedVarIndex(0);
    setLastDeltas(null);
    setViewMode('play');
  };

  const handleConfirmPolicy = (choice) => {
    const prevSnapshot = { ...worldStatus };
    setPreviousWorldSnapshot(prevSnapshot);

    const nextStatus = {
      stability: clampWorldAxis(worldStatus.stability + (choice.effects.stability || 0)),
      security: clampWorldAxis(worldStatus.security + (choice.effects.security || 0)),
      trust: clampWorldAxis(worldStatus.trust + (choice.effects.trust || 0)),
      accessibility: clampWorldAxis(
        worldStatus.accessibility + (choice.effects.accessibility || 0)
      ),
    };

    const judgment = evaluateVpJudgment(vpPercent, currentEpisode);

    setSelectedChoice(choice);
    setLastVpJudgment(judgment);
    setWorldStatus(nextStatus);
    setLastDeltas(choice.effects);

    const record = {
      episodeId: currentEpisode.id,
      code: currentEpisode.code,
      title: currentEpisode.title,
      subtitle: currentEpisode.subtitle,
      modeLabel: currentEpisode.modeLabel,
      unitLabel: currentEpisode.unitLabel,
      playerVpPercent: judgment.vpPercent,
      playerTrendLabel: judgment.playerTrendLabel,
      isVpCorrect: judgment.isCorrect,
      accuracy: judgment.accuracy,
      choiceTitle: choice.title,
      choiceTag: choice.tag,
      effects: choice.effects,
      snapshotAfter: nextStatus,
    };

    setHistory((prev) => {
      const filtered = prev.filter((item) => item.episodeId !== currentEpisode.id);
      const nextHistory = [...filtered, record];
      if (nextHistory.length >= EPISODES.length && !hasCelebratedAllClear) {
        setHasCelebratedAllClear(true);
        setShowCelebration(true);
      }
      return nextHistory;
    });

    // 결과 단계('result', index 5)로 이동
    setStageIndex(5);
  };

  const handleResetWorld = () => {
    setWorldStatus(INITIAL_WORLD_STATUS);
    setHistory([]);
    setLastDeltas(null);
    setCurrentEpIndex(0);
    setStageIndex(0);
    setSelectedChoice(null);
    setLastVpJudgment(null);
    setVpPercent(50);
    setViewMode('intro');
    try {
      localStorage.removeItem(PRICELESS_STORAGE_KEY);
    } catch {
      // ignore storage errors
    }
  };

  // 현재 화면/단계에 맞는 선택 캐릭터 표정 & 대사
  const getGuideState = () => {
    if (viewMode === 'intro') {
      return {
        mood: 'neutral',
        dialogue: `${playerName}, 화폐와 가격표가 사라진 VELU 세계에 온 걸 환영해. 네가 매긴 가치(VP)와 선택이 이 사회의 내일을 결정할 거야.`,
      };
    }
    if (viewMode === 'episodes') {
      return {
        mood: 'curious',
        dialogue:
          history.length === 0
            ? '먼저 EP.01부터 차근차근 해결해 보자! 각 에피소드를 완료할 때마다 다음 위기가 열릴 거야.'
            : `지금까지 ${history.length}개의 에피소드를 통과했어. 수직선 위의 세계 질서를 살피며 다음 에피소드에 들어가 보자.`,
      };
    }
    if (viewMode === 'ending') {
      return {
        mood: 'wise',
        dialogue: endingResult.guideDialogue,
      };
    }
    if (viewMode === 'archive') {
      return {
        mood: 'happy',
        dialogue: `지금까지 총 ${history.length}개의 에피소드를 기록했어. 네가 남긴 선택들이 0을 기준으로 어떤 세계를 만들었는지 살펴보자.`,
      };
    }

    switch (currentStage.id) {
      case 'intro':
        return { mood: 'neutral', dialogue: currentEpisode.introDialogue };
      case 'crisis':
        return { mood: 'worried', dialogue: currentEpisode.crisisSummary };
      case 'investigate':
        return {
          mood: 'curious',
          dialogue:
            currentEpisode.mode === 'advanced'
              ? '이번 에피소드는 심층형이야! 현장 단서와 5가지 경제 변수를 하나씩 눌러 살펴보자.'
              : '현장 단서들을 차분히 살펴보고, 이 자원의 가치가 평소(50%)보다 오를지 내릴지 가늠해 보자.',
        };
      case 'evaluate':
        return { mood: 'curious', dialogue: currentEpisode.evaluationHint };
      case 'decide':
        return {
          mood: 'wise',
          dialogue: `네가 정한 ${vpPercent}% (${liveVpPreview.playerTrendLabel}) 기준을 바탕으로, 이제 이 위기를 풀 정책을 선택해 줘.`,
        };
      case 'result':
        return {
          mood: selectedChoice?.mood || 'happy',
          dialogue: selectedChoice?.reaction || '네 판단이 사회에 전달되었어.',
        };
      case 'impact':
        return {
          mood: 'wise',
          dialogue: '선택의 여파가 수직선 지표(0 기준)에 반영되었어. 왼쪽(-)이나 오른쪽(+)으로 기운 흐름은 다음 에피소드에도 이어져.',
        };
      case 'archive':
        return {
          mood: 'happy',
          dialogue: `${currentEpisode.code}의 기록이 아카이브에 보관되었어! 준비되면 다음 이야기로 넘어가자.`,
        };
      default:
        return { mood: 'neutral', dialogue: '함께 가치를 찾아보자.' };
    }
  };

  const guideState = getGuideState();

  return (
    <div className="min-h-screen bg-[#F2F0E9] text-[#3A3D3B] flex flex-col pb-24">
      {/* 상단 네비게이션바 (Warm Ivory & Sage Soft Header) */}
      <header className="sticky top-0 z-30 bg-[#F2F0E9]/90 backdrop-blur-md border-b-2 border-[#D9D9D4] px-4 sm:px-6 py-3.5">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={handleGoHome}
              className="min-h-[40px] px-4 py-1.5 rounded-full bg-white hover:bg-[#D9D9D4]/40 border-2 border-[#D9D9D4] text-xs sm:text-sm font-bold text-[#3A3D3B] transition-colors cursor-pointer"
            >
              ← 홈으로
            </button>
            <button
              type="button"
              onClick={() => setViewMode('intro')}
              className="text-left cursor-pointer focus:outline-none"
            >
              <div className="flex items-baseline gap-2">
                <span className="text-xl sm:text-2xl font-extrabold tracking-wider text-[#3A3D3B]">
                  VELU
                </span>
                <span className="hidden sm:inline text-xs text-[#737773]">
                  Soft, but Profound.
                </span>
              </div>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setViewMode('intro')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold border-2 transition-colors cursor-pointer ${
                viewMode === 'intro'
                  ? 'bg-[#3A3D3B] border-[#3A3D3B] text-[#F2F0E9]'
                  : 'bg-white border-[#D9D9D4] text-[#5B5F5B] hover:bg-[#D9D9D4]/30'
              }`}
            >
              첫 화면
            </button>
            <button
              type="button"
              onClick={() => setViewMode('episodes')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold border-2 transition-colors cursor-pointer ${
                viewMode === 'episodes'
                  ? 'bg-[#B8C2B3] border-[#9AA894] text-[#2B302B]'
                  : 'bg-white border-[#D9D9D4] text-[#5B5F5B] hover:bg-[#D9D9D4]/30'
              }`}
            >
              에피소드 목록
            </button>
            <button
              type="button"
              onClick={() => setViewMode('archive')}
              className={`min-h-[38px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold border-2 transition-colors cursor-pointer ${
                viewMode === 'archive'
                  ? 'bg-[#C5D1D5] border-[#9FB2B9] text-[#2B302B]'
                  : 'bg-white border-[#D9D9D4] text-[#5B5F5B] hover:bg-[#D9D9D4]/30'
              }`}
            >
              아카이브 ({history.length}/{EPISODES.length})
            </button>
            {history.length >= EPISODES.length && (
              <button
                type="button"
                onClick={() => setViewMode('ending')}
                className="min-h-[38px] px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-bold bg-[#3A3D3B] text-[#F2F0E9] hover:opacity-90 cursor-pointer"
              >
                엔딩 보기
              </button>
            )}
            <button
              type="button"
              onClick={handleResetWorld}
              className="min-h-[38px] px-3 py-1.5 rounded-full text-xs font-bold bg-white/70 hover:bg-white border border-[#D9D9D4] text-[#6B6E6B] cursor-pointer"
            >
              초기화
            </button>
            {bgmControl && (
              <BgmControl
                isPlaying={bgmControl.isPlaying}
                onToggle={bgmControl.onToggle}
                volume={bgmControl.volume}
                onVolumeChange={bgmControl.onVolumeChange}
              />
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-6">
        {/* 첫 화면(intro) 이외의 화면에서는 수직선(0 기준 - / +) 세계 상태 지표를 한 줄로 상시 노출 */}
        {viewMode !== 'intro' && (
          <WorldStatusNumberLine
            worldStatus={worldStatus}
            lastDeltas={lastDeltas}
            showDeltas={viewMode === 'play' && stageIndex >= 5}
          />
        )}

        {/* 선택된 대표 캐릭터 안내 영역 */}
        <section className="animate-fade-in">
          <CharacterGuide
            characterId={characterId}
            mood={guideState.mood}
            dialogue={guideState.dialogue}
          />
        </section>

        {/* ===================================================== */}
        {/* VIEW 0: 깔끔한 첫 화면 (Main/Intro) */}
        {/* ===================================================== */}
        {viewMode === 'intro' && (
          <section className="bg-white/92 border-2 border-[#D9D9D4] rounded-[32px] p-7 sm:p-10 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-2.5">
              <span className="inline-block px-3.5 py-1 rounded-full bg-[#C5D1D5]/60 text-[#3A3D3B] text-xs font-extrabold">
                가상 경제 시뮬레이션 · 5부작
              </span>
              <h1 className="text-2xl sm:text-4xl font-extrabold text-[#3A3D3B]">
                가격 없는 세계의 가치 설계자
              </h1>
              <p className="text-sm sm:text-base text-[#6B6E6B] leading-relaxed">
                간단형(VP 직접 평가)과 심층형(5대 경제 변수 분석)을 오가며 사회의 균형을 지켜보세요.
              </p>
            </div>

            <button
              type="button"
              onClick={() => {
                if (tutorialStep === 0) setTutorialStep(1);
                setViewMode('episodes');
              }}
              className={`min-h-[56px] px-8 py-3.5 rounded-2xl bg-[#3A3D3B] hover:bg-[#4D514E] text-[#F2F0E9] text-base sm:text-lg font-extrabold shadow-sm cursor-pointer shrink-0 transition-all hover:-translate-y-0.5 ${
                tutorialStep === 0 ? 'tutorial-spotlight' : ''
              }`}
            >
              시작하기 →
            </button>
          </section>
        )}

        {/* ===================================================== */}
        {/* VIEW 1: 에피소드 선택 & 순차 해금 목록 (EP.01 ~ EP.05) */}
        {/* ===================================================== */}
        {viewMode === 'episodes' && (
          <section className="flex flex-col gap-5">
            {history.length >= EPISODES.length && (
              <div className="bg-[#B8C2B3]/35 border-2 border-[#B8C2B3] rounded-3xl p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-extrabold text-[#4D594B]">ALL EPISODES COMPLETE</div>
                  <div className="text-lg font-extrabold text-[#3A3D3B]">
                    5개의 모든 에피소드를 완료했어요! 세계의 결말을 확인해 보세요.
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setViewMode('ending')}
                  className="min-h-[46px] px-6 py-2.5 rounded-2xl bg-[#3A3D3B] text-[#F2F0E9] font-extrabold cursor-pointer"
                >
                  최종 엔딩 확인하기 →
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {EPISODES.map((ep, idx) => {
                const completedRecord = history.find((h) => h.episodeId === ep.id);
                const isUnlocked = idx <= history.length;
                return (
                  <article
                    key={ep.id}
                    className={`rounded-3xl p-5 border-2 flex flex-col justify-between gap-4 transition-all ${
                      completedRecord
                        ? 'bg-[#B8C2B3]/25 border-[#B8C2B3]'
                        : isUnlocked
                        ? 'bg-white border-[#D9D9D4] shadow-sm'
                        : 'bg-[#E8E6DF]/70 border-[#D9D9D4] opacity-80'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="px-3 py-0.5 rounded-full bg-[#F2F0E9] border border-[#D9D9D4] text-xs font-extrabold">
                          {ep.code} · {ep.subtitle}
                        </span>
                        <span className="px-2 py-0.5 rounded-full bg-white/80 border border-[#D9D9D4] text-[11px] font-bold text-[#5F645F]">
                          {ep.mode === 'simple' ? '간단형' : '심층형'}
                        </span>
                      </div>
                      <h2 className="text-lg font-extrabold text-[#3A3D3B]">{ep.title}</h2>
                      <p className="text-xs sm:text-sm text-[#5D615D] mt-2 leading-relaxed">
                        {ep.crisisSummary}
                      </p>
                      {completedRecord && (
                        <div className="mt-3 px-3 py-2 rounded-2xl bg-white/85 border border-[#B8C2B3] text-xs space-y-0.5">
                          <div>
                            <span className="font-extrabold">선택:</span> {completedRecord.choiceTitle}
                          </div>
                          <div className="text-[#566155]">
                            VP {completedRecord.playerVpPercent}% ·{' '}
                            {completedRecord.isVpCorrect ? '방향 정답' : '재고 필요'} (정확도{' '}
                            {completedRecord.accuracy}%)
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      disabled={!isUnlocked}
                      onClick={() => {
                        if (tutorialStep === 1 && idx === 0) setTutorialStep(2);
                        startEpisode(idx);
                      }}
                      className={`w-full min-h-[46px] py-2.5 rounded-2xl text-sm font-extrabold border-2 transition-colors cursor-pointer disabled:cursor-not-allowed ${
                        completedRecord
                          ? 'bg-white border-[#B8C2B3] text-[#3A3D3B] hover:bg-[#F2F0E9]'
                          : isUnlocked
                          ? 'bg-[#C5D1D5] border-[#A7B8BE] text-[#2B302B] hover:brightness-95'
                          : 'bg-[#D9D9D4]/55 border-[#D9D9D4] text-[#7D807D]'
                      } ${tutorialStep === 1 && idx === 0 ? 'tutorial-spotlight' : ''}`}
                    >
                      {completedRecord
                        ? '다시 플레이하기'
                        : isUnlocked
                        ? '에피소드 입장'
                        : '이전 에피소드 완료 후 해금'}
                    </button>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* ===================================================== */}
        {/* VIEW 2: 8단계 인터랙티브 에피소드 진행 */}
        {/* ===================================================== */}
        {viewMode === 'play' && (
          <section className="bg-white/95 border-2 border-[#D9D9D4] rounded-3xl p-5 sm:p-8 shadow-sm flex flex-col gap-6">
            {/* 에피소드 헤더 + 8단계 진행 바 */}
            <div className="flex flex-col gap-4 pb-4 border-b border-[#D9D9D4]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="px-3 py-1 rounded-full bg-[#C5D1D5]/55 text-xs font-extrabold">
                    {currentEpisode.code} · {currentEpisode.subtitle} · {currentEpisode.modeLabel}
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-extrabold mt-2">
                    {currentEpisode.title}
                  </h2>
                </div>
                <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#F2F0E9] border border-[#D9D9D4]">
                  {stageIndex + 1} / {STAGES.length}단계 · {currentStage.label}
                </span>
              </div>

              {/* 8단계 스텝 인디케이터 */}
              <div className="grid grid-cols-4 sm:grid-cols-8 gap-1.5">
                {STAGES.map((st, idx) => {
                  const isCurrent = idx === stageIndex;
                  const isDone = idx < stageIndex;
                  return (
                    <div
                      key={st.id}
                      className={`text-center py-1.5 px-1 rounded-xl text-[11px] font-bold border transition-all ${
                        isCurrent
                          ? 'bg-[#3A3D3B] text-[#F2F0E9] border-[#3A3D3B]'
                          : isDone
                          ? 'bg-[#B8C2B3]/45 text-[#3A3D3B] border-[#B8C2B3]'
                          : 'bg-[#F2F0E9]/70 text-[#8A8D8A] border-[#D9D9D4]'
                      }`}
                    >
                      {st.label}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 단계 1: 도입 (Intro) */}
            {currentStage.id === 'intro' && (
              <div className="space-y-5">
                <div className="p-6 rounded-3xl bg-[#F2F0E9] border border-[#D9D9D4] space-y-2">
                  <div className="text-xs font-extrabold text-[#6B6E6B]">PROLOGUE</div>
                  <p className="text-base sm:text-lg leading-relaxed">
                    {currentEpisode.introDialogue}
                  </p>
                </div>
                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setViewMode('episodes')}
                    className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#F2F0E9] border border-[#D9D9D4] font-bold text-sm cursor-pointer"
                  >
                    ← 에피소드 목록
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (tutorialStep === 2) finishTutorial();
                      setStageIndex(1);
                    }}
                    className={`min-h-[48px] px-7 py-3 rounded-2xl bg-[#3A3D3B] text-[#F2F0E9] font-extrabold cursor-pointer ${
                      tutorialStep === 2 ? 'tutorial-spotlight' : ''
                    }`}
                  >
                    상황 살펴보기 (위기) →
                  </button>
                </div>
              </div>
            )}

            {/* 단계 2: 위기 (Crisis) */}
            {currentStage.id === 'crisis' && (
              <div className="space-y-5">
                <div className="p-6 rounded-3xl bg-[#F2F0E9] border border-[#D9D9D4] space-y-3">
                  <div className="text-xs font-extrabold text-[#6B6E6B]">CRISIS REPORT</div>
                  <p className="text-base sm:text-lg leading-relaxed font-bold">
                    {currentEpisode.crisisSummary}
                  </p>
                  {typeof currentEpisode.dynamicCondition === 'function' && (
                    <div className="p-4 rounded-2xl bg-[#C5D1D5]/40 border border-[#A7B8BE] text-sm font-bold">
                      {currentEpisode.dynamicCondition(worldStatus)}
                    </div>
                  )}
                </div>
                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStageIndex(0)}
                    className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#F2F0E9] border border-[#D9D9D4] font-bold text-sm cursor-pointer"
                  >
                    ← 이전
                  </button>
                  <button
                    type="button"
                    onClick={() => setStageIndex(2)}
                    className="min-h-[48px] px-7 py-3 rounded-2xl bg-[#3A3D3B] text-[#F2F0E9] font-extrabold cursor-pointer"
                  >
                    현장 조사하기 →
                  </button>
                </div>
              </div>
            )}

            {/* 단계 3: 조사 (Investigate) */}
            {currentStage.id === 'investigate' && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {currentEpisode.clues.map((clue) => (
                    <div
                      key={clue.label}
                      className="p-4 rounded-2xl bg-[#F2F0E9] border border-[#D9D9D4]"
                    >
                      <div className="text-xs font-bold text-[#6B6E6B]">{clue.label}</div>
                      <div className="text-base sm:text-lg font-extrabold mt-1">{clue.value}</div>
                    </div>
                  ))}
                </div>

                {/* 심층형(Advanced)일 때 5대 경제 변수 분석 패널 */}
                {currentEpisode.mode === 'advanced' && currentEpisode.variables && (
                  <div className="p-5 rounded-3xl bg-[#C5D1D5]/30 border-2 border-[#C5D1D5] space-y-4">
                    <div className="text-sm font-extrabold">
                      🔬 심층 경제 변수 분석 (눌러서 상세 보기)
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {currentEpisode.variables.map((v, idx) => (
                        <button
                          key={v.name}
                          type="button"
                          onClick={() => setInspectedVarIndex(idx)}
                          className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                            inspectedVarIndex === idx
                              ? 'bg-[#3A3D3B] text-[#F2F0E9] border-[#3A3D3B]'
                              : 'bg-white text-[#3A3D3B] border-[#D9D9D4]'
                          }`}
                        >
                          {v.name} · {v.level}
                        </button>
                      ))}
                    </div>
                    <div className="p-4 rounded-2xl bg-white/90 border border-[#D9D9D4] text-sm leading-relaxed">
                      <strong className="block mb-1">
                        {currentEpisode.variables[inspectedVarIndex].name} (상태:{' '}
                        {currentEpisode.variables[inspectedVarIndex].level})
                      </strong>
                      {currentEpisode.variables[inspectedVarIndex].detail}
                    </div>
                  </div>
                )}

                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStageIndex(1)}
                    className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#F2F0E9] border border-[#D9D9D4] font-bold text-sm cursor-pointer"
                  >
                    ← 이전
                  </button>
                  <button
                    type="button"
                    onClick={() => setStageIndex(3)}
                    className="min-h-[48px] px-7 py-3 rounded-2xl bg-[#3A3D3B] text-[#F2F0E9] font-extrabold cursor-pointer"
                  >
                    가치(VP) 백분위 평가하기 →
                  </button>
                </div>
              </div>
            )}

            {/* 단계 4: 평가 (Evaluate - 0% ~ 100% 백분위 슬라이더 & 유연 판정) */}
            {currentStage.id === 'evaluate' && (
              <div className="space-y-5">
                <div className="p-6 rounded-3xl bg-[#F2F0E9] border-2 border-[#D9D9D4] space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="px-3 py-1 rounded-full bg-[#B8C2B3]/60 text-xs font-extrabold">
                      대상 자원: {currentEpisode.unitLabel}
                    </span>
                    <span className="text-xs font-bold text-[#6B6E6B]">
                      백분위 범위: 0% (하락) ~ 50% (중간) ~ 100% (상승)
                    </span>
                  </div>

                  <p className="text-base sm:text-lg font-extrabold">
                    {currentEpisode.evaluationPrompt}
                  </p>

                  <div className="bg-white p-5 rounded-2xl border border-[#D9D9D4] space-y-4">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <label htmlFor="vp-percent-input" className="text-sm font-bold text-[#6B6E6B]">
                          내가 판단한 상대 가치 (VP 백분위)
                        </label>
                        <div className="mt-1.5">
                          <span
                            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold border ${
                              vpPercent > 50
                                ? 'bg-[#EEF5EF] border-[#B8D2BC] text-[#2F5738]'
                                : vpPercent < 50
                                ? 'bg-[#FBEEEE] border-[#EAC8C8] text-[#7D3A3A]'
                                : 'bg-[#F2F0E9] border-[#D9D9D4] text-[#4A4E4A]'
                            }`}
                          >
                            {vpPercent > 50
                              ? '📈 상승 판단 (50% 초과)'
                              : vpPercent < 50
                              ? '📉 하락 판단 (50% 미만)'
                              : '⚖️ 중간 판단 (50% 기준)'}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <input
                          id="vp-percent-input"
                          type="number"
                          min={0}
                          max={100}
                          step={1}
                          value={vpPercent}
                          onChange={(e) => {
                            const next = Number(e.target.value);
                            setVpPercent(
                              Number.isNaN(next) ? 0 : Math.max(0, Math.min(100, next))
                            );
                          }}
                          className="w-28 min-h-[48px] px-3 py-2 rounded-2xl border-2 border-[#D9D9D4] bg-[#F2F0E9] text-center text-xl font-extrabold focus:outline-none focus:border-[#3A3D3B]"
                        />
                        <span className="text-lg font-extrabold">%</span>
                      </div>
                    </div>

                    {/* 0% ~ 100% 슬라이더 + 중앙 50% 기준선 */}
                    <div className="relative pt-2 pb-1">
                      <input
                        type="range"
                        min={0}
                        max={100}
                        step={1}
                        value={vpPercent}
                        onChange={(e) => setVpPercent(Number(e.target.value))}
                        className="w-full accent-[#3A3D3B] cursor-pointer"
                      />
                      <div className="flex items-center justify-between text-[11px] font-bold text-[#757975] mt-1">
                        <span>0% · 가치 하락</span>
                        <span className="text-[#3A3D3B] font-extrabold">50% · 중간 기준</span>
                        <span>100% · 가치 상승</span>
                      </div>
                    </div>

                    {/* 빠른 선택 버튼 */}
                    <div className="flex flex-wrap gap-2 pt-1">
                      {[
                        { label: '하락세 (25%)', val: 25 },
                        { label: '소폭 하락 (42%)', val: 42 },
                        { label: '중간 균형 (50%)', val: 50 },
                        { label: '가치 상승 (70%)', val: 70 },
                        { label: '급등 (88%)', val: 88 },
                      ].map((preset) => (
                        <button
                          key={preset.val}
                          type="button"
                          onClick={() => setVpPercent(preset.val)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                            vpPercent === preset.val
                              ? 'bg-[#3A3D3B] text-[#F2F0E9] border-[#3A3D3B]'
                              : 'bg-[#F2F0E9]/80 text-[#525652] border-[#D9D9D4] hover:bg-[#EAE6DA]'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex justify-between">
                  <button
                    type="button"
                    onClick={() => setStageIndex(2)}
                    className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#F2F0E9] border border-[#D9D9D4] font-bold text-sm cursor-pointer"
                  >
                    ← 이전
                  </button>
                  <button
                    type="button"
                    onClick={() => setStageIndex(4)}
                    className="min-h-[48px] px-7 py-3 rounded-2xl bg-[#3A3D3B] text-[#F2F0E9] font-extrabold cursor-pointer"
                  >
                    정책 결정 단계로 →
                  </button>
                </div>
              </div>
            )}

            {/* 단계 5: 결정 (Decide - 고영향 선택) */}
            {currentStage.id === 'decide' && (
              <div className="space-y-4">
                <div className="text-sm font-bold text-[#6B6E6B]">
                  내가 정한 가치 평가: <strong>{vpPercent}% ({liveVpPreview.playerTrendLabel})</strong> · 이제 사회의 분배 정책을 선택하세요.
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {currentEpisode.choices.map((choice) => (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => handleConfirmPolicy(choice)}
                      className="text-left p-5 rounded-3xl bg-[#F2F0E9] hover:bg-[#B8C2B3]/35 border-2 border-[#D9D9D4] hover:border-[#8FA395] flex flex-col justify-between gap-4 transition-all cursor-pointer"
                    >
                      <div>
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-white border border-[#D9D9D4] text-[11px] font-extrabold mb-2.5">
                          {choice.tag}
                        </span>
                        <h3 className="text-lg font-extrabold mb-2">{choice.title}</h3>
                        <p className="text-xs sm:text-sm text-[#5B5F5B] leading-relaxed">
                          {choice.description}
                        </p>
                      </div>
                      <div className="text-xs font-extrabold text-[#3A3D3B] pt-2 border-t border-[#D9D9D4]">
                        이 정책 선택하기 →
                      </div>
                    </button>
                  ))}
                </div>

                <div className="flex justify-start">
                  <button
                    type="button"
                    onClick={() => setStageIndex(3)}
                    className="min-h-[46px] px-5 py-2.5 rounded-2xl bg-[#F2F0E9] border border-[#D9D9D4] font-bold text-sm cursor-pointer"
                  >
                    ← VP(%) 다시 정하기
                  </button>
                </div>
              </div>
            )}

            {/* 단계 6: 결과 (Result) */}
            {currentStage.id === 'result' && selectedChoice && lastVpJudgment && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div
                    className={`p-5 rounded-3xl border-2 space-y-2 ${
                      lastVpJudgment.isCorrect
                        ? 'bg-[#EEF5EF] border-[#B8D2BC]'
                        : 'bg-[#FAF3EC] border-[#E4CBB3]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-extrabold text-[#5A5E5A]">
                        가치 평가(VP) 판정
                      </span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-extrabold ${
                          lastVpJudgment.isCorrect
                            ? 'bg-[#7EA185] text-white'
                            : 'bg-[#D69D70] text-white'
                        }`}
                      >
                        {lastVpJudgment.isCorrect ? '⭕ 정답' : '🔄 방향 재고'}
                      </span>
                    </div>
                    <div className="text-2xl sm:text-3xl font-extrabold">
                      {lastVpJudgment.vpPercent}% · 정확도 {lastVpJudgment.accuracy}%
                    </div>
                    <p className="text-xs sm:text-sm text-[#4A4E4A] leading-relaxed">
                      {lastVpJudgment.feedback}
                    </p>
                    <p className="text-xs text-[#6B6E6B]">
                      실제 경제 흐름: <strong>{lastVpJudgment.expectedLabel}</strong>
                    </p>
                  </div>

                  <div className="p-5 rounded-3xl bg-[#C5D1D5]/35 border-2 border-[#A7B8BE] space-y-2">
                    <div className="text-xs font-extrabold text-[#556368]">선택한 정책</div>
                    <div className="text-lg font-extrabold">{selectedChoice.title}</div>
                    <p className="text-xs sm:text-sm text-[#4A5559] leading-relaxed">
                      {selectedChoice.description}
                    </p>
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStageIndex(6)}
                    className="min-h-[48px] px-7 py-3 rounded-2xl bg-[#3A3D3B] text-[#F2F0E9] font-extrabold cursor-pointer"
                  >
                    수직선 세계 변화 보기 →
                  </button>
                </div>
              </div>
            )}

            {/* 단계 7: 변화 (Impact - 0 기준 수직선 변화 비교) */}
            {currentStage.id === 'impact' && selectedChoice && (
              <div className="space-y-5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {WORLD_METRICS_META.map((metric) => {
                    const before = previousWorldSnapshot[metric.key] || 0;
                    const after = worldStatus[metric.key] || 0;
                    const diff = after - before;
                    const markerPct = 50 + (after / WORLD_AXIS_MAX) * 50;
                    const isNeg = after < 0;
                    const magPct = (Math.abs(after) / WORLD_AXIS_MAX) * 50;

                    return (
                      <div
                        key={metric.key}
                        className="p-4 rounded-2xl bg-[#F2F0E9] border border-[#D9D9D4] space-y-2.5"
                      >
                        <div className="flex items-center justify-between text-sm font-extrabold">
                          <span>
                            {metric.icon} {metric.label}
                          </span>
                          <span>
                            {before > 0 ? `+${before}` : before} →{' '}
                            <strong>{after > 0 ? `+${after}` : after}</strong> (
                            {diff >= 0 ? `+${diff}` : diff})
                          </span>
                        </div>
                        <div className="relative w-full h-3.5 bg-white rounded-full overflow-hidden border border-[#D9D9D4]">
                          {after !== 0 && (
                            <div
                              className="absolute top-0 bottom-0 transition-all duration-500"
                              style={{
                                left: isNeg ? `${50 - magPct}%` : '50%',
                                width: `${magPct}%`,
                                backgroundColor: isNeg ? metric.negColor : metric.posColor,
                              }}
                            />
                          )}
                          <span
                            aria-hidden="true"
                            className="absolute top-0 bottom-0 w-[2px] bg-[#6A6E68]"
                            style={{ left: 'calc(50% - 1px)' }}
                          />
                          <span
                            aria-hidden="true"
                            className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#3A3D3B]"
                            style={{ left: `${markerPct}%` }}
                          />
                        </div>
                        <div className="flex justify-between text-[10px] font-bold text-[#7A7E78]">
                          <span>-{WORLD_AXIS_MAX}</span>
                          <span>0 (기준선)</span>
                          <span>+{WORLD_AXIS_MAX}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStageIndex(7)}
                    className="min-h-[48px] px-7 py-3 rounded-2xl bg-[#3A3D3B] text-[#F2F0E9] font-extrabold cursor-pointer"
                  >
                    아카이브에 기록하기 →
                  </button>
                </div>
              </div>
            )}

            {/* 단계 8: 아카이브 (Archive) */}
            {currentStage.id === 'archive' && (
              <div className="space-y-5">
                <div className="p-6 rounded-3xl bg-[#B8C2B3]/30 border-2 border-[#B8C2B3] space-y-2">
                  <div className="text-xs font-extrabold">ARCHIVE SAVED</div>
                  <h3 className="text-xl font-extrabold">
                    {currentEpisode.code} {currentEpisode.title} 기록 완료!
                  </h3>
                  <p className="text-sm text-[#4F544F]">
                    지금까지 {history.length} / {EPISODES.length}개의 에피소드가 세계 연대기에 저장되었습니다.
                  </p>
                </div>

                <div className="flex flex-wrap justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => setViewMode('archive')}
                    className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#F2F0E9] border border-[#D9D9D4] font-bold text-sm cursor-pointer"
                  >
                    전체 아카이브 열기
                  </button>

                  {currentEpIndex < EPISODES.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => startEpisode(currentEpIndex + 1)}
                      className="min-h-[48px] px-7 py-3 rounded-2xl bg-[#3A3D3B] text-[#F2F0E9] font-extrabold cursor-pointer"
                    >
                      다음 에피소드 ({EPISODES[currentEpIndex + 1].code}) →
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setViewMode('ending')}
                      className="min-h-[48px] px-7 py-3 rounded-2xl bg-[#3A3D3B] text-[#F2F0E9] font-extrabold cursor-pointer"
                    >
                      최종 다중 엔딩 확인하기 →
                    </button>
                  )}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ===================================================== */}
        {/* VIEW 3: 아카이브 (Archive) */}
        {/* ===================================================== */}
        {viewMode === 'archive' && (
          <section className="bg-white/95 border-2 border-[#D9D9D4] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-extrabold">📜 PRICELESS 세계 기록 아카이브</h2>
                <p className="text-xs sm:text-sm text-[#6B6E6B] mt-0.5">
                  내가 매긴 가치(VP %)와 정책 선택이 0 기준 수직선 위에서 어떻게 세계 질서를 만들었는지 돌아보세요.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setViewMode('episodes')}
                className="min-h-[42px] px-4 py-2 rounded-2xl bg-[#F2F0E9] border border-[#D9D9D4] text-sm font-bold cursor-pointer"
              >
                에피소드 목록으로
              </button>
            </div>

            {history.length === 0 ? (
              <div className="p-8 rounded-3xl bg-[#F2F0E9] text-center text-sm text-[#6B6E6B]">
                아직 기록된 에피소드가 없습니다. EP.01부터 플레이해 보세요!
              </div>
            ) : (
              <div className="space-y-3">
                {history.map((item) => (
                  <div
                    key={item.episodeId}
                    className="p-4 sm:p-5 rounded-2xl bg-[#F2F0E9] border border-[#D9D9D4] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-extrabold text-[#6B6E6B]">
                        {item.code} · {item.subtitle} ({item.modeLabel})
                      </div>
                      <div className="text-base font-extrabold mt-0.5">{item.choiceTitle}</div>
                      <div className="text-xs text-[#5B5F5B] mt-0.5">
                        {item.unitLabel}: <strong>{item.playerVpPercent}%</strong> (
                        {item.isVpCorrect ? '방향 정답' : '방향 재고'} · 정확도 {item.accuracy}%)
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                      {WORLD_METRICS_META.map((m) => {
                        const d = item.effects[m.key] || 0;
                        return (
                          <span
                            key={m.key}
                            className="px-2.5 py-1 rounded-full bg-white border border-[#D9D9D4]"
                          >
                            {m.icon} {m.label} {d >= 0 ? `+${d}` : d}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* ===================================================== */}
        {/* VIEW 4: 다중 엔딩 (Multiple Ending) */}
        {/* ===================================================== */}
        {viewMode === 'ending' && (
          <section className="bg-white border-2 border-[#D9D9D4] rounded-3xl p-6 sm:p-9 shadow-sm space-y-6">
            <div
              className="p-6 sm:p-8 rounded-3xl border-2 border-[#D9D9D4] space-y-3"
              style={{ backgroundColor: `${endingResult.accentColor}30` }}
            >
              <span className="inline-block px-3.5 py-1 rounded-full bg-white border border-[#D9D9D4] text-xs font-extrabold">
                {endingResult.badge}
              </span>
              <h2 className="text-3xl sm:text-4xl font-extrabold">{endingResult.title}</h2>
              <p className="text-xs font-bold tracking-widest uppercase text-[#6B6E6B]">
                {endingResult.subtitle}
              </p>
              <p className="text-base leading-relaxed pt-2">{endingResult.summary}</p>
            </div>

            <div className="p-5 rounded-2xl bg-[#F2F0E9] border border-[#D9D9D4] text-sm font-bold">
              💡 {endingResult.insight}
            </div>

            <div className="flex flex-wrap justify-between gap-3">
              <button
                type="button"
                onClick={() => setViewMode('archive')}
                className="min-h-[48px] px-5 py-2.5 rounded-2xl bg-[#F2F0E9] border border-[#D9D9D4] font-bold text-sm cursor-pointer"
              >
                선택 아카이브 다시 보기
              </button>
              <button
                type="button"
                onClick={handleResetWorld}
                className="min-h-[48px] px-7 py-3 rounded-2xl bg-[#3A3D3B] text-[#F2F0E9] font-extrabold cursor-pointer"
              >
                새로운 세계 다시 시작하기
              </button>
            </div>
          </section>
        )}
      </main>

      {/* 우측 하단 캐릭터 고정 — 클릭 시 현재 에피소드 상황 & 현실 경제 힌트 모달 */}
      <FloatingCharacterBuddy
        characterId={characterId}
        interactive
        badgeText={viewMode === 'play' ? '💡 현실 경제 힌트' : '💬 가치 힌트 듣기'}
        onClick={() => setShowHintModal(true)}
      />

      {showHintModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#2F322E]/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowHintModal(false)}
        >
          <div
            className="w-full max-w-xl rounded-[32px] bg-[#FAF8F2] border-4 shadow-2xl p-6 sm:p-7 space-y-5 animate-fade-in"
            style={{ borderColor: character.theme.cardBorder }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div
                  className="w-16 h-16 rounded-2xl border-2 flex items-center justify-center shrink-0 p-1"
                  style={{
                    background: character.theme.heroGradient,
                    borderColor: character.theme.cardBorder,
                  }}
                >
                  <img
                    src={character.image}
                    alt={character.name}
                    className="w-14 h-14 object-contain"
                  />
                </div>
                <div>
                  <span
                    className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border mb-1"
                    style={{
                      backgroundColor: character.theme.softBg,
                      borderColor: character.theme.cardBorder,
                      color: character.theme.heroText,
                    }}
                  >
                    {viewMode === 'play'
                      ? `${currentEpisode.code} · ${currentEpisode.subtitle} 힌트`
                      : 'PRICELESS 가치 설계 가이드'}
                  </span>
                  <h3 className="text-xl font-extrabold text-[#3A3D3B]">
                    {character.name}의 현실 경제 힌트
                  </h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowHintModal(false)}
                aria-label="힌트 닫기"
                className="w-9 h-9 rounded-full bg-[#EBE7DB] hover:bg-[#DFD9C8] font-bold text-[#4A4E4A] cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {viewMode === 'play' && currentEpisode.realEconomyHint ? (
              <div className="space-y-3.5">
                <div className="p-4 rounded-2xl bg-white border-2 border-[#E2DDD0] space-y-1.5">
                  <div className="text-xs font-extrabold text-[#6E726C]">
                    🧭 지금 상황 핵심 힌트
                  </div>
                  <p className="text-sm sm:text-base text-[#3A3D3B] leading-relaxed font-medium">
                    {currentEpisode.realEconomyHint.episodeTip}
                  </p>
                </div>

                <div
                  className="p-4 rounded-2xl border-2 space-y-2"
                  style={{
                    backgroundColor: character.theme.softBg,
                    borderColor: character.theme.cardBorder,
                  }}
                >
                  <div
                    className="text-xs font-extrabold"
                    style={{ color: character.theme.heroText }}
                  >
                    🌍 현실 경제 개념: {currentEpisode.realEconomyHint.conceptTitle}
                  </div>
                  <p className="text-sm text-[#3A3D3B] leading-relaxed">
                    {currentEpisode.realEconomyHint.realWorldCase}
                  </p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {currentEpisode.realEconomyHint.tags.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full bg-white/90 border border-[#D9D9D4] text-[11px] font-bold text-[#525652]"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-3.5">
                <div className="p-4 rounded-2xl bg-white border-2 border-[#E2DDD0] space-y-1.5">
                  <div className="text-xs font-extrabold text-[#6E726C]">
                    🧭 VP(%) 판단 & 수직선 규칙 힌트
                  </div>
                  <p className="text-sm text-[#3A3D3B] leading-relaxed">
                    가격이 없는 VELU에서는 <strong>50%</strong>를 평소 기준으로 삼아,
                    귀해져서 가치가 올라갈 때는 <strong>50% 초과(상승)</strong>, 남아돌 때는{' '}
                    <strong>50% 미만(하락)</strong>, 한쪽에 치우치지 않고 양쪽 균형이 맞을 때는{' '}
                    <strong>50% 부근(중간)</strong>으로 판단해 봐!
                  </p>
                </div>

                <div
                  className="p-4 rounded-2xl border-2 space-y-1.5"
                  style={{
                    backgroundColor: character.theme.softBg,
                    borderColor: character.theme.cardBorder,
                  }}
                >
                  <div
                    className="text-xs font-extrabold"
                    style={{ color: character.theme.heroText }}
                  >
                    🌍 현실 경제 개념: 물과 다이아몬드의 역설 (가치의 패러독스)
                  </div>
                  <p className="text-sm text-[#3A3D3B] leading-relaxed">
                    경제학자 애덤 스미스가 던진 질문처럼, 생명에 꼭 필요한 물이 평소엔 값이 싸고
                    다이아몬드가 비싼 이유는 "얼마나 희소한지" 때문이야. 하지만 사막이나 가뭄 속에서는
                    물 한 병의 가치가 무엇보다 커지지!
                  </p>
                </div>
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setShowHintModal(false)}
                className="min-h-[44px] px-6 py-2 rounded-2xl bg-[#3A3D3B] text-[#F2F0E9] font-extrabold text-sm cursor-pointer"
              >
                알겠어, 고마워 {character.name}!
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 체험형 튜토리얼 (실제 화면 버튼을 눌러서 익히기 + 스킵 버튼) */}
      <InteractiveTutorialGuide
        isOpen={tutorialStep >= 0 && tutorialStep < VELU_TUTORIAL_STEPS.length}
        stepIndex={Math.max(0, tutorialStep)}
        totalSteps={VELU_TUTORIAL_STEPS.length}
        title={VELU_TUTORIAL_STEPS[Math.max(0, tutorialStep)]?.title}
        description={VELU_TUTORIAL_STEPS[Math.max(0, tutorialStep)]?.description}
        actionHint={VELU_TUTORIAL_STEPS[Math.max(0, tutorialStep)]?.actionHint}
        characterImage={character.image}
        characterName={character.name}
        onSkip={finishTutorial}
      />

      {/* 5부작 완주 목표 달성 축하 애니메이션 (1회성) */}
      <GoalCelebrationOverlay
        isOpen={showCelebration}
        badgeText="VELU 5부작 완주!"
        title="가격 없는 세계의 균형을 지켜냈어요!"
        subtitle={`총 ${EPISODES.length}개의 위기를 모두 해결하고 ${endingResult.title}에 도달했어요!`}
        characterImage={character.image}
        characterName={character.name}
        onClose={() => setShowCelebration(false)}
      />
    </div>
  );
}

import React, { useEffect, useMemo, useState } from 'react';
import { auth } from '../firebase';
import { signOut } from 'firebase/auth';
import HangingWoodSign from '../components/common/HangingWoodSign';
import WasabiLogoBadge from '../components/common/WasabiLogoBadge';
import BgmControl from '../components/common/BgmControl';
import { CHARACTERS, getCharacter } from '../constants/characters';
import realEconomyBtnImg from '../assets/real-economy-btn.png';
import pricelessBtnImg from '../assets/priceless-btn.png';
import whatIfBtnImg from '../assets/what-if-btn.png';

export default function HomeScreen({
  setCurrentScreen,
  playerName = '',
  setPlayerName,
  isNameConfigured = false,
  setIsNameConfigured,
  pinnedGoal,
  setPinnedGoal,
  characterId,
  setCharacterId,
  bgmControl,
}) {
  const fallbackName = auth.currentUser?.email?.split('@')[0] || '경제탐험가';
  const [nameInput, setNameInput] = useState(playerName || fallbackName);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showGoalAnalysisModal, setShowGoalAnalysisModal] = useState(false);
  const [settingsSavedNotice, setSettingsSavedNotice] = useState(false);

  const goalProgressSummary = useMemo(() => {
    const targetAmount = Math.max(0, Number(pinnedGoal?.amount) || 0);
    let baseMoney = 0;
    let startDate = '';
    let endDate = '';

    try {
      const rawCfg = localStorage.getItem('wasabi_real_economy_config_v1');
      if (rawCfg) {
        const cfg = JSON.parse(rawCfg);
        baseMoney = Math.max(0, Number(cfg?.currentMoney) || 0);
        startDate = cfg?.startDate || '';
        endDate = cfg?.endDate || '';
      }
    } catch {
      // ignore storage errors
    }

    let diaryNet = 0;
    let diaryCount = 0;
    try {
      const rawDiary = localStorage.getItem('wasabi_real_economy_diary_v1');
      if (rawDiary) {
        const list = JSON.parse(rawDiary);
        if (Array.isArray(list)) {
          diaryCount = list.length;
          list.forEach((entry) => {
            const amt = Number(entry?.amount) || 0;
            if (entry?.type === 'income' || entry?.type === 'savings') diaryNet += amt;
            else diaryNet -= amt;
          });
        }
      }
    } catch {
      // ignore storage errors
    }

    const currentSaved = Math.max(0, baseMoney + diaryNet);
    const progressPct =
      targetAmount > 0 ? Math.min(100, Math.round((currentSaved / targetAmount) * 100)) : 0;
    const remaining = Math.max(0, targetAmount - currentSaved);

    return {
      targetAmount,
      currentSaved,
      progressPct,
      remaining,
      startDate,
      endDate,
      diaryCount,
    };
  }, [pinnedGoal, showGoalAnalysisModal]);

  useEffect(() => {
    if (playerName) setNameInput(playerName);
  }, [playerName]);

  const displayName = (playerName && playerName.trim()) || fallbackName;
  const character = getCharacter(characterId);
  const { theme } = character;

  const applyName = (e) => {
    e.preventDefault();
    const cleaned = nameInput.trim() || fallbackName;
    if (typeof setPlayerName === 'function') setPlayerName(cleaned);
    if (typeof setIsNameConfigured === 'function') setIsNameConfigured(true);
    return cleaned;
  };

  const handleSaveSettingsName = (e) => {
    applyName(e);
    setSettingsSavedNotice(true);
    setTimeout(() => setSettingsSavedNotice(false), 1500);
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      window.location.reload();
    } catch (error) {
      console.error('로그아웃 실패:', error);
    }
  };

  const handleNavigate = (screenName) => {
    if (typeof setCurrentScreen === 'function') setCurrentScreen(screenName);
  };

  const openSettings = () => {
    setNameInput(displayName);
    setShowSettingsModal(true);
  };

  return (
    <div className="relative isolate min-h-screen flex flex-col text-[#332c3d]">
      {/* 캐릭터 전용 배경 */}
      <div className="fixed inset-0 -z-10 overflow-hidden bg-[#e7e0f5]" aria-hidden="true">
        <div
          key={character.id}
          className="absolute left-0 right-0 -top-[18%] -bottom-[30%] animate-fade-in"
          style={{
            backgroundImage: `url(${character.background})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center 45%',
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white/10 via-transparent to-white/15" />
      </div>

      {/* 최상단 바: 모든 캐릭터 배경에 어우러지는 은은한 반투명 파스텔 글래스 */}
      <header
        className="sticky top-0 z-30 backdrop-blur-md px-4 sm:px-6 py-2.5 rounded-b-3xl shadow-sm border-b transition-colors duration-300"
        style={{
          backgroundColor: theme.headerBg,
          borderColor: theme.headerBorder,
          color: theme.headerText,
        }}
      >
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <WasabiLogoBadge theme={theme} />

          <div className="flex flex-wrap items-center justify-end gap-2">
            {bgmControl && (
              <BgmControl
                isPlaying={bgmControl.isPlaying}
                onToggle={bgmControl.onToggle}
                volume={bgmControl.volume}
                onVolumeChange={bgmControl.onVolumeChange}
                theme={theme}
              />
            )}
            <button
              type="button"
              onClick={openSettings}
              style={{
                backgroundColor: theme.headerBtnBg,
                color: theme.headerBtnText,
              }}
              className="min-h-[40px] px-3.5 py-2 border border-white/50 rounded-full text-xs sm:text-sm font-bold shadow-sm hover:brightness-95 transition-all cursor-pointer"
            >
              ⚙️ 설정
            </button>
            <button
              type="button"
              onClick={handleLogout}
              style={{
                backgroundColor: theme.primaryBtnBg,
                color: theme.primaryBtnText,
                borderColor: theme.cardBorder,
              }}
              className="min-h-[40px] px-4 py-2 border rounded-full text-xs sm:text-sm font-bold shadow-sm hover:brightness-110 transition-all cursor-pointer"
            >
              로그아웃
            </button>
          </div>
        </div>

        {/* 중앙 상단에 크게 매달린 나무 표지판 (미설정 시 실생활 경제 이동, 설정 시 목표 진행도 분석창 열기) */}
        <HangingWoodSign
          goal={pinnedGoal}
          onEmptyClick={() => handleNavigate('realEconomy')}
          onGoalClick={() => setShowGoalAnalysisModal(true)}
        />
      </header>

      <main className="relative z-10 flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-32 sm:pt-36 pb-8 grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        {/* 좌측 열: 박스(배경/테두리) 없이 배경 위에 글자만 자연스럽게 배치 */}
        <aside className="lg:col-span-4 order-1 flex flex-col justify-between min-h-[240px] lg:min-h-[460px]">
          {/* 환영 문구 */}
          <div className="pt-2 lg:pt-16 space-y-2.5">
            <p
              className="text-sm sm:text-base font-extrabold tracking-widest uppercase"
              style={{
                color: theme.heroText,
                textShadow: '0 1px 10px rgba(255,255,255,0.95), 0 0 4px rgba(255,255,255,0.9)',
              }}
            >
              WASA:BI ECONOMIC HUB
            </p>

            <h1
              className="text-4xl sm:text-5xl lg:text-[50px] font-extrabold leading-tight"
              style={{
                color: '#2a2235',
                textShadow: '0 2px 14px rgba(255,255,255,0.96), 0 1px 3px rgba(255,255,255,0.95)',
              }}
            >
              환영해요,
              <br />
              <span
                style={{
                  color: theme.nameHighlightColor,
                  textShadow: '0 2px 14px rgba(255,255,255,0.98), 0 1px 3px rgba(255,255,255,0.95)',
                }}
              >
                {displayName}
              </span>
              님!
            </h1>

            {!isNameConfigured && (
              <form
                onSubmit={applyName}
                className="pt-2 max-w-[330px] space-y-2.5 p-3.5 rounded-3xl border-2 backdrop-blur-md shadow-md"
                style={{
                  backgroundColor: theme.heroGlassBg,
                  borderColor: theme.heroBorder,
                }}
              >
                <label
                  htmlFor="player-name-input"
                  className="block text-sm font-extrabold"
                  style={{ color: theme.heroText }}
                >
                  처음 오셨네요! 이름과 캐릭터를 정해주세요
                </label>

                <div className="grid grid-cols-4 gap-1.5">
                  {CHARACTERS.map((c) => {
                    const selected = c.id === character.id;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => typeof setCharacterId === 'function' && setCharacterId(c.id)}
                        aria-pressed={selected}
                        style={
                          selected
                            ? {
                                backgroundColor: theme.accentBg,
                                borderColor: theme.accentBorder,
                                color: theme.accentText,
                              }
                            : {
                                backgroundColor: 'rgba(255,255,255,0.85)',
                                borderColor: theme.cardBorder,
                                color: theme.heroText,
                              }
                        }
                        className={`flex flex-col items-center p-1.5 rounded-2xl border-2 transition-all cursor-pointer ${
                          selected ? 'shadow-sm -translate-y-0.5' : 'hover:brightness-95'
                        }`}
                      >
                        <img
                          src={c.image}
                          alt={c.name}
                          draggable={false}
                          className="w-10 h-10 object-contain"
                        />
                        <span className="text-[11px] font-extrabold leading-tight mt-0.5">
                          {c.name}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="flex gap-2">
                  <input
                    id="player-name-input"
                    type="text"
                    maxLength={16}
                    value={nameInput}
                    onChange={(e) => setNameInput(e.target.value)}
                    placeholder="플레이어 이름"
                    className="flex-1 min-h-[42px] px-3.5 py-2 rounded-2xl border-2 border-white/85 bg-white/95 focus:outline-none text-sm font-bold shadow-sm"
                  />
                  <button
                    type="submit"
                    style={{
                      backgroundColor: theme.primaryBtnBg,
                      color: theme.primaryBtnText,
                    }}
                    className="min-h-[42px] px-4 rounded-2xl text-sm font-extrabold cursor-pointer shadow-sm shrink-0 hover:brightness-110 transition-all"
                  >
                    적용
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* 워런 버핏 명언: 왼쪽 하단 화단 영역에 선명하고 읽기 쉬운 크기로 배치 (손글씨 폰트 제외) */}
          <blockquote className="font-quote mt-8 lg:mt-auto pt-4">
            <p
              className="text-sm sm:text-base font-extrabold tracking-tight text-[#241b30] sm:whitespace-nowrap"
              style={{
                textShadow: '0 2px 12px rgba(255,255,255,0.98), 0 0 6px rgba(255,255,255,0.95)',
              }}
            >
              &ldquo;위험은 자신이 무엇을 하는지 모를 때 찾아온다.&rdquo;
            </p>
            <footer
              className="mt-1 text-xs sm:text-[13px] font-bold text-[#382b47] sm:whitespace-nowrap"
              style={{
                textShadow: '0 2px 10px rgba(255,255,255,0.98), 0 0 5px rgba(255,255,255,0.92)',
              }}
            >
              Risk comes from not knowing what you&apos;re doing. — 워런 버핏
            </footer>
          </blockquote>
        </aside>

        {/* 정 가운데: 환영 문구와 3개 버튼 사이의 정중앙에 위치한 캐릭터 */}
        <section className="lg:col-span-4 order-2 flex flex-col items-center justify-center lg:-translate-y-4 py-2">
          <img
            key={character.id}
            src={character.image}
            alt={character.name}
            draggable={false}
            className="w-56 sm:w-72 lg:w-[310px] max-w-full max-h-[46vh] object-contain animate-float motion-reduce:animate-none drop-shadow-[0_14px_14px_rgba(80,60,120,0.35)] select-none"
          />
          <span
            className="mt-2 px-5 py-1.5 rounded-full border-[3px] text-sm font-extrabold shadow-md transition-all"
            style={{
              background: theme.heroGradient,
              borderColor: theme.heroBorder,
              color: theme.heroText,
            }}
          >
            {character.name}
          </span>
        </section>

        {/* 우측: 진입 버튼 (실생활 경제와 하단 2버튼 사이 간격 좁게) */}
        <section className="lg:col-span-4 order-3 flex flex-col justify-center lg:translate-x-14 lg:-translate-y-20 gap-0.5 pb-2 lg:scale-[1.18] lg:origin-center">
          <button
            type="button"
            onClick={() => handleNavigate('realEconomy')}
            aria-label="실생활 경제"
            className="w-full scale-[1.12] origin-bottom cursor-pointer transition-transform hover:-translate-y-1.5 hover:scale-[1.15] active:translate-y-0 active:scale-[1.09] focus:outline-none"
          >
            <img
              src={realEconomyBtnImg}
              alt="실생활 경제"
              draggable={false}
              className="w-full h-auto object-contain drop-shadow-[0_12px_18px_rgba(70,60,110,0.32)] select-none"
            />
          </button>

          <div className="grid grid-cols-2 gap-6 items-center mt-1">
            <button
              type="button"
              onClick={() => handleNavigate('priceless')}
              aria-label="Priceless"
              className="w-full cursor-pointer transition-transform hover:-translate-y-1 hover:scale-[1.03] active:translate-y-0.5 active:scale-[0.99] focus:outline-none"
            >
              <img
                src={pricelessBtnImg}
                alt="Priceless"
                draggable={false}
                className="w-full h-auto object-contain scale-[1.18] drop-shadow-[0_8px_14px_rgba(70,60,110,0.3)] select-none"
              />
            </button>
            <button
              type="button"
              onClick={() => handleNavigate('whatIf')}
              aria-label="What If?"
              className="w-full cursor-pointer transition-transform hover:-translate-y-1 hover:scale-[1.03] active:translate-y-0.5 active:scale-[0.99] focus:outline-none"
            >
              <img
                src={whatIfBtnImg}
                alt="What If?"
                draggable={false}
                className="w-full h-auto object-contain scale-x-[1.25] scale-y-[1.45] drop-shadow-[0_8px_14px_rgba(70,60,110,0.3)] select-none"
              />
            </button>
          </div>
        </section>
      </main>

      {/* 설정 모달: 이름 변경 + 캐릭터 선택 */}
      {showSettingsModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#3a2c55]/55 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div className="w-full max-w-lg max-h-[92vh] overflow-y-auto rounded-[32px] bg-[#fffaf0] border-4 border-[#f0dfb8] shadow-2xl p-6 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-extrabold font-['Jua'] text-[#4a3a2a]">⚙️ 설정</h2>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="w-9 h-9 rounded-full bg-[#f3e8cc] hover:bg-[#ecdcb4] font-bold text-[#4a3a2a] cursor-pointer"
                aria-label="설정 닫기"
              >
                ✕
              </button>
            </div>

            {/* 캐릭터 선택 (선택 즉시 홈 화면에 반영) */}
            <div>
              <h3 className="text-sm font-extrabold text-[#7a5a1e] mb-2.5">캐릭터 선택</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {CHARACTERS.map((c) => {
                  const selected = c.id === character.id;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => typeof setCharacterId === 'function' && setCharacterId(c.id)}
                      aria-pressed={selected}
                      className={`flex flex-col items-center gap-1.5 p-2.5 rounded-3xl border-4 transition-all cursor-pointer ${
                        selected
                          ? 'bg-[#ffe9a8] border-[#c9822f] shadow-md -translate-y-0.5'
                          : 'bg-white border-[#f0dfb8] hover:border-[#e2c27a]'
                      }`}
                    >
                      <img
                        src={c.image}
                        alt={c.name}
                        draggable={false}
                        className="w-full h-20 object-contain"
                      />
                      <span className="text-sm font-extrabold font-['Jua'] text-[#4a3a2a]">
                        {c.name}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="mt-2 text-xs font-bold text-[#9a8767]">
                현재 테마: {character.name} ({character.tagline})
              </p>
            </div>

            {/* 이름 변경 */}
            <form onSubmit={handleSaveSettingsName} className="space-y-3">
              <label htmlFor="settings-player-name" className="block text-sm font-extrabold text-[#7a5a1e]">
                플레이어 이름
              </label>
              <input
                id="settings-player-name"
                type="text"
                maxLength={16}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                placeholder="새 플레이어 이름"
                className="w-full min-h-[48px] px-4 py-2.5 rounded-2xl border-2 border-[#f0dfb8] bg-white focus:outline-none focus:border-[#c9822f] text-base font-bold"
              />
              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  className="min-h-[44px] px-5 rounded-2xl bg-[#c9822f] hover:bg-[#b87427] text-white text-sm font-extrabold cursor-pointer transition-colors"
                >
                  이름 저장
                </button>
                {settingsSavedNotice && (
                  <span className="text-xs font-bold text-emerald-600">저장되었어요!</span>
                )}
              </div>
            </form>

            {pinnedGoal && pinnedGoal.name && typeof setPinnedGoal === 'function' && (
              <div className="pt-4 border-t-2 border-dashed border-[#f0dfb8] flex items-center justify-between gap-2">
                <span className="text-xs text-[#9a8767] font-bold truncate">
                  표지판 목표: {pinnedGoal.name}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setPinnedGoal(null);
                    try {
                      localStorage.removeItem('wasabi_real_economy_config_v1');
                    } catch {
                      // ignore storage errors
                    }
                  }}
                  className="px-3 py-1.5 rounded-full bg-[#fde2e2] hover:bg-[#fbd0d0] text-[#c0504d] text-xs font-bold shrink-0 cursor-pointer"
                >
                  목표 초기화
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowSettingsModal(false)}
              style={{
                backgroundColor: theme.primaryBtnBg,
                color: theme.primaryBtnText,
              }}
              className="w-full min-h-[46px] rounded-2xl text-sm font-extrabold cursor-pointer"
            >
              닫기
            </button>
          </div>
        </div>
      )}

      {/* 상단 목표 클릭 시 열리는 목표 달성 진행도 분석 모달 (상단 캐릭터 아이콘 포함) */}
      {showGoalAnalysisModal && pinnedGoal?.name && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-[#2d243f]/55 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          onClick={() => setShowGoalAnalysisModal(false)}
        >
          <div
            className="w-full max-w-md rounded-[34px] border-4 shadow-2xl p-6 sm:p-7 space-y-5 animate-modal-in"
            style={{
              backgroundColor: theme.cardBg,
              borderColor: theme.accentBorder,
              color: theme.heroText,
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* 상단 캐릭터 아이콘 & 목표 타이틀 */}
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div
                  className="w-16 h-16 rounded-2xl border-2 flex items-center justify-center shrink-0 p-1 shadow-sm"
                  style={{
                    background: theme.heroGradient,
                    borderColor: theme.cardBorder,
                  }}
                >
                  <img
                    src={character.image}
                    alt={character.name}
                    draggable={false}
                    className="w-14 h-14 object-contain animate-float"
                  />
                </div>
                <div>
                  <span
                    className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border mb-1"
                    style={{
                      backgroundColor: theme.softBg,
                      borderColor: theme.cardBorder,
                      color: theme.heroText,
                    }}
                  >
                    {character.name}의 목표 진행 분석
                  </span>
                  <h3 className="text-xl font-extrabold leading-tight">{pinnedGoal.name}</h3>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowGoalAnalysisModal(false)}
                aria-label="목표 분석 닫기"
                className="w-9 h-9 rounded-full bg-black/5 hover:bg-black/10 font-bold cursor-pointer shrink-0"
              >
                ✕
              </button>
            </div>

            {/* 시각적 진행도 게이지 바 */}
            <div
              className="p-4 rounded-3xl border-2 space-y-3"
              style={{ backgroundColor: theme.softBg, borderColor: theme.cardBorder }}
            >
              <div className="flex items-end justify-between">
                <span className="text-xs font-extrabold opacity-80">목표 달성 진행률</span>
                <span
                  className="text-2xl sm:text-3xl font-extrabold"
                  style={{ color: theme.nameHighlightColor }}
                >
                  {goalProgressSummary.progressPct}%
                </span>
              </div>

              <div className="w-full h-4 rounded-full bg-white border border-black/10 overflow-hidden p-0.5">
                <div
                  className="h-full rounded-full transition-all duration-700"
                  style={{
                    width: `${goalProgressSummary.progressPct}%`,
                    background: `linear-gradient(90deg, ${theme.accentBg}, ${theme.progressBarBg})`,
                  }}
                />
              </div>

              <div className="grid grid-cols-3 gap-2 text-center pt-1">
                <div className="p-2.5 rounded-2xl bg-white/90 border border-black/5">
                  <div className="text-[10px] font-bold opacity-65">현재 모은 금액</div>
                  <div className="text-xs sm:text-sm font-extrabold mt-0.5">
                    {goalProgressSummary.currentSaved.toLocaleString()}원
                  </div>
                </div>
                <div className="p-2.5 rounded-2xl bg-white/90 border border-black/5">
                  <div className="text-[10px] font-bold opacity-65">목표 금액</div>
                  <div className="text-xs sm:text-sm font-extrabold mt-0.5">
                    {goalProgressSummary.targetAmount.toLocaleString()}원
                  </div>
                </div>
                <div className="p-2.5 rounded-2xl bg-white/90 border border-black/5">
                  <div className="text-[10px] font-bold opacity-65">남은 금액</div>
                  <div className="text-xs sm:text-sm font-extrabold mt-0.5">
                    {goalProgressSummary.remaining.toLocaleString()}원
                  </div>
                </div>
              </div>
            </div>

            <div className="text-xs sm:text-sm font-bold leading-relaxed px-1">
              {goalProgressSummary.progressPct >= 100 ? (
                <span>
                  🎉 와! 목표 금액을 이미 모두 모았어요! 실생활 경제에서 다음 목표를 정해볼까요?
                </span>
              ) : (
                <span>
                  💡 {character.name}: &ldquo;지금까지 {goalProgressSummary.progressPct}% 모았어요!
                  {goalProgressSummary.endDate ? ` (${goalProgressSummary.endDate} 목표)` : ''} 소비 일기를 기록하면 진행률이 바로 반영돼요.&rdquo;
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowGoalAnalysisModal(false)}
                className="min-h-[46px] rounded-2xl border-2 text-sm font-extrabold cursor-pointer"
                style={{ backgroundColor: theme.softBg, borderColor: theme.cardBorder }}
              >
                닫기
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowGoalAnalysisModal(false);
                  handleNavigate('realEconomy');
                }}
                style={{
                  backgroundColor: theme.primaryBtnBg,
                  color: theme.primaryBtnText,
                }}
                className="min-h-[46px] rounded-2xl text-sm font-extrabold cursor-pointer"
              >
                실생활 경제로 이동 →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

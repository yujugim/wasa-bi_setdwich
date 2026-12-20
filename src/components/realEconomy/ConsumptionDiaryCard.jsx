import React, { useMemo, useState } from 'react';

export const EXPENSE_CATEGORIES = [
  { id: '간식·음료', emoji: '🧋' },
  { id: '취미·굿즈', emoji: '🎧' },
  { id: '문구·학습', emoji: '📚' },
  { id: '교통·생활', emoji: '🚌' },
  { id: '기타 지출', emoji: '🛍️' },
];

const MOOD_OPTIONS = [
  { id: 'proud', emoji: '😊', label: '뿌듯함' },
  { id: 'calm', emoji: '🙂', label: '무난함' },
  { id: 'impulse', emoji: '😅', label: '충동적' },
  { id: 'thinking', emoji: '🤔', label: '고민됨' },
];

function createBatchRow(defaultDate) {
  return {
    id: `batch-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: defaultDate,
    type: 'expense',
    category: '간식·음료',
    amount: '',
    mood: 'calm',
    diary: '',
  };
}

export default function ConsumptionDiaryCard({
  todayStr,
  entries,
  setEntries,
  goalName,
  goalAmount,
  onSyncAnalysis,
  isSyncing,
  lastSyncedLabel,
  onEditWishlist,
  theme,
}) {
  const [inputMode, setInputMode] = useState('single'); // 'single' | 'batch'
  const [notice, setNotice] = useState('');

  const [singleForm, setSingleForm] = useState({
    date: todayStr,
    type: 'expense',
    category: '간식·음료',
    amount: '',
    mood: 'calm',
    diary: '',
  });

  const [batchRows, setBatchRows] = useState(() => [
    createBatchRow(todayStr),
    createBatchRow(todayStr),
  ]);

  const stats = useMemo(() => {
    let totalIncome = 0;
    let totalExpense = 0;
    let totalSavings = 0;
    const catTotals = {};

    entries.forEach((e) => {
      const amt = Number(e.amount) || 0;
      if (e.type === 'income') totalIncome += amt;
      else if (e.type === 'savings') totalSavings += amt;
      else {
        totalExpense += amt;
        catTotals[e.category] = (catTotals[e.category] || 0) + amt;
      }
    });

    const topCategory = Object.entries(catTotals).sort((a, b) => b[1] - a[1])[0] || null;

    return {
      totalIncome,
      totalExpense,
      totalSavings,
      topCategory: topCategory ? { name: topCategory[0], amount: topCategory[1] } : null,
    };
  }, [entries]);

  const handleSingleSubmit = (e) => {
    e.preventDefault();
    const numericAmount = Number(singleForm.amount);
    if (!numericAmount || numericAmount <= 0) {
      setNotice('금액을 1원 이상 입력해 주세요.');
      return;
    }

    const nextEntry = {
      id: `diary-${Date.now()}`,
      date: singleForm.date || todayStr,
      type: singleForm.type,
      category:
        singleForm.type === 'income'
          ? '용돈·수입'
          : singleForm.type === 'savings'
          ? '목표 저축'
          : singleForm.category,
      amount: numericAmount,
      mood: singleForm.mood,
      diary: singleForm.diary.trim() || '오늘의 소비 기록',
    };

    setEntries((prev) => [nextEntry, ...prev]);
    setSingleForm((prev) => ({ ...prev, amount: '', diary: '' }));
    setNotice(`${nextEntry.date} 소비 일기가 저장되었어요! 아래 버튼으로 분석을 업데이트해 보세요.`);
  };

  const handleBatchChange = (rowId, field, value) => {
    setBatchRows((prev) =>
      prev.map((row) => {
        if (row.id !== rowId) return row;
        if (field === 'type') {
          const cat = value === 'income' ? '용돈·수입' : value === 'savings' ? '목표 저축' : '간식·음료';
          return { ...row, type: value, category: cat };
        }
        return { ...row, [field]: value };
      })
    );
  };

  const handleBatchSaveAll = () => {
    const valid = batchRows
      .filter((r) => Number(r.amount) > 0)
      .map((r, idx) => ({
        id: `diary-b-${Date.now()}-${idx}`,
        date: r.date || todayStr,
        type: r.type,
        category:
          r.type === 'income' ? '용돈·수입' : r.type === 'savings' ? '목표 저축' : r.category,
        amount: Number(r.amount),
        mood: r.mood || 'calm',
        diary: r.diary.trim() || '밀린 소비 일기 정리',
      }));

    if (valid.length === 0) {
      setNotice('저장할 금액이 입력된 줄이 없어요.');
      return;
    }

    setEntries((prev) => [...valid, ...prev]);
    setBatchRows([createBatchRow(todayStr), createBatchRow(todayStr)]);
    setNotice(`소비 일기 ${valid.length}건을 한꺼번에 저장했어요!`);
  };

  const handleDelete = (id) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
  };

  return (
    <section
      className="p-5 sm:p-7 rounded-3xl shadow-md border-2 space-y-5"
      style={{
        backgroundColor: theme.cardBg,
        borderColor: theme.cardBorder,
        color: theme.heroText,
      }}
    >
      {/* 헤더 + 위시리스트 수정 버튼 */}
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <span
            className="inline-block px-3 py-1 rounded-full text-xs font-extrabold mb-1.5 border"
            style={{
              backgroundColor: theme.accentBg,
              color: theme.accentText,
              borderColor: theme.accentBorder,
            }}
          >
            🎯 저장된 목표: {goalName} ({Number(goalAmount || 0).toLocaleString()}원)
          </span>
          <h2 className="text-xl sm:text-2xl font-extrabold">📒 오늘의 소비 일기</h2>
          <p className="text-xs sm:text-sm opacity-75 mt-0.5">
            지출·저축·수입을 일기처럼 적고, 아래 분석 업데이트 버튼을 눌러 내 소비 습관을 시세·저축 분석에 반영하세요.
          </p>
        </div>

        <button
          type="button"
          onClick={onEditWishlist}
          style={{ backgroundColor: theme.softBg, borderColor: theme.cardBorder }}
          className="min-h-[40px] px-3.5 py-2 rounded-2xl border text-xs font-extrabold cursor-pointer hover:brightness-95 shrink-0"
        >
          ✏️ 위시리스트 다시 설정
        </button>
      </div>

      {/* 요약 3카드 */}
      <div className="grid grid-cols-3 gap-2.5 text-center">
        <div
          className="p-3 rounded-2xl border"
          style={{ backgroundColor: theme.softBg, borderColor: theme.cardBorder }}
        >
          <div className="text-[11px] font-bold opacity-70">누적 수입</div>
          <div className="text-sm sm:text-base font-extrabold text-emerald-600 mt-0.5">
            +{stats.totalIncome.toLocaleString()}원
          </div>
        </div>
        <div
          className="p-3 rounded-2xl border"
          style={{ backgroundColor: theme.softBg, borderColor: theme.cardBorder }}
        >
          <div className="text-[11px] font-bold opacity-70">누적 지출</div>
          <div className="text-sm sm:text-base font-extrabold text-rose-600 mt-0.5">
            -{stats.totalExpense.toLocaleString()}원
          </div>
        </div>
        <div
          className="p-3 rounded-2xl border"
          style={{ backgroundColor: theme.softBg, borderColor: theme.cardBorder }}
        >
          <div className="text-[11px] font-bold opacity-70">누적 저축</div>
          <div className="text-sm sm:text-base font-extrabold mt-0.5">
            {stats.totalSavings.toLocaleString()}원
          </div>
        </div>
      </div>

      {/* 하루 쓰기 / 몰아서 쓰기 전환 */}
      <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-black/5">
        <button
          type="button"
          onClick={() => setInputMode('single')}
          style={
            inputMode === 'single'
              ? { backgroundColor: theme.primaryBtnBg, color: theme.primaryBtnText }
              : {}
          }
          className="min-h-[42px] rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-all"
        >
          📝 하루 일기 쓰기
        </button>
        <button
          type="button"
          onClick={() => setInputMode('batch')}
          style={
            inputMode === 'batch'
              ? { backgroundColor: theme.accentBg, color: theme.accentText }
              : {}
          }
          className="min-h-[42px] rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer transition-all"
        >
          ✨ 몰아서 쓰기
        </button>
      </div>

      {notice && (
        <div
          className="px-4 py-2.5 rounded-2xl border text-xs sm:text-sm font-bold flex items-center justify-between gap-2"
          style={{ backgroundColor: theme.softBg, borderColor: theme.accentBorder }}
        >
          <span>✅ {notice}</span>
          <button type="button" onClick={() => setNotice('')} className="underline text-xs cursor-pointer">
            닫기
          </button>
        </div>
      )}

      {inputMode === 'single' ? (
        <form onSubmit={handleSingleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            <div>
              <label className="block text-xs font-bold mb-1">날짜</label>
              <input
                type="date"
                value={singleForm.date}
                onChange={(e) => setSingleForm((p) => ({ ...p, date: e.target.value }))}
                className="w-full min-h-[46px] px-3 py-2 rounded-2xl border-2 border-black/15 bg-white font-bold text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">구분</label>
              <select
                value={singleForm.type}
                onChange={(e) => setSingleForm((p) => ({ ...p, type: e.target.value }))}
                className="w-full min-h-[46px] px-3 py-2 rounded-2xl border-2 border-black/15 bg-white font-bold text-sm"
              >
                <option value="expense">💸 지출</option>
                <option value="savings">🐷 저축</option>
                <option value="income">💰 수입(용돈)</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold mb-1">금액 (원)</label>
              <input
                type="number"
                min="0"
                step="100"
                placeholder="예: 5500"
                value={singleForm.amount}
                onChange={(e) => setSingleForm((p) => ({ ...p, amount: e.target.value }))}
                className="w-full min-h-[46px] px-3 py-2 rounded-2xl border-2 border-black/15 bg-white font-bold text-sm"
              />
            </div>
          </div>

          {singleForm.type === 'expense' && (
            <div className="flex flex-wrap gap-1.5">
              {EXPENSE_CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSingleForm((p) => ({ ...p, category: cat.id }))}
                  style={
                    singleForm.category === cat.id
                      ? { backgroundColor: theme.primaryBtnBg, color: theme.primaryBtnText }
                      : { backgroundColor: theme.softBg, borderColor: theme.cardBorder }
                  }
                  className="px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
                >
                  {cat.emoji} {cat.id}
                </button>
              ))}
            </div>
          )}

          <div className="flex flex-wrap gap-1.5">
            {MOOD_OPTIONS.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => setSingleForm((p) => ({ ...p, mood: m.id }))}
                style={
                  singleForm.mood === m.id
                    ? { backgroundColor: theme.accentBg, color: theme.accentText, borderColor: theme.accentBorder }
                    : { backgroundColor: '#ffffff', borderColor: theme.cardBorder }
                }
                className="px-3 py-1.5 rounded-xl border text-xs font-bold cursor-pointer"
              >
                {m.emoji} {m.label}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={singleForm.diary}
              onChange={(e) => setSingleForm((p) => ({ ...p, diary: e.target.value }))}
              placeholder="오늘의 소비 일기를 한 줄 적어보세요"
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-2xl border-2 border-black/15 bg-white text-sm"
            />
            <button
              type="submit"
              style={{ backgroundColor: theme.primaryBtnBg, color: theme.primaryBtnText }}
              className="min-h-[48px] px-6 py-2.5 rounded-2xl font-extrabold text-sm cursor-pointer shrink-0"
            >
              일기 저장하기
            </button>
          </div>
        </form>
      ) : (
        <div className="space-y-3">
          {batchRows.map((row, idx) => (
            <div
              key={row.id}
              className="p-3 rounded-2xl border grid grid-cols-1 sm:grid-cols-12 gap-2 items-center"
              style={{ backgroundColor: theme.softBg, borderColor: theme.cardBorder }}
            >
              <input
                type="date"
                value={row.date}
                onChange={(e) => handleBatchChange(row.id, 'date', e.target.value)}
                className="sm:col-span-3 min-h-[42px] px-2.5 rounded-xl border bg-white text-xs font-bold"
              />
              <select
                value={row.type}
                onChange={(e) => handleBatchChange(row.id, 'type', e.target.value)}
                className="sm:col-span-2 min-h-[42px] px-2 rounded-xl border bg-white text-xs font-bold"
              >
                <option value="expense">지출</option>
                <option value="savings">저축</option>
                <option value="income">수입</option>
              </select>
              <input
                type="number"
                min="0"
                placeholder={`#${idx + 1} 금액`}
                value={row.amount}
                onChange={(e) => handleBatchChange(row.id, 'amount', e.target.value)}
                className="sm:col-span-2 min-h-[42px] px-2.5 rounded-xl border bg-white text-xs font-bold"
              />
              <input
                type="text"
                placeholder="소비 일기"
                value={row.diary}
                onChange={(e) => handleBatchChange(row.id, 'diary', e.target.value)}
                className="sm:col-span-4 min-h-[42px] px-2.5 rounded-xl border bg-white text-xs"
              />
              <button
                type="button"
                onClick={() =>
                  setBatchRows((p) => (p.length > 1 ? p.filter((x) => x.id !== row.id) : p))
                }
                className="sm:col-span-1 min-h-[42px] rounded-xl bg-rose-50 text-rose-600 text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>
          ))}
          <div className="flex flex-wrap justify-between gap-2">
            <button
              type="button"
              onClick={() => setBatchRows((p) => [...p, createBatchRow(todayStr)])}
              style={{ backgroundColor: theme.softBg, borderColor: theme.cardBorder }}
              className="min-h-[42px] px-4 rounded-xl border text-xs font-bold cursor-pointer"
            >
              + 줄 추가
            </button>
            <button
              type="button"
              onClick={handleBatchSaveAll}
              style={{ backgroundColor: theme.primaryBtnBg, color: theme.primaryBtnText }}
              className="min-h-[44px] px-5 rounded-xl text-xs sm:text-sm font-extrabold cursor-pointer"
            >
              한 번에 저장하기
            </button>
          </div>
        </div>
      )}

      {/* 최근 작성된 소비 일기 목록 */}
      {entries.length > 0 && (
        <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
          {entries.map((entry) => {
            const moodObj = MOOD_OPTIONS.find((m) => m.id === entry.mood) || MOOD_OPTIONS[1];
            return (
              <div
                key={entry.id}
                className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl border text-xs sm:text-sm"
                style={{ backgroundColor: theme.softBg, borderColor: theme.cardBorder }}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span>{moodObj.emoji}</span>
                  <span className="font-bold opacity-70 shrink-0">{entry.date.slice(5)}</span>
                  <span className="px-2 py-0.5 rounded-lg bg-white text-[11px] font-extrabold shrink-0">
                    {entry.category}
                  </span>
                  <span className="truncate font-semibold">{entry.diary}</span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <strong
                    className={
                      entry.type === 'income'
                        ? 'text-emerald-600'
                        : entry.type === 'expense'
                        ? 'text-rose-600'
                        : ''
                    }
                  >
                    {entry.type === 'income' ? '+' : entry.type === 'expense' ? '-' : '🐷 '}
                    {Number(entry.amount).toLocaleString()}원
                  </strong>
                  <button
                    type="button"
                    onClick={() => handleDelete(entry.id)}
                    className="text-xs opacity-50 hover:opacity-100 hover:text-rose-600 cursor-pointer"
                  >
                    삭제
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* 핵심 버튼: 소비일기에 맞춰 아래 분석 업데이트! */}
      <div className="pt-2 border-t border-black/10 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="text-xs opacity-75 font-bold">
          {lastSyncedLabel
            ? `✓ 마지막 분석 반영: ${lastSyncedLabel}`
            : '소비 일기를 추가한 뒤 버튼을 눌러 아래 분석을 최신화하세요.'}
        </div>
        <button
          type="button"
          onClick={onSyncAnalysis}
          disabled={isSyncing}
          style={{
            backgroundColor: theme.accentBg,
            color: theme.accentText,
            borderColor: theme.accentBorder,
          }}
          className="min-h-[50px] px-6 py-3 rounded-2xl border-2 text-sm sm:text-base font-extrabold shadow-sm cursor-pointer hover:brightness-95 transition-all disabled:opacity-50"
        >
          {isSyncing ? '소비 일기 반영 중...' : '🔄 소비일기에 맞춰 분석 업데이트'}
        </button>
      </div>
    </section>
  );
}

import { useState } from 'react';
import { ArrowLeft, Plus, Trash2, MapPin, Loader2 } from 'lucide-react';
import { supabase } from '../lib/supabase';
import {
  CAMPUS_MEETING_ZONES,
  CATEGORY_POSTER_DEFAULTS,
  POST_CATEGORIES,
  POSITION_PRESETS,
  PostCategory,
  TeamPost,
  calculateDdayFromDate,
} from '../types/teamPost';
import { PosterVisual } from './PosterVisual';

interface PositionDraft {
  id: string;
  role: string;
  current: number;
  target: number;
}

interface PostTeamViewProps {
  onCancel: () => void;
  onSuccess: (createdPost: TeamPost) => void;
}

const POSTER_CHOICES: Array<{ label: string; category: PostCategory; url: string }> = [
  { label: '마케팅/기획 테마', category: '마케팅/기획', url: CATEGORY_POSTER_DEFAULTS['마케팅/기획'] },
  { label: '디자인 테마', category: '디자인', url: CATEGORY_POSTER_DEFAULTS['디자인'] },
  { label: '영상/숏폼 테마', category: '영상/숏폼', url: CATEGORY_POSTER_DEFAULTS['영상/숏폼'] },
  { label: '웹/앱 개발 테마', category: '웹/앱 개발', url: CATEGORY_POSTER_DEFAULTS['웹/앱 개발'] },
];

export function PostTeamView({ onCancel, onSuccess }: PostTeamViewProps) {
  const [title, setTitle] = useState<string>('');
  const [contestName, setContestName] = useState<string>('');
  const [prizeAmount, setPrizeAmount] = useState<string>('');
  const [category, setCategory] = useState<PostCategory>('마케팅/기획');
  const [deadlineDate, setDeadlineDate] = useState<string>('');
  const [ddayBadge, setDdayBadge] = useState<string>('D-7');
  const [posterUrl, setPosterUrl] = useState<string>(CATEGORY_POSTER_DEFAULTS['마케팅/기획']);
  const [customPosterInput, setCustomPosterInput] = useState<string>('');

  const [positions, setPositions] = useState<PositionDraft[]>([
    { id: 'pos-1', role: '전략 기획', current: 1, target: 2 },
    { id: 'pos-2', role: 'UI/UX 디자인', current: 0, target: 1 },
  ]);

  const [meetingZone, setMeetingZone] = useState<string>('정석학술정보관');
  const [customZone, setCustomZone] = useState<string>('');
  const [leaderName, setLeaderName] = useState<string>('');
  const [leaderDept, setLeaderDept] = useState<string>('');

  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const effectivePosterUrl = customPosterInput.trim() || posterUrl;
  const effectiveMeetingZone =
    meetingZone === '직접 입력' ? customZone.trim() : meetingZone;

  const formattedPositionsStatus = positions
    .filter((p) => p.role.trim().length > 0)
    .map((p) => `${p.role.trim()} ${p.current}/${p.target}`)
    .join(' · ');

  const effectiveContestName = prizeAmount.trim()
    ? `${contestName.trim()} · 총 상금 ${prizeAmount.trim()}`
    : contestName.trim();

  const handleCategoryChange = (nextCategory: PostCategory) => {
    setCategory(nextCategory);
    if (!customPosterInput.trim()) {
      setPosterUrl(CATEGORY_POSTER_DEFAULTS[nextCategory]);
    }
  };

  const handleDateChange = (dateStr: string) => {
    setDeadlineDate(dateStr);
    if (dateStr) {
      setDdayBadge(calculateDdayFromDate(dateStr));
    }
  };

  const handleAddPosition = (roleName = '') => {
    setPositions((prev) => [
      ...prev,
      {
        id: `pos-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        role: roleName,
        current: 0,
        target: 1,
      },
    ]);
  };

  const handleUpdatePosition = (
    id: string,
    field: keyof PositionDraft,
    value: string | number
  ) => {
    setPositions((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  const handleRemovePosition = (id: string) => {
    setPositions((prev) => (prev.length > 1 ? prev.filter((p) => p.id !== id) : prev));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!title.trim()) {
      setErrorMessage('모집글 제목을 입력해 주세요.');
      return;
    }
    if (!contestName.trim()) {
      setErrorMessage('공모전 또는 프로젝트 활동명을 입력해 주세요.');
      return;
    }
    if (!formattedPositionsStatus) {
      setErrorMessage('최소 1개 이상의 모집 포지션과 인원을 입력해 주세요.');
      return;
    }
    if (!effectiveMeetingZone) {
      setErrorMessage('캠퍼스 미팅 구역을 선택하거나 입력해 주세요.');
      return;
    }
    if (!leaderName.trim() || !leaderDept.trim()) {
      setErrorMessage('팀장 이름과 학과/학번 정보를 입력해 주세요.');
      return;
    }

    setSubmitting(true);

    try {
      const insertPayload = {
        title: title.trim(),
        contest_name: effectiveContestName,
        category,
        positions_status: formattedPositionsStatus,
        leader_name: leaderName.trim(),
        leader_dept: leaderDept.trim(),
        meeting_zone: effectiveMeetingZone,
        dday_badge: ddayBadge.trim() || '상시모집',
        poster_url: effectivePosterUrl || null,
      };

      const { data, error } = await supabase
        .from('team_posts')
        .insert([insertPayload])
        .select(
          'id, title, contest_name, category, positions_status, leader_name, leader_dept, meeting_zone, dday_badge, poster_url, created_at'
        );

      if (error) {
        throw error;
      }

      const insertedRow: TeamPost =
        data && data.length > 0
          ? (data[0] as TeamPost)
          : {
              id: Date.now(),
              ...insertPayload,
              created_at: new Date().toISOString(),
            };

      onSuccess(insertedRow);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
            ? String((err as { message: unknown }).message)
            : 'Supabase 등록 중 오류가 발생했습니다.';
      setErrorMessage(`등록에 실패했습니다: ${message}`);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Page Header */}
      <div className="pb-6 border-b border-slate-200 flex items-center justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-950 transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
            <span>홈 피드로 돌아가기</span>
          </button>
          <h1 className="mt-2.5 text-2xl sm:text-3xl font-extrabold text-slate-950 tracking-tight">
            모집글 등록
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            활동 기본 정보와 모집 포지션, 캠퍼스 미팅 구역을 작성하면 홈 피드에 즉시 공개됩니다.
          </p>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        {/* Form Column */}
        <form onSubmit={handleSubmit} className="lg:col-span-7 space-y-8">
          {/* 01. 활동 기본 정보 */}
          <section className="space-y-5">
            <h2 className="text-base font-bold text-slate-950">
              01. 활동 기본 정보
            </h2>

            <div>
              <label
                htmlFor="post-category"
                className="block text-sm font-medium text-slate-800 mb-2"
              >
                분야 카테고리 *
              </label>
              <div
                id="post-category"
                className="grid grid-cols-2 sm:grid-cols-4 gap-2"
              >
                {POST_CATEGORIES.map((cat) => {
                  const active = category === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => handleCategoryChange(cat)}
                      className={`px-3 py-2 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#00468C] text-white border-[#00468C]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="post-contest-name"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                공모전 / 활동명 *
              </label>
              <input
                id="post-contest-name"
                type="text"
                value={contestName}
                onChange={(e) => setContestName(e.target.value)}
                placeholder="예: 2026 대학생 브랜드 마케팅 아이디어 공모전"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#00468C]"
              />
            </div>

            <div>
              <label
                htmlFor="post-title"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                모집글 제목 *
              </label>
              <input
                id="post-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="예: 대상 목표로 함께 밤샘 전략 짤 디자이너·마케터 구합니다"
                className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#00468C]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="post-deadline-date"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  마감일 (D-Day 자동 계산)
                </label>
                <input
                  id="post-deadline-date"
                  type="date"
                  value={deadlineDate}
                  onChange={(e) => handleDateChange(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#00468C]"
                />
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {['D-3', 'D-7', 'D-14', '상시모집'].map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => {
                        setDeadlineDate('');
                        setDdayBadge(preset);
                      }}
                      className={`px-2.5 py-1 text-xs font-mono-tabular font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        ddayBadge === preset
                          ? 'bg-slate-900 text-white border-slate-900'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label
                  htmlFor="post-prize"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  총 상금 (선택)
                </label>
                <input
                  id="post-prize"
                  type="text"
                  value={prizeAmount}
                  onChange={(e) => setPrizeAmount(e.target.value)}
                  placeholder="예: 500만원 / 대상 300만원"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#00468C]"
                />
                <p className="mt-1.5 text-xs text-slate-500">
                  입력 시 공모전명과 함께 카드에 표기됩니다.
                </p>
              </div>
            </div>

            <div>
              <label
                htmlFor="post-poster-url"
                className="block text-sm font-medium text-slate-800 mb-1.5"
              >
                대표 포스터 이미지
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2.5">
                {POSTER_CHOICES.map((choice) => {
                  const active = !customPosterInput.trim() && posterUrl === choice.url;
                  return (
                    <button
                      key={choice.url}
                      type="button"
                      onClick={() => {
                        setCustomPosterInput('');
                        setPosterUrl(choice.url);
                      }}
                      className={`px-2.5 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#00468C] text-white border-[#00468C]'
                          : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      {choice.label}
                    </button>
                  );
                })}
              </div>
              <input
                id="post-poster-url"
                type="url"
                value={customPosterInput}
                onChange={(e) => setCustomPosterInput(e.target.value)}
                placeholder="직접 포스터 이미지 URL 입력 (선택 사항)"
                className="w-full px-3.5 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#00468C]"
              />
            </div>
          </section>

          {/* 02. 모집 포지션 및 인원 */}
          <section className="pt-8 border-t border-slate-200 space-y-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-slate-950">
                  02. 모집 포지션 및 인원
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  필요한 역할과 현재/모집 정원을 설정해 주세요.
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleAddPosition('')}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#00468C] bg-white border border-slate-200 hover:border-[#00468C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>포지션 추가</span>
              </button>
            </div>

            {/* Category Role Quick Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-500 mr-1">추천 역할:</span>
              {POSITION_PRESETS[category].map((presetRole) => (
                <button
                  key={presetRole}
                  type="button"
                  onClick={() => handleAddPosition(presetRole)}
                  className="px-2.5 py-1 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  + {presetRole}
                </button>
              ))}
            </div>

            <div className="space-y-2.5">
              {positions.map((pos, index) => (
                <div
                  key={pos.id}
                  className="flex flex-col sm:flex-row sm:items-center gap-2.5 p-3 bg-white border border-slate-200 rounded-lg"
                >
                  <input
                    type="text"
                    value={pos.role}
                    onChange={(e) =>
                      handleUpdatePosition(pos.id, 'role', e.target.value)
                    }
                    placeholder={`포지션 ${index + 1} (예: 프론트엔드)`}
                    aria-label={`포지션 ${index + 1} 이름`}
                    className="flex-1 px-3 py-1.5 text-sm bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-[#00468C]"
                  />

                  <div className="flex items-center justify-between sm:justify-end gap-2 shrink-0">
                    <label className="text-xs text-slate-500">현재</label>
                    <input
                      type="number"
                      min={0}
                      max={10}
                      value={pos.current}
                      onChange={(e) =>
                        handleUpdatePosition(
                          pos.id,
                          'current',
                          Math.max(0, Number.parseInt(e.target.value || '0', 10))
                        )
                      }
                      aria-label="현재 인원"
                      className="w-14 px-2 py-1.5 text-sm text-center font-mono-tabular bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-[#00468C]"
                    />
                    <span className="text-slate-400 text-sm">/</span>
                    <label className="text-xs text-slate-500">목표</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={pos.target}
                      onChange={(e) =>
                        handleUpdatePosition(
                          pos.id,
                          'target',
                          Math.max(1, Number.parseInt(e.target.value || '1', 10))
                        )
                      }
                      aria-label="모집 정원"
                      className="w-14 px-2 py-1.5 text-sm text-center font-mono-tabular bg-slate-50 border border-slate-200 rounded-md focus:outline-none focus:border-[#00468C]"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemovePosition(pos.id)}
                      disabled={positions.length <= 1}
                      aria-label="포지션 삭제"
                      className="p-1.5 text-slate-400 hover:text-[#DC2626] disabled:opacity-30 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* 03. 캠퍼스 미팅 구역 & 팀장 정보 */}
          <section className="pt-8 border-t border-slate-200 space-y-5">
            <h2 className="text-base font-bold text-slate-950">
              03. 캠퍼스 미팅 구역 및 팀장 정보
            </h2>

            <div>
              <label className="block text-sm font-medium text-slate-800 mb-2">
                주 활동 캠퍼스 미팅 구역 *
              </label>
              <div className="flex flex-wrap gap-2">
                {[...CAMPUS_MEETING_ZONES, '직접 입력'].map((zone) => {
                  const active = meetingZone === zone;
                  return (
                    <button
                      key={zone}
                      type="button"
                      onClick={() => setMeetingZone(zone)}
                      className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[#00468C] text-white border-[#00468C]'
                          : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <MapPin className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{zone}</span>
                    </button>
                  );
                })}
              </div>
              {meetingZone === '직접 입력' && (
                <input
                  type="text"
                  value={customZone}
                  onChange={(e) => setCustomZone(e.target.value)}
                  placeholder="예: 60주년기념관 2층 카페 또는 인하대 후문"
                  className="mt-2.5 w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#00468C]"
                />
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="post-leader-name"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  팀장 이름 *
                </label>
                <input
                  id="post-leader-name"
                  type="text"
                  value={leaderName}
                  onChange={(e) => setLeaderName(e.target.value)}
                  placeholder="예: 이인하"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#00468C]"
                />
              </div>

              <div>
                <label
                  htmlFor="post-leader-dept"
                  className="block text-sm font-medium text-slate-800 mb-1.5"
                >
                  학과 / 학번 *
                </label>
                <input
                  id="post-leader-dept"
                  type="text"
                  value={leaderDept}
                  onChange={(e) => setLeaderDept(e.target.value)}
                  placeholder="예: 경영학과 22학번"
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#00468C]"
                />
              </div>
            </div>
          </section>

          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 bg-red-50 border border-red-200 rounded-lg text-sm font-medium text-[#DC2626]"
            >
              {errorMessage}
            </div>
          )}

          <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-stretch sm:items-center justify-end gap-3">
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              취소
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-6 py-2.5 text-sm font-semibold text-white bg-[#00468C] hover:bg-[#00366E] disabled:opacity-60 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>
                {submitting ? '등록 중...' : '모집글 등록하고 추천 팀원 받기'}
              </span>
            </button>
          </div>
        </form>

        {/* Live Card Preview Column */}
        <aside className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              실시간 피드 카드 미리보기
            </h2>
            <span className="text-xs text-slate-500">홈 화면 반영 형태</span>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <PosterVisual
              posterUrl={effectivePosterUrl}
              category={category}
              title={title || '모집글 제목 미리보기'}
              className="w-full h-44"
            />
            <div className="p-5">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-medium text-slate-700">{category}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular font-semibold text-[#00468C]">
                  {ddayBadge || '상시모집'}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">방금 전</span>
              </div>

              <p className="mt-2.5 text-xs font-medium text-slate-500 truncate">
                {effectiveContestName || '공모전 / 활동명을 입력해 주세요'}
              </p>

              <h3 className="mt-1 text-base font-bold text-slate-950 leading-snug line-clamp-2">
                {title || '모집글 제목이 여기에 표시됩니다'}
              </h3>

              <div className="mt-4 pt-3.5 border-t border-slate-100">
                <p className="text-xs font-medium text-slate-500 mb-2">모집 포지션</p>
                {positions.some((p) => p.role.trim()) ? (
                  <ul className="space-y-1.5">
                    {positions
                      .filter((p) => p.role.trim())
                      .map((p) => (
                        <li
                          key={p.id}
                          className="flex items-center justify-between text-sm text-slate-700"
                        >
                          <span className="truncate pr-3">{p.role}</span>
                          <span className="font-mono-tabular text-xs font-semibold text-slate-900">
                            {p.current}/{p.target}
                          </span>
                        </li>
                      ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-400">포지션을 추가해 주세요</p>
                )}
              </div>
            </div>

            <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-3 text-xs text-slate-600">
              <div className="flex items-center gap-1.5 min-w-0">
                <MapPin className="w-3.5 h-3.5 text-[#00468C] shrink-0" aria-hidden="true" />
                <span className="truncate font-medium text-slate-700">
                  {effectiveMeetingZone || '캠퍼스 미팅 구역'}
                </span>
              </div>
              <span className="truncate text-slate-500">
                {leaderName || '팀장'}
                {leaderDept ? ` · ${leaderDept}` : ''}
              </span>
            </div>
          </div>
        </aside>
      </div>
    </main>
  );
}

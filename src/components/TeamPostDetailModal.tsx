import { useState } from 'react';
import { X, MapPin, User, Calendar, CheckCircle2 } from 'lucide-react';
import {
  TeamPost,
  formatRelativeDate,
  getDdayUrgency,
  parsePositionsStatus,
} from '../types/teamPost';
import { PosterVisual } from './PosterVisual';

interface TeamPostDetailModalProps {
  post: TeamPost | null;
  onClose: () => void;
}

export function TeamPostDetailModal({ post, onClose }: TeamPostDetailModalProps) {
  const [selectedRole, setSelectedRole] = useState<string>('');
  const [applicantInfo, setApplicantInfo] = useState<string>('');
  const [introNote, setIntroNote] = useState<string>('');
  const [appliedPostIds, setAppliedPostIds] = useState<Record<string, boolean>>({});
  const [formError, setFormError] = useState<string>('');

  if (!post) return null;

  const postKey = String(post.id);
  const isApplied = Boolean(appliedPostIds[postKey]);
  const parsedPositions = parsePositionsStatus(post.positions_status);
  const urgency = getDdayUrgency(post.dday_badge);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applicantInfo.trim()) {
      setFormError('이름과 학과/학번을 입력해 주세요.');
      return;
    }
    setFormError('');
    setAppliedPostIds((prev) => ({ ...prev, [postKey]: true }));
    setApplicantInfo('');
    setIntroNote('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/45 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-post-title"
      onClick={onClose}
    >
      <div
        className="bg-white border border-slate-200 rounded-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <PosterVisual
            posterUrl={post.poster_url}
            category={post.category}
            title={post.title}
            className="w-full h-52"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="닫기"
            className="absolute top-3 right-3 w-9 h-9 rounded-lg bg-white/95 text-slate-700 hover:text-slate-950 border border-slate-200 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-500">
            <span className="font-semibold text-slate-800">{post.category}</span>
            <span aria-hidden="true">·</span>
            <span
              className={`font-mono-tabular font-semibold ${
                urgency === 'critical'
                  ? 'text-[#DC2626]'
                  : urgency === 'soon'
                    ? 'text-[#D97706]'
                    : 'text-[#00468C]'
              }`}
            >
              {post.dday_badge || '상시모집'}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{formatRelativeDate(post.created_at)}</span>
          </div>

          <p className="mt-3 text-sm font-medium text-slate-600">{post.contest_name}</p>
          <h2
            id="modal-post-title"
            className="mt-1 text-2xl font-bold text-slate-950 leading-snug"
          >
            {post.title}
          </h2>

          {/* Key Details Grid */}
          <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4 py-4 border-y border-slate-200 text-sm">
            <div className="flex items-start gap-2.5">
              <MapPin className="w-4 h-4 text-[#00468C] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-slate-500">캠퍼스 미팅 구역</p>
                <p className="font-semibold text-slate-900 mt-0.5">{post.meeting_zone}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <User className="w-4 h-4 text-[#00468C] mt-0.5 shrink-0" aria-hidden="true" />
              <div>
                <p className="text-xs text-slate-500">팀장 정보</p>
                <p className="font-semibold text-slate-900 mt-0.5">
                  {post.leader_name}
                  {post.leader_dept ? ` · ${post.leader_dept}` : ''}
                </p>
              </div>
            </div>
          </div>

          {/* Positions Breakdown */}
          <div className="mt-6">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              모집 포지션 및 현황
            </h3>
            {parsedPositions.length > 0 ? (
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {parsedPositions.map((item, index) => (
                  <div
                    key={`${item.role}-${index}`}
                    className="px-4 py-2.5 flex items-center justify-between text-sm"
                  >
                    <span className="font-medium text-slate-800">{item.role}</span>
                    <span className="font-mono-tabular text-xs font-semibold text-[#00468C]">
                      {item.status || '모집 중'}
                    </span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-slate-700">
                {typeof post.positions_status === 'string'
                  ? post.positions_status
                  : '세부 포지션 협의'}
              </p>
            )}
          </div>

          {/* Apply / Coffee Chat Section */}
          <div className="mt-7 pt-6 border-t border-slate-200">
            {isApplied ? (
              <div className="flex items-start gap-3 p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-900">
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold">
                    {post.leader_name} 팀장님께 합류 요청을 전달했습니다.
                  </p>
                  <p className="text-xs text-emerald-700 mt-1">
                    {post.meeting_zone} 커피챗 일정은 인하대 학우 연락처로 안내됩니다.
                  </p>
                </div>
              </div>
            ) : (
              <form onSubmit={handleApply} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold text-slate-900">
                    팀 합류 및 커피챗 신청
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    빠른 응답
                  </span>
                </div>

                {parsedPositions.length > 0 && (
                  <div>
                    <label className="block text-xs font-medium text-slate-600 mb-1.5">
                      희망 포지션 선택
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {parsedPositions.map((pos, idx) => {
                        const active =
                          (selectedRole || parsedPositions[0]?.role) === pos.role;
                        return (
                          <button
                            key={`${pos.role}-${idx}`}
                            type="button"
                            onClick={() => setSelectedRole(pos.role)}
                            className={`px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                              active
                                ? 'bg-[#00468C] text-white border-[#00468C]'
                                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
                            }`}
                          >
                            {pos.role}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="apply-info"
                      className="block text-xs font-medium text-slate-600 mb-1"
                    >
                      이름 / 학과·학번 *
                    </label>
                    <input
                      id="apply-info"
                      type="text"
                      value={applicantInfo}
                      onChange={(e) => setApplicantInfo(e.target.value)}
                      placeholder="예: 김인하 / 컴퓨터공학과 22"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#00468C]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="apply-note"
                      className="block text-xs font-medium text-slate-600 mb-1"
                    >
                      한 줄 포트폴리오 / 각오
                    </label>
                    <input
                      id="apply-note"
                      type="text"
                      value={introNote}
                      onChange={(e) => setIntroNote(e.target.value)}
                      placeholder="관련 경험이나 가능한 시간대를 적어주세요"
                      className="w-full px-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#00468C]"
                    />
                  </div>
                </div>

                {formError && (
                  <p className="text-xs font-medium text-[#DC2626]">{formError}</p>
                )}

                <div className="flex justify-end gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    닫기
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 text-sm font-semibold text-white bg-[#00468C] hover:bg-[#00366E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    지원하기
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

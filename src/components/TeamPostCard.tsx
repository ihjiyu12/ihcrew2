import { MapPin, ArrowUpRight } from 'lucide-react';
import {
  TeamPost,
  formatRelativeDate,
  getDdayUrgency,
  parsePositionsStatus,
} from '../types/teamPost';
import { PosterVisual } from './PosterVisual';

interface TeamPostCardProps {
  post: TeamPost;
  onSelect: (post: TeamPost) => void;
}

export function TeamPostCard({ post, onSelect }: TeamPostCardProps) {
  const urgency = getDdayUrgency(post.dday_badge);
  const parsedPositions = parsePositionsStatus(post.positions_status);

  const ddayColorClass =
    urgency === 'critical'
      ? 'text-[#DC2626] font-semibold'
      : urgency === 'soon'
        ? 'text-[#D97706] font-semibold'
        : 'text-[#00468C] font-semibold';

  const urgencySuffix =
    urgency === 'critical' ? ' (마감 임박)' : urgency === 'soon' ? ' (곧 마감)' : '';

  return (
    <article
      onClick={() => onSelect(post)}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(post);
        }
      }}
      tabIndex={0}
      role="button"
      aria-label={`${post.title} 상세 보기`}
      className="group bg-white border border-slate-200 rounded-xl overflow-hidden flex flex-col justify-between transition-colors duration-150 hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00468C] cursor-pointer"
    >
      <div>
        <PosterVisual
          posterUrl={post.poster_url}
          category={post.category}
          title={post.title}
          className="w-full h-44"
        />

        <div className="p-5">
          {/* Unboxed metadata line — zero pills */}
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500">
            <span className="font-medium text-slate-700">{post.category}</span>
            <span aria-hidden="true">·</span>
            <span className={`font-mono-tabular ${ddayColorClass}`}>
              {post.dday_badge || '상시모집'}
              {urgencySuffix}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">{formatRelativeDate(post.created_at)}</span>
          </div>

          {/* Contest Name */}
          <p className="mt-2.5 text-xs font-medium text-slate-500 truncate">
            {post.contest_name}
          </p>

          {/* Post Title */}
          <h3 className="mt-1 text-base font-bold text-slate-950 leading-snug line-clamp-2 group-hover:text-[#00468C] transition-colors">
            {post.title}
          </h3>

          {/* Positions Status — clean hairline-separated rows, no nested pill cards */}
          <div className="mt-4 pt-3.5 border-t border-slate-100">
            <p className="text-xs font-medium text-slate-500 mb-2">모집 포지션</p>
            {parsedPositions.length > 0 ? (
              <ul className="space-y-1.5">
                {parsedPositions.slice(0, 3).map((item, idx) => (
                  <li
                    key={`${item.role}-${idx}`}
                    className="flex items-center justify-between text-sm text-slate-700"
                  >
                    <span className="truncate pr-3">{item.role}</span>
                    {item.status && (
                      <span className="font-mono-tabular text-xs font-semibold text-slate-900 shrink-0">
                        {item.status}
                      </span>
                    )}
                  </li>
                ))}
                {parsedPositions.length > 3 && (
                  <li className="text-xs text-slate-500">
                    외 {parsedPositions.length - 3}개 포지션
                  </li>
                )}
              </ul>
            ) : (
              <p className="text-sm text-slate-700 truncate">
                {typeof post.positions_status === 'string' && post.positions_status
                  ? post.positions_status
                  : '포지션 협의 모집'}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Footer Info: Campus Meeting Zone + Leader */}
      <div className="px-5 py-3.5 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between gap-3 text-xs text-slate-600">
        <div className="flex items-center gap-1.5 min-w-0">
          <MapPin className="w-3.5 h-3.5 text-[#00468C] shrink-0" aria-hidden="true" />
          <span className="truncate font-medium text-slate-700">
            {post.meeting_zone || '캠퍼스 협의'}
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0 text-slate-500">
          <span className="truncate max-w-[140px]">
            {post.leader_name}
            {post.leader_dept ? ` · ${post.leader_dept}` : ''}
          </span>
          <ArrowUpRight
            className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#00468C] transition-colors shrink-0"
            aria-hidden="true"
          />
        </div>
      </div>
    </article>
  );
}

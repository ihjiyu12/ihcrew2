import { Plus } from 'lucide-react';
import { SortOption, TeamCategory } from '../types/teamPost';

export type ActiveView = 'home' | 'post';

interface TopBarProps {
  activeView: ActiveView;
  sortBy: SortOption;
  onNavigateHome: (options?: { sortBy?: SortOption; category?: TeamCategory; zoneFilter?: string }) => void;
  onNavigatePost: () => void;
}

export function TopBar({
  activeView,
  sortBy,
  onNavigateHome,
  onNavigatePost,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element wordmark */}
        <button
          type="button"
          onClick={() => onNavigateHome({ sortBy: 'latest', category: '전체', zoneFilter: '' })}
          className="text-xl font-extrabold tracking-tight text-[#00468C] whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#00468C]"
        >
          InhaCrew
        </button>

        {/* Zone 2: Clean single-line text navigation links */}
        <nav
          aria-label="주 메뉴"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
        >
          <button
            type="button"
            onClick={() => onNavigateHome({ sortBy: 'latest', category: '전체', zoneFilter: '' })}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
              activeView === 'home' && sortBy === 'latest'
                ? 'text-slate-950 border-[#00468C] font-semibold'
                : 'border-transparent hover:text-slate-950'
            }`}
          >
            모집 피드
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome({ sortBy: 'deadline', category: '전체', zoneFilter: '' })}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
              activeView === 'home' && sortBy === 'deadline'
                ? 'text-slate-950 border-[#00468C] font-semibold'
                : 'border-transparent hover:text-slate-950'
            }`}
          >
            마감 임박
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome({ zoneFilter: '정석학술정보관' })}
            className="py-1 whitespace-nowrap shrink-0 border-b-2 border-transparent hover:text-slate-950 transition-colors cursor-pointer"
          >
            정석 모임
          </button>
          <button
            type="button"
            onClick={onNavigatePost}
            className={`py-1 whitespace-nowrap shrink-0 transition-colors cursor-pointer border-b-2 ${
              activeView === 'post'
                ? 'text-slate-950 border-[#00468C] font-semibold'
                : 'border-transparent hover:text-slate-950'
            }`}
          >
            팀원 모집하기
          </button>
        </nav>

        {/* Zone 3: Single primary action CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onNavigatePost}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#00468C] hover:bg-[#00366E] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00468C]"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>모집글 등록</span>
          </button>
        </div>
      </div>
    </header>
  );
}

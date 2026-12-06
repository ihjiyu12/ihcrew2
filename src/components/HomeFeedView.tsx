import { Search, ArrowUpDown, RefreshCw, Plus, CheckCircle2, X, MapPin } from 'lucide-react';
import {
  CATEGORY_TABS,
  SortOption,
  TeamCategory,
  TeamPost,
} from '../types/teamPost';
import { TeamPostCard } from './TeamPostCard';

interface HomeFeedViewProps {
  posts: TeamPost[];
  loading: boolean;
  error: string | null;
  selectedCategory: TeamCategory;
  sortBy: SortOption;
  searchQuery: string;
  zoneFilter: string;
  justCreatedPost: TeamPost | null;
  onDismissCreatedBanner: () => void;
  onSelectCategory: (category: TeamCategory) => void;
  onChangeSort: (sort: SortOption) => void;
  onChangeSearch: (query: string) => void;
  onClearZoneFilter: () => void;
  onRetryFetch: () => void;
  onSelectPost: (post: TeamPost) => void;
  onNavigatePost: () => void;
}

const RECOMMENDED_PEERS_BY_CATEGORY: Record<
  string,
  Array<{ name: string; dept: string; role: string; note: string }>
> = {
  '마케팅/기획': [
    { name: '박서연', dept: '경영학과 22', role: '전략 기획', note: '제일기획 아이디어 페스티벌 본선 경험' },
    { name: '김도윤', dept: '미디어커뮤니케이션 23', role: '콘텐츠 마케터', note: '교내 홍보대사 · 카드뉴스 제작 다수' },
  ],
  '디자인': [
    { name: '이지민', dept: '디자인융합학과 22', role: 'UI/UX 디자인', note: 'Figma 디자인 시스템 및 프로토타이핑' },
    { name: '최유진', dept: '시각디자인전공 21', role: '브랜드/그래픽', note: '전시 포스터 및 타이포그래피 작업' },
  ],
  '영상/숏폼': [
    { name: '정현우', dept: '연극영화학과 22', role: '촬영/연출', note: '숏폼 릴스 및 다큐멘터리 촬영 편집' },
    { name: '한소희', dept: '문화콘텐츠문화경영 23', role: '영상 편집', note: 'Premiere Pro · After Effects 모션 작업' },
  ],
  '웹/앱 개발': [
    { name: '강민준', dept: '컴퓨터공학과 21', role: '프론트엔드', note: 'React / TypeScript 서비스 배포 3회' },
    { name: '윤지호', dept: '인공지능공학과 22', role: '백엔드 · AI', note: 'Supabase · FastAPI · LLM 연동 경험' },
  ],
};

export function HomeFeedView({
  posts,
  loading,
  error,
  selectedCategory,
  sortBy,
  searchQuery,
  zoneFilter,
  justCreatedPost,
  onDismissCreatedBanner,
  onSelectCategory,
  onChangeSort,
  onChangeSearch,
  onClearZoneFilter,
  onRetryFetch,
  onSelectPost,
  onNavigatePost,
}: HomeFeedViewProps) {
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const visiblePosts = posts.filter((post) => {
    if (zoneFilter && !(post.meeting_zone || '').includes(zoneFilter)) {
      return false;
    }
    if (!normalizedQuery) return true;

    const haystacks = [
      post.title,
      post.contest_name,
      post.category,
      post.meeting_zone,
      post.leader_name,
      post.leader_dept,
      typeof post.positions_status === 'string'
        ? post.positions_status
        : JSON.stringify(post.positions_status ?? ''),
    ];

    return haystacks.some((val) =>
      String(val ?? '')
        .toLowerCase()
        .includes(normalizedQuery)
    );
  });

  const recommendedPeers = justCreatedPost
    ? RECOMMENDED_PEERS_BY_CATEGORY[justCreatedPost.category] ||
      RECOMMENDED_PEERS_BY_CATEGORY['마케팅/기획']
    : [];

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
      {/* Post-Registration Success + Matched Peers Notification */}
      {justCreatedPost && (
        <section
          aria-live="polite"
          className="mb-8 bg-white border border-emerald-200 rounded-xl p-5 sm:p-6"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <CheckCircle2
                className="w-5 h-5 text-[#16A34A] shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <h2 className="text-base font-bold text-slate-950">
                  모집글이 등록되었습니다 · 추천 인하대 팀원 {recommendedPeers.length}명
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  &ldquo;{justCreatedPost.title}&rdquo; 공고가 피드 최상단에 반영되었습니다.{' '}
                  {justCreatedPost.category} 분야에 관심 있는 학우 프로필을 먼저 확인해 보세요.
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onDismissCreatedBanner}
              aria-label="알림 닫기"
              className="p-1.5 text-slate-400 hover:text-slate-700 rounded-md cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-4 pt-4 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {recommendedPeers.map((peer) => (
              <div
                key={peer.name}
                className="flex items-center justify-between gap-3 py-1"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-semibold text-slate-900">{peer.name}</span>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <span className="text-xs text-slate-600">{peer.dept}</span>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <span className="text-xs font-medium text-[#00468C]">{peer.role}</span>
                  </div>
                  <p className="text-xs text-slate-500 mt-0.5 truncate">{peer.note}</p>
                </div>
                <button
                  type="button"
                  onClick={() => onSelectPost(justCreatedPost)}
                  className="px-3 py-1.5 text-xs font-medium text-[#00468C] border border-slate-200 hover:border-[#00468C] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  공고 확인
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Hero Editorial Intro */}
      <section className="pb-8 border-b border-slate-200 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold tracking-wide text-[#00468C]">
            인하대학교 공모전·프로젝트 크루 매칭
          </p>
          <h1
            className="mt-2 text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-950 tracking-tight leading-tight"
            style={{ textWrap: 'balance' }}
          >
            캠퍼스 안에서 바로 만나는 공모전 팀빌딩
          </h1>
          <p className="mt-3 text-sm sm:text-base text-slate-600 leading-relaxed">
            마케팅·디자인·영상·개발까지 필요한 포지션을 확인하고, 정석학술정보관과 하이테크센터에서
            바로 미팅할 인하대 팀원을 찾아보세요.
          </p>
        </div>

        <div className="flex items-center gap-6 shrink-0">
          <div className="text-right">
            <p className="text-xs text-slate-500">모집 중인 팀</p>
            <p className="font-mono-tabular text-2xl font-bold text-slate-950">
              {loading ? '-' : `${visiblePosts.length}팀`}
            </p>
          </div>
          <button
            type="button"
            onClick={onNavigatePost}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#00468C] hover:bg-[#00366E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>새 팀원 모집하기</span>
          </button>
        </div>
      </section>

      {/* Filter & Sort Toolbar */}
      <section
        aria-label="카테고리 및 정렬 필터"
        className="py-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        {/* Category Tabs */}
        <div
          role="tablist"
          aria-label="분야 카테고리"
          className="flex items-center gap-1.5 p-1 bg-slate-100 border border-slate-200 rounded-lg overflow-x-auto"
        >
          {CATEGORY_TABS.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onSelectCategory(category)}
                className={`px-3.5 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isActive
                    ? 'bg-white text-[#00468C] font-semibold shadow-xs'
                    : 'text-slate-600 hover:text-slate-950'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>

        {/* Search + Sort Controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div className="relative flex-1 sm:w-60">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onChangeSearch(e.target.value)}
              placeholder="공모전, 포지션, 미팅존 검색"
              aria-label="모집글 검색"
              className="w-full pl-9 pr-3 py-2 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-[#00468C]"
            />
          </div>

          <div
            role="group"
            aria-label="정렬 기준"
            className="inline-flex items-center p-1 bg-slate-100 border border-slate-200 rounded-lg shrink-0"
          >
            <button
              type="button"
              onClick={() => onChangeSort('latest')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sortBy === 'latest'
                  ? 'bg-white text-slate-950 font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              최신순
            </button>
            <button
              type="button"
              onClick={() => onChangeSort('deadline')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                sortBy === 'deadline'
                  ? 'bg-white text-[#00468C] font-semibold shadow-xs'
                  : 'text-slate-600 hover:text-slate-950'
              }`}
            >
              <ArrowUpDown className="w-3 h-3" aria-hidden="true" />
              <span>마감임박순</span>
            </button>
          </div>
        </div>
      </section>

      {/* Active Campus Zone Filter Bar */}
      {zoneFilter && (
        <div className="mb-5 flex items-center justify-between px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm">
          <div className="flex items-center gap-2 text-slate-700">
            <MapPin className="w-4 h-4 text-[#00468C]" aria-hidden="true" />
            <span>
              캠퍼스 미팅 구역 필터: <strong className="text-slate-950">{zoneFilter}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={onClearZoneFilter}
            className="text-xs font-medium text-[#00468C] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
          >
            필터 해제
          </button>
        </div>
      )}

      {/* Feed Content States */}
      {error ? (
        <section className="bg-white border border-red-200 rounded-xl p-8 text-center">
          <h2 className="text-base font-bold text-slate-950">
            모집글 목록을 불러오지 못했습니다
          </h2>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">{error}</p>
          <button
            type="button"
            onClick={onRetryFetch}
            className="mt-5 inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-[#00468C] hover:bg-[#00366E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" aria-hidden="true" />
            <span>다시 불러오기</span>
          </button>
        </section>
      ) : loading ? (
        <section
          aria-label="로딩 중"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="bg-white border border-slate-200 rounded-xl overflow-hidden animate-pulse"
            >
              <div className="h-44 bg-slate-200/70" />
              <div className="p-5 space-y-3">
                <div className="h-3 w-36 bg-slate-200 rounded" />
                <div className="h-3 w-48 bg-slate-100 rounded" />
                <div className="h-5 w-full bg-slate-200 rounded" />
                <div className="pt-3 border-t border-slate-100 space-y-2">
                  <div className="h-3.5 w-4/5 bg-slate-100 rounded" />
                  <div className="h-3.5 w-3/5 bg-slate-100 rounded" />
                </div>
              </div>
            </div>
          ))}
        </section>
      ) : visiblePosts.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-xl p-10 sm:p-14 text-center">
          <h2 className="text-lg font-bold text-slate-950">
            조건에 맞는 모집글이 아직 없습니다
          </h2>
          <p className="mt-2 text-sm text-slate-600 max-w-md mx-auto">
            {selectedCategory !== '전체' || searchQuery || zoneFilter
              ? '선택한 필터 조건을 초기화하거나 새로운 팀원 모집 공고를 직접 등록해 보세요.'
              : '첫 번째 인하대 공모전·프로젝트 모집글을 등록하고 함께할 팀원을 만나보세요.'}
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {(selectedCategory !== '전체' || searchQuery || zoneFilter) && (
              <button
                type="button"
                onClick={() => {
                  onSelectCategory('전체');
                  onChangeSearch('');
                  onClearZoneFilter();
                }}
                className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                전체 목록 보기
              </button>
            )}
            <button
              type="button"
              onClick={onNavigatePost}
              className="inline-flex items-center gap-1.5 px-5 py-2 text-sm font-semibold text-white bg-[#00468C] hover:bg-[#00366E] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>모집글 등록하기</span>
            </button>
          </div>
        </section>
      ) : (
        <section
          aria-label="팀원 모집 피드"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {visiblePosts.map((post) => (
            <TeamPostCard
              key={String(post.id)}
              post={post}
              onSelect={onSelectPost}
            />
          ))}
        </section>
      )}
    </main>
  );
}

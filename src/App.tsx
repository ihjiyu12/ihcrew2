import { useCallback, useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import {
  SortOption,
  TeamCategory,
  TeamPost,
  parseDdaySortValue,
} from './types/teamPost';
import { ActiveView, TopBar } from './components/TopBar';
import { HomeFeedView } from './components/HomeFeedView';
import { PostTeamView } from './components/PostTeamView';
import { TeamPostDetailModal } from './components/TeamPostDetailModal';

export default function App() {
  const [activeView, setActiveView] = useState<ActiveView>('home');
  const [posts, setPosts] = useState<TeamPost[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedCategory, setSelectedCategory] = useState<TeamCategory>('전체');
  const [sortBy, setSortBy] = useState<SortOption>('latest');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [zoneFilter, setZoneFilter] = useState<string>('');

  const [selectedPost, setSelectedPost] = useState<TeamPost | null>(null);
  const [justCreatedPost, setJustCreatedPost] = useState<TeamPost | null>(null);

  const fetchTeamPosts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      let query = supabase
        .from('team_posts')
        .select(
          'id, title, contest_name, category, positions_status, leader_name, leader_dept, meeting_zone, dday_badge, poster_url, created_at'
        );

      if (selectedCategory !== '전체') {
        query = query.eq('category', selectedCategory);
      }

      if (sortBy === 'latest') {
        query = query.order('created_at', { ascending: false });
      } else {
        query = query
          .order('dday_badge', { ascending: true })
          .order('created_at', { ascending: false });
      }

      const { data, error: queryError } = await query;

      if (queryError) {
        throw queryError;
      }

      const rows = (data ?? []) as TeamPost[];

      if (sortBy === 'deadline') {
        rows.sort(
          (a, b) =>
            parseDdaySortValue(a.dday_badge) - parseDdaySortValue(b.dday_badge)
        );
      }

      setPosts(rows);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : typeof err === 'object' && err !== null && 'message' in err
            ? String((err as { message: unknown }).message)
            : '데이터를 불러오는 중 문제가 발생했습니다.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [selectedCategory, sortBy]);

  useEffect(() => {
    fetchTeamPosts();
  }, [fetchTeamPosts]);

  // Real-time subscription so any new INSERT/UPDATE/DELETE in team_posts reflects live
  useEffect(() => {
    const channel = supabase
      .channel('team_posts_realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'team_posts' },
        () => {
          fetchTeamPosts();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchTeamPosts]);

  const handleNavigateHome = (options?: {
    sortBy?: SortOption;
    category?: TeamCategory;
    zoneFilter?: string;
  }) => {
    if (options?.sortBy !== undefined) setSortBy(options.sortBy);
    if (options?.category !== undefined) setSelectedCategory(options.category);
    if (options?.zoneFilter !== undefined) setZoneFilter(options.zoneFilter);
    setActiveView('home');
  };

  const handlePostCreated = async (createdPost: TeamPost) => {
    setJustCreatedPost(createdPost);
    setSelectedCategory('전체');
    setSortBy('latest');
    setZoneFilter('');
    setSearchQuery('');
    setActiveView('home');

    // Optimistic prepend followed by fresh Supabase query
    setPosts((prev) => {
      const exists = prev.some((item) => String(item.id) === String(createdPost.id));
      return exists ? prev : [createdPost, ...prev];
    });
    await fetchTeamPosts();
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <TopBar
        activeView={activeView}
        sortBy={sortBy}
        onNavigateHome={handleNavigateHome}
        onNavigatePost={() => setActiveView('post')}
      />

      <div className="flex-1">
        {activeView === 'home' ? (
          <HomeFeedView
            posts={posts}
            loading={loading}
            error={error}
            selectedCategory={selectedCategory}
            sortBy={sortBy}
            searchQuery={searchQuery}
            zoneFilter={zoneFilter}
            justCreatedPost={justCreatedPost}
            onDismissCreatedBanner={() => setJustCreatedPost(null)}
            onSelectCategory={setSelectedCategory}
            onChangeSort={setSortBy}
            onChangeSearch={setSearchQuery}
            onClearZoneFilter={() => setZoneFilter('')}
            onRetryFetch={fetchTeamPosts}
            onSelectPost={setSelectedPost}
            onNavigatePost={() => setActiveView('post')}
          />
        ) : (
          <PostTeamView
            onCancel={() => setActiveView('home')}
            onSuccess={handlePostCreated}
          />
        )}
      </div>

      <footer className="border-t border-slate-200 bg-white py-6 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <span>InhaCrew · 인하대학교 공모전·프로젝트 팀 매칭</span>
          <span>정석학술정보관 · 60주년기념관 · 하이테크센터</span>
        </div>
      </footer>

      <TeamPostDetailModal
        post={selectedPost}
        onClose={() => setSelectedPost(null)}
      />
    </div>
  );
}

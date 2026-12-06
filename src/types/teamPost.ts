export type TeamCategory =
  | '전체'
  | '마케팅/기획'
  | '디자인'
  | '영상/숏폼'
  | '웹/앱 개발';

export type PostCategory = Exclude<TeamCategory, '전체'>;

export type SortOption = 'latest' | 'deadline';

export interface TeamPost {
  id: string | number;
  title: string;
  contest_name: string;
  category: string;
  positions_status: string | Record<string, unknown> | Array<unknown> | null;
  leader_name: string;
  leader_dept: string;
  meeting_zone: string;
  dday_badge: string;
  poster_url: string | null;
  created_at: string;
}

export interface NewTeamPostPayload {
  title: string;
  contest_name: string;
  category: PostCategory;
  positions_status: string;
  leader_name: string;
  leader_dept: string;
  meeting_zone: string;
  dday_badge: string;
  poster_url: string | null;
}

export const CATEGORY_TABS: TeamCategory[] = [
  '전체',
  '마케팅/기획',
  '디자인',
  '영상/숏폼',
  '웹/앱 개발',
];

export const POST_CATEGORIES: PostCategory[] = [
  '마케팅/기획',
  '디자인',
  '영상/숏폼',
  '웹/앱 개발',
];

export const CATEGORY_POSTER_DEFAULTS: Record<string, string> = {
  '마케팅/기획': '/src/assets/images/poster_marketing_1796560179427.jpg',
  '디자인': '/src/assets/images/poster_design_1796560181925.jpg',
  '영상/숏폼': '/src/assets/images/poster_video_1796560180390.jpg',
  '웹/앱 개발': '/src/assets/images/poster_dev_1796560180742.jpg',
};

export const CAMPUS_MEETING_ZONES: string[] = [
  '정석학술정보관',
  '60주년기념관 스터디룸',
  '하이테크센터',
  '비룡플라자 / 5호관',
  '인경호 앞 벤치',
  '비대면 (온라인)',
];

export const POSITION_PRESETS: Record<PostCategory, string[]> = {
  '마케팅/기획': ['전략 기획', '데이터 리서치', '콘텐츠 마케터', '발표/PT'],
  '디자인': ['UI/UX 디자인', '브랜드/그래픽', '3D/모션', '프로토타이핑'],
  '영상/숏폼': ['촬영/연출', '영상 편집', '모션그래픽', '사운드/기획'],
  '웹/앱 개발': ['프론트엔드', '백엔드', 'AI/데이터', 'PM/기획'],
};

/**
 * Parses dday_badge strings (e.g., "D-DAY", "D-3", "D-14", "상시모집", "마감")
 * into numeric days remaining so deadline sorting never mis-orders D-10 before D-2.
 */
export function parseDdaySortValue(badge: string | null | undefined): number {
  if (!badge) return 9999;
  const normalized = badge.trim().toUpperCase();
  if (normalized === 'D-DAY' || normalized === 'D-0' || normalized === '오늘마감') {
    return 0;
  }
  const match = normalized.match(/^D-(\d+)$/);
  if (match) {
    return Number.parseInt(match[1], 10);
  }
  if (normalized.includes('마감임박')) {
    return 1;
  }
  if (normalized.includes('상시')) {
    return 900;
  }
  if (normalized.startsWith('D+') || normalized.includes('마감')) {
    return 5000;
  }
  return 999;
}

export function getDdayUrgency(badge: string | null | undefined): 'critical' | 'soon' | 'normal' {
  const days = parseDdaySortValue(badge);
  if (days <= 3) return 'critical';
  if (days <= 7) return 'soon';
  return 'normal';
}

export interface ParsedPositionItem {
  role: string;
  status: string;
}

/**
 * Safely normalizes positions_status regardless of whether Supabase stores it as
 * formatted text ("기획 1/2 · 디자인 0/1"), JSON string, array, or object.
 */
export function parsePositionsStatus(raw: TeamPost['positions_status']): ParsedPositionItem[] {
  if (!raw) return [];

  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];

    if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
      try {
        const parsed = JSON.parse(trimmed);
        return parsePositionsStatus(parsed);
      } catch {
        // Fall through to delimiter parsing
      }
    }

    return trimmed
      .split(/\s*[·,|/]\s*(?=[가-힣A-Za-z])/)
      .map((segment) => {
        const clean = segment.trim();
        const match = clean.match(/^(.+?)\s+(\d+\/\d+|\d+명|모집중|모집완료)$/);
        if (match) {
          return { role: match[1].trim(), status: match[2].trim() };
        }
        return { role: clean, status: '' };
      })
      .filter((item) => item.role.length > 0);
  }

  if (Array.isArray(raw)) {
    return raw.map((entry) => {
      if (typeof entry === 'string') {
        return { role: entry, status: '' };
      }
      if (entry && typeof entry === 'object') {
        const obj = entry as Record<string, unknown>;
        const role = String(obj.role ?? obj.name ?? obj.position ?? '포지션');
        const current = obj.current ?? obj.filled;
        const target = obj.target ?? obj.total ?? obj.count;
        const status =
          current !== undefined && target !== undefined
            ? `${current}/${target}`
            : String(obj.status ?? '');
        return { role, status };
      }
      return { role: String(entry), status: '' };
    });
  }

  if (typeof raw === 'object') {
    return Object.entries(raw).map(([role, val]) => ({
      role,
      status: String(val ?? ''),
    }));
  }

  return [];
}

export function formatRelativeDate(iso: string | null | undefined): string {
  if (!iso) return '방금 전';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '최근 등록';

  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  if (diffMin < 1) return '방금 전';
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  const diffDay = Math.floor(diffHour / 24);
  if (diffDay < 7) return `${diffDay}일 전`;

  return date.toLocaleDateString('ko-KR', {
    month: 'short',
    day: 'numeric',
  });
}

export function calculateDdayFromDate(dateStr: string): string {
  if (!dateStr) return '상시모집';
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return '상시모집';

  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays < 0) return `D+${Math.abs(diffDays)}`;
  if (diffDays === 0) return 'D-DAY';
  return `D-${diffDays}`;
}

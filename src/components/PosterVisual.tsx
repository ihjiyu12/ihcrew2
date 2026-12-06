import { useState } from 'react';
import { CATEGORY_POSTER_DEFAULTS } from '../types/teamPost';

interface PosterVisualProps {
  posterUrl: string | null | undefined;
  category: string;
  title: string;
  className?: string;
}

const FALLBACK_GRADIENTS: Record<string, string> = {
  '마케팅/기획': 'from-[#00468C] via-[#1E5AA0] to-[#0F294A]',
  '디자인': 'from-slate-700 via-slate-600 to-slate-800',
  '영상/숏폼': 'from-stone-800 via-amber-900/90 to-slate-900',
  '웹/앱 개발': 'from-slate-900 via-[#00366E] to-slate-800',
};

export function PosterVisual({
  posterUrl,
  category,
  title,
  className = 'w-full h-44',
}: PosterVisualProps) {
  const defaultSrc =
    CATEGORY_POSTER_DEFAULTS[category] ||
    CATEGORY_POSTER_DEFAULTS['마케팅/기획'];

  const [imgSrc, setImgSrc] = useState<string>(
    posterUrl && posterUrl.trim().length > 0 ? posterUrl.trim() : defaultSrc
  );
  const [hasFailed, setHasFailed] = useState<boolean>(false);

  const handleImageError = () => {
    if (imgSrc !== defaultSrc) {
      setImgSrc(defaultSrc);
    } else {
      setHasFailed(true);
    }
  };

  if (hasFailed) {
    const gradient = FALLBACK_GRADIENTS[category] || FALLBACK_GRADIENTS['마케팅/기획'];
    return (
      <div
        className={`${className} bg-gradient-to-br ${gradient} flex flex-col justify-between p-5 text-white select-none`}
      >
        <span className="text-xs font-medium tracking-wide text-white/75">
          {category || '인하크루 공모전'}
        </span>
        <p className="text-sm font-bold leading-snug line-clamp-2 text-white">
          {title}
        </p>
      </div>
    );
  }

  return (
    <div className={`${className} relative overflow-hidden bg-slate-100`}>
      <img
        src={imgSrc}
        alt={`${title} 대표 이미지`}
        referrerPolicy="no-referrer"
        onError={handleImageError}
        className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/35 to-transparent pointer-events-none"
      />
    </div>
  );
}

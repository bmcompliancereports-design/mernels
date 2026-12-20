import { useEffect, useState } from 'react';

const CHAPTERS = [
  { id: 'opening', num: '00', label: '1996 Film' },
  { id: 'founders', num: '01', label: 'The Story' },
  { id: 'los-banos', num: '02', label: 'Makiling' },
  { id: 'collection', num: '03', label: '21 Cakes' },
  { id: 'dedication-studio', num: '04', label: 'Write in Icing' },
  { id: 'membership', num: '05', label: 'Red Box Club' },
  { id: 'branches', num: '06', label: 'Pickup' },
] as const;

/**
 * Whisper-quiet desktop chapter navigation & scroll-progress hairline.
 * Hidden cleanly below 1024px so photography remains unobstructed.
 */
export function ChapterRail() {
  const [activeId, setActiveId] = useState<string>('opening');
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / maxScroll)));

      const viewportMid = window.innerHeight * 0.42;
      let current = 'opening';
      for (const ch of CHAPTERS) {
        const el = document.getElementById(ch.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= viewportMid) {
          current = ch.id;
        }
      }
      setActiveId(current);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleScroll);
    };
  }, []);

  return (
    <aside
      aria-label="Chapter progress"
      className={`pointer-events-none fixed right-3 top-1/2 z-40 hidden -translate-y-1/2 xl:flex flex-col items-end gap-3 transition-opacity duration-300 ${
        activeId === 'founders' ? 'opacity-0' : 'opacity-100'
      }`}
    >
      {/* Continuous hairline progress gauge */}
      <div className="relative h-24 w-px bg-black/20">
        <div
          className="absolute top-0 left-0 w-px bg-[#C4161C] origin-top"
          style={{
            height: '100%',
            transform: `scaleY(${Math.max(0.04, scrollProgress)})`,
          }}
        />
      </div>

      {/* Quiet chapter anchors — labels reveal strictly on hover/focus to never overlap content */}
      <nav aria-label="Section index" className={`${activeId === 'founders' ? 'pointer-events-none' : 'pointer-events-auto'} flex flex-col items-end gap-2`}>
        {CHAPTERS.map((ch) => {
          const isActive = activeId === ch.id;
          return (
            <a
              key={ch.id}
              href={`#${ch.id}`}
              aria-label={`Jump to ${ch.label}`}
              aria-current={isActive ? 'location' : undefined}
              className="group relative flex items-center justify-end py-1 text-[11px] font-mono tabular-nums"
            >
              <span className="pointer-events-none absolute right-6 whitespace-nowrap rounded-[2px] border border-black/12 bg-white/95 px-2 py-0.5 text-[#1E1310] opacity-0 transition-opacity duration-150 group-hover:opacity-100 group-focus-visible:opacity-100">
                {ch.num} · {ch.label}
              </span>
              <span
                className={`block h-[2px] transition-all duration-200 origin-right ${
                  isActive
                    ? 'w-5 bg-[#C4161C] ring-1 ring-white/80'
                    : 'w-2.5 bg-black/35 group-hover:w-4 group-hover:bg-[#1E1310]'
                }`}
              />
            </a>
          );
        })}
      </nav>
    </aside>
  );
}

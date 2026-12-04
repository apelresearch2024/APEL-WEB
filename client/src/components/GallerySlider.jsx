import { useEffect, useId, useRef, useState } from 'react';
import { LuChevronLeft, LuChevronRight, LuPause, LuPlay } from 'react-icons/lu';

const slideDuration = 3000;
const controlClass = 'inline-flex min-h-10 min-w-10 items-center justify-center gap-1.5 rounded-md border border-slate-200 px-2 text-sm font-medium text-[#15428a] hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#15428a]';

export default function GallerySlider({ title, photos, onImageError }) {
  const headingId = useId();
  const section = useRef(null);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [inView, setInView] = useState(false);

  const count = photos.length;
  const slide = count ? index % count : 0;
  const photo = photos[slide];
  const rotating = count > 1 && playing && !hovered && !focused && inView;

  useEffect(() => {
    const element = section.current;
    if (!element) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting));
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!rotating) return;
    const timeout = window.setTimeout(() => setIndex((current) => (current + 1) % count), slideDuration);
    return () => window.clearTimeout(timeout);
  }, [rotating, count, slide]);

  function move(offset) {
    setIndex((current) => (current + offset + count) % count);
  }

  const caption = photo?.caption || title;

  return (
    <section
      ref={section}
      aria-labelledby={headingId}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
      className="min-w-0 overflow-hidden rounded-xl border border-slate-200 bg-white"
    >
      <h3 id={headingId} className="px-4 py-3 text-lg font-semibold text-[#0b1b3d]">{title}</h3>
      {photo ? (
        <>
          <figure aria-live={rotating ? 'off' : 'polite'}>
            <a
              href={photo.largeUrl}
              target="_blank"
              rel="noreferrer"
              aria-label={`Open larger image of ${caption}`}
              className="block focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-[#15428a]"
            >
              <img
                key={photo.url}
                src={photo.url}
                alt={caption}
                loading="lazy"
                decoding="async"
                className="aspect-[4/3] max-h-96 w-full bg-slate-100 object-contain"
                onError={() => onImageError(photo.url)}
              />
            </a>
            <figcaption className="min-h-14 px-4 py-3 text-sm font-medium text-slate-700">{caption}</figcaption>
          </figure>
          {count > 1 && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-4 py-3">
              <button type="button" onClick={() => setPlaying(!playing)} aria-label={`${playing ? 'Pause' : 'Play'} ${title} slideshow`} className={controlClass}>
                {playing ? <LuPause aria-hidden="true" size={17} /> : <LuPlay aria-hidden="true" size={17} />}
                {playing ? 'Pause' : 'Play'}
              </button>
              <div className="flex items-center gap-2">
                <button type="button" onClick={() => move(-1)} aria-label={`Previous image in ${title}`} className={controlClass}>
                  <LuChevronLeft aria-hidden="true" size={20} />
                </button>
                <span className="min-w-10 text-center text-sm tabular-nums text-slate-600">{slide + 1} / {count}</span>
                <button type="button" onClick={() => move(1)} aria-label={`Next image in ${title}`} className={controlClass}>
                  <LuChevronRight aria-hidden="true" size={20} />
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <p className="grid aspect-[4/3] max-h-96 place-items-center bg-slate-100 p-4 text-center text-sm text-slate-600">
          Photos will appear here once available.
        </p>
      )}
    </section>
  );
}

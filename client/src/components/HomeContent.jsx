import { useEffect, useState } from 'react';
import {
  LuBookOpen, LuCircuitBoard, LuFlaskConical,
  LuMail, LuMapPin, LuPhone, LuUsers, LuZap,
} from 'react-icons/lu';
import { Link } from 'react-router-dom';
import piImage from '../assets/APEL_PI.jpeg';
import GallerySlider from './GallerySlider';
import featuredGallery from './featuredGallery.json';

const apiBase = (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, '');

const researchAreas = [
  {
    title: 'Power conversion',
    description: 'High-efficiency switched-mode and resonant converters, wide-bandgap SiC and GaN devices, and advanced gate drivers.',
    icon: LuCircuitBoard,
  },
  {
    title: 'Electric mobility',
    description: 'EV charging infrastructure, vehicle-to-grid and vehicle-to-home systems, wireless power transfer, and motor drives.',
    icon: LuZap,
  },
  {
    title: 'Grid and renewable energy',
    description: 'Grid-interactive power converters and power electronic systems for integrating renewable energy.',
    icon: LuFlaskConical,
  },
];

const labLinks = [
  { to: '/ongoing-projects', label: 'Ongoing projects', icon: LuFlaskConical },
  { to: '/completed-projects', label: 'Completed projects', icon: LuFlaskConical },
  { to: '/publications', label: 'Publications', icon: LuBookOpen },
  { to: '/scholars', label: 'Team', icon: LuUsers },
];

const focusClass = 'focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#15428a]';

function photoUrl(value, width = 720) {
  if (typeof value !== 'string' || !value.trim()) return null;

  try {
    const url = new URL(value, new URL('/', new URL(apiBase, window.location.origin)));
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;

    if (url.hostname === 'drive.google.com') {
      const fileId = url.pathname.match(/\/d\/([\w-]+)/)?.[1] || url.searchParams.get('id');
      if (fileId && /^[\w-]+$/.test(fileId)) {
        return `https://lh3.googleusercontent.com/d/${fileId}=w${width}`;
      }
    }

    return url.href;
  } catch {
    return null;
  }
}

async function loadItems(path, signal) {
  const response = await fetch(`${apiBase}/${path}`, { signal });
  if (!response.ok) throw new Error(`Could not load ${path}`);

  const result = await response.json();
  return result.success && Array.isArray(result.data) ? result.data : [];
}

export default function HomeContent() {
  const [announcements, setAnnouncements] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [failedPhotos, setFailedPhotos] = useState([]);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    loadItems('photos', signal)
      .then((items) => {
        if (!signal.aborted) {
          setPhotos(items.flatMap((item) => {
            const url = photoUrl(item?.url);
            return url ? [{ ...item, url, largeUrl: photoUrl(item.largeUrl || item.url, 1600) || url }] : [];
          }));
        }
      })
      .catch(() => {});

    loadItems('announcements', signal)
      .then((items) => {
        if (!signal.aborted) setAnnouncements(items.filter(Boolean));
      })
      .catch(() => {});

    return () => controller.abort();
  }, []);

  const categorizedPhotos = photos.filter(({ category }) => category);
  const legacyPhotos = photos.filter(({ category }) => !category);
  const availablePhotos = [...categorizedPhotos, ...featuredGallery, ...legacyPhotos]
    .filter(({ url }) => !failedPhotos.includes(url));
  const facilityPhotos = availablePhotos.filter(({ category }) => category !== 'lab-life').slice(0, 5);
  const labLifePhotos = availablePhotos.filter(({ category }) => category === 'lab-life').slice(0, 2);
  const isDesignPreview = import.meta.env.VITE_GALLERY_DESIGN_PREVIEW === 'true';
  const galleries = [
    { title: 'Hardware and designs', photos: facilityPhotos },
    { title: 'Lab life', photos: labLifePhotos },
  ].filter(({ photos: galleryPhotos }) => isDesignPreview || galleryPhotos.length > 0);

  function hideFailedPhoto(url) {
    setFailedPhotos((failed) => [...failed, url]);
  }

  return (
    <div className="bg-white text-slate-800">
      <section id="research" aria-labelledby="research-heading" className="scroll-mt-24 bg-slate-50">
        <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
          <h2 id="research-heading" className="font-serif text-3xl font-bold text-[#0b1b3d] sm:text-4xl">
            Research at APEL
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-3">
            {researchAreas.map(({ title, description, icon: Icon }) => (
              <div key={title} className="rounded-xl border border-slate-200 bg-white p-5 sm:p-6">
                <Icon aria-hidden="true" className="mb-4 text-[#15428a]" size={25} />
                <h3 className="text-lg font-semibold text-[#0b1b3d]">{title}</h3>
                <p className="mt-2 text-base leading-relaxed text-slate-600">{description}</p>
              </div>
            ))}
          </div>
          <nav aria-label="Explore the lab" className="mt-6">
            <ul className="grid grid-cols-2 gap-2 md:grid-cols-4 md:gap-4">
              {labLinks.map(({ to, label, icon: Icon }) => (
                <li key={to}>
                  <Link
                    to={to}
                    className={`flex h-full min-h-12 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-[#15428a] hover:border-blue-300 hover:bg-blue-50 sm:gap-3 sm:px-4 sm:text-base ${focusClass}`}
                  >
                    <Icon aria-hidden="true" className="shrink-0" size={18} />
                    {label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          {galleries.length > 0 && (
            <a href="#lab-gallery" className={`mt-5 inline-block rounded text-sm font-semibold text-[#15428a] underline underline-offset-4 ${focusClass}`}>
              View lab gallery
            </a>
          )}
        </div>
      </section>

      <div className="mx-auto grid max-w-7xl gap-8 px-5 py-12 sm:px-8 sm:py-16 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-14">
        <div className="space-y-9">
          <section aria-labelledby="about-heading">
            <h2 id="about-heading" className="font-serif text-3xl font-bold text-[#0b1b3d]">About the Lab</h2>
            <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
              Established in 2024 in the Department of Electrical Engineering at IIT Roorkee, APEL is led by
              Prof. Satish Shamsunder Belkhode. The lab designs, controls, and implements power
              electronic systems, with an emphasis on translating research into industrial applications.
            </p>
            <p className="mt-5 flex max-w-lg items-start gap-2.5 text-sm leading-relaxed text-slate-600">
              <LuMapPin aria-hidden="true" size={19} className="mt-0.5 shrink-0 text-[#15428a]" />
              Room 215, Power Electronics Lab Block, Department of Electrical Engineering,
              IIT Roorkee, Uttarakhand 247667
            </p>
          </section>


        </div>

        <div className="space-y-8">
          <section aria-labelledby="pi-heading" className="rounded-xl border border-slate-200 bg-slate-50 p-5 sm:p-6">
            <h2 id="pi-heading" className="font-serif text-2xl font-bold text-[#0b1b3d]">Principal Investigator</h2>
            <div className="mt-4 flex flex-wrap items-start gap-4">
              <img
                src={piImage}
                alt="Prof. Satish Belkhode"
                width="88"
                height="88"
                className="h-[88px] w-[88px] rounded-lg border border-slate-200 object-cover"
              />
              <div className="min-w-0 space-y-1">
                <h3 className="text-lg font-semibold text-[#0b1b3d]">Prof. Satish S. Belkhode</h3>
                <p className="text-sm text-slate-600">Assistant Professor, Electrical Engineering</p>
                <p className="text-sm text-slate-600">B.Tech (COEP) · M.Tech (NITW) · Ph.D. (IIT Bombay)</p>
              </div>
            </div>
            <div className="mt-4 grid justify-items-start gap-2 text-sm text-[#15428a]">
              <a href="mailto:satish.belkhode@ee.iitr.ac.in" className={`flex items-center gap-2 rounded underline-offset-4 hover:underline ${focusClass}`}>
                <LuMail aria-hidden="true" size={17} className="shrink-0" />
                <span className="break-all">satish.belkhode@ee.iitr.ac.in</span>
              </a>
              <a href="tel:+911332285843" className={`flex items-center gap-2 rounded underline-offset-4 hover:underline ${focusClass}`}>
                <LuPhone aria-hidden="true" size={17} className="shrink-0" />
                +91-1332285843
              </a>
            </div>
          </section>

          {announcements.length > 0 && (
            <section aria-labelledby="news-heading">
              <h2 id="news-heading" className="font-serif text-2xl font-bold text-[#0b1b3d]">Announcements &amp; news</h2>
              <ul className="mt-4 divide-y divide-slate-200">
                {announcements.slice(0, 3).map((item) => (
                  <li key={item._id} className="py-3 first:pt-0">
                    <p className="text-sm text-slate-600">
                      {new Date(item.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                    <h3 className="mt-1 font-semibold text-[#0b1b3d]">{item.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.description}</p>
                  </li>
                ))}
              </ul>
              <Link to="/announcements" className={`mt-3 inline-block rounded text-sm font-semibold text-[#15428a] underline underline-offset-4 ${focusClass}`}>
                View all announcements
              </Link>
            </section>
          )}
        </div>
      </div>
      {galleries.length > 0 && (
        <section id="lab-gallery" aria-labelledby="gallery-heading" className="scroll-mt-24 border-t border-slate-200 bg-slate-50">
          <div className="mx-auto max-w-7xl px-5 py-12 sm:px-8 sm:py-16">
            <h2 id="gallery-heading" className="font-serif text-3xl font-bold text-[#0b1b3d]">
              Lab gallery
            </h2>
            <div className="mt-6 grid gap-5 md:grid-cols-2">
              {galleries.map(({ title, photos: galleryPhotos }) => (
                <GallerySlider key={title} title={title} photos={galleryPhotos} onImageError={hideFailedPhoto} />
              ))}
            </div>
          </div>
        </section>
      )}

    </div>
  );
}

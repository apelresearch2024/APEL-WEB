import { Link } from 'react-router-dom';
import labBgImage from '../assets/HomeImage.webp';

export default function Hero() {
  return (
    <section className="relative isolate overflow-hidden bg-[#0b1b3d] text-white">
      <img
        src={labBgImage}
        alt=""
        fetchPriority="high"
        className="absolute inset-0 -z-20 h-full w-full object-cover object-center"
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#0b1b3d] via-[#0b1b3d]/95 to-[#0b1b3d]/60" />

      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8 sm:py-24 lg:py-28">
        <p className="mb-5 text-sm font-semibold tracking-wide text-amber-300">
          Department of Electrical Engineering · IIT Roorkee
        </p>
        <h1 className="max-w-3xl font-serif text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-7xl">
          Applied Power Electronics Laboratory
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-slate-100 sm:text-lg">
          APEL develops high-efficiency power converters and power electronic systems for
          electric mobility, renewable energy, and industrial applications.
        </p>
        <div className="mt-8 flex flex-wrap gap-3 text-sm sm:text-base">
          <a
            href="#research"
            className="inline-flex min-h-11 items-center rounded-md bg-amber-300 px-5 font-semibold text-[#0b1b3d] hover:bg-amber-200 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            Explore our research
          </a>
          <Link
            to="/publications"
            className="inline-flex min-h-11 items-center rounded-md border border-white/65 bg-[#0b1b3d]/60 px-5 font-semibold hover:bg-[#0b1b3d] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
          >
            View publications
          </Link>
        </div>
      </div>
    </section>
  );
}

import { useEffect, useRef, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { LuMenu, LuX } from 'react-icons/lu';

const publicLinks = [
  { to: '/', label: 'Home' },
  { to: '/ongoing-projects', label: 'Ongoing projects' },
  { to: '/completed-projects', label: 'Completed projects' },
  { to: '/publications', label: 'Publications' },
  { to: '/scholars', label: 'Team' },
  { to: '/achievements', label: 'Achievements' },
  { to: '/hiring', label: 'Hiring' },
];

const adminLinks = [
  { to: '/admin/dashboard', label: 'Dashboard' },
  { to: '/admin/applicationsDashboard', label: 'Applications' },
];

const focusClass = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300';
const navLinkClass = ({ isActive }) =>
  `flex min-h-11 items-center rounded px-2.5 text-sm font-medium ${focusClass} ${
    isActive ? 'bg-white/10 text-amber-200' : 'text-slate-200 hover:bg-white/10 hover:text-white'
  }`;

export default function Navbar() {
  const [openMenuAt, setOpenMenuAt] = useState(null);
  const menuButton = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();
  const isOpen = openMenuAt === location.key;
  const isLoggedIn = Boolean(localStorage.getItem('adminToken'));
  const links = isLoggedIn
    ? [...publicLinks, ...adminLinks]
    : [...publicLinks, { to: '/admin-login', label: 'Admin login' }];

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  function logout() {
    localStorage.removeItem('adminToken');
    setOpenMenuAt(null);
    navigate('/admin-login');
  }

  function closeOnEscape(event) {
    if (event.key === 'Escape' && isOpen) {
      setOpenMenuAt(null);
      menuButton.current?.focus();
    }
  }

  return (
    <header
      className="sticky top-0 z-40 border-b border-white/10 bg-[#0b1b3d] text-white"
      onKeyDown={closeOnEscape}
    >
      <div className="relative mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <NavLink
          to="/"
          end
          aria-label="APEL home"
          onClick={() => setOpenMenuAt(null)}
          className={`flex shrink-0 items-center gap-3 rounded ${focusClass}`}
        >
          <img src="/apel-logo.webp" alt="" width="48" height="48" className="h-12 w-12 rounded-full bg-white object-contain" />
          <span className="leading-tight">
            <span className="block text-lg font-bold tracking-wide">APEL</span>
            <span className="block text-sm text-slate-300">IIT Roorkee</span>
          </span>
        </NavLink>

        <button
          ref={menuButton}
          type="button"
          aria-expanded={isOpen}
          aria-controls="primary-navigation"
          onClick={() => setOpenMenuAt(isOpen ? null : location.key)}
          className={`inline-flex min-h-11 items-center gap-2 rounded-md px-3 text-sm font-semibold hover:bg-white/10 xl:hidden ${focusClass}`}
        >
          {isOpen ? <LuX aria-hidden="true" size={20} /> : <LuMenu aria-hidden="true" size={20} />}
          Menu
        </button>

        <nav
          id="primary-navigation"
          aria-label="Main navigation"
          className={`${isOpen ? 'block' : 'hidden'} absolute inset-x-0 top-full max-h-[calc(100dvh-4.5rem)] overflow-y-auto border-b border-white/15 bg-[#0b1b3d] px-5 py-3 shadow-lg sm:px-8 xl:static xl:block xl:max-h-none xl:overflow-visible xl:border-0 xl:p-0 xl:shadow-none`}
        >
          <ul className="flex flex-col gap-1 xl:flex-row xl:flex-wrap xl:justify-end">
            {links.map(({ to, label }) => (
              <li key={to}>
                <NavLink to={to} end={to === '/'} className={navLinkClass} onClick={() => setOpenMenuAt(null)}>
                  {label}
                </NavLink>
              </li>
            ))}
            {isLoggedIn && (
              <li>
                <button type="button" onClick={logout} className={navLinkClass({ isActive: false })}>
                  Logout
                </button>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
}

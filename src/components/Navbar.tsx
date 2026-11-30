import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import {
  CalendarHeart,
  Home,
  Lock,
  Menu,
  Sparkles,
  Trees,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useBookingStore } from '../hooks/useBookingStore';
import { isOwnerAuthenticated, OWNER_AUTH_EVENT } from '../lib/ownerAuth';
import { Logo } from './Logo';

export function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [ownerUnlocked, setOwnerUnlocked] = useState<boolean>(() => isOwnerAuthenticated());
  const location = useLocation();
  const navRef = useRef<HTMLElement | null>(null);
  const { bookings, inquiries } = useBookingStore();

  const totalSaved = bookings.length + inquiries.length;
  const pendingCount =
    bookings.filter((b) => b.status === 'Pending').length +
    inquiries.filter((i) => !i.status || i.status === 'Submitted').length;

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const syncAuth = () => setOwnerUnlocked(isOwnerAuthenticated());
    window.addEventListener(OWNER_AUTH_EVENT, syncAuth);
    window.addEventListener('storage', syncAuth);
    return () => {
      window.removeEventListener(OWNER_AUTH_EVENT, syncAuth);
      window.removeEventListener('storage', syncAuth);
    };
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const searchParams = new URLSearchParams(location.search);
  const mode = searchParams.get('mode');
  const isVenuesActive =
    location.pathname.startsWith('/explore-services') && mode === 'places';
  const isServicesActive =
    location.pathname.startsWith('/explore-services') && mode === 'services-only';

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-40 bg-[#FBF7F2]/95 backdrop-blur-md border-b border-[#E6DDD3]"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand */}
        <Link
          to="/"
          className="focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#5B1E3F] rounded-lg shrink-0"
          aria-label="Occazia.pk Home"
        >
          <Logo variant="light" size="md" />
        </Link>

        {/* Zone 2: Visitor Navigation */}
        <nav aria-label="Main navigation" className="hidden lg:flex items-center gap-7">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors rounded ${
                isActive
                  ? 'text-[#5B1E3F] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-0.5 after:bg-[#5B1E3F] after:rounded-full'
                  : 'text-[#5D5358] hover:text-[#1E191B]'
              }`
            }
          >
            Home
          </NavLink>

          <Link
            to="/explore-services?mode=places"
            className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors rounded ${
              isVenuesActive
                ? 'text-[#5B1E3F] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-0.5 after:bg-[#5B1E3F] after:rounded-full'
                : 'text-[#5D5358] hover:text-[#1E191B]'
            }`}
          >
            Venues
          </Link>

          <Link
            to="/explore-services?mode=services-only"
            className={`relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors rounded ${
              isServicesActive
                ? 'text-[#5B1E3F] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-0.5 after:bg-[#5B1E3F] after:rounded-full'
                : 'text-[#5D5358] hover:text-[#1E191B]'
            }`}
          >
            Supporting Services
          </Link>

          <NavLink
            to="/my-bookings"
            className={({ isActive }) =>
              `relative inline-flex items-center gap-1.5 py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors rounded ${
                isActive
                  ? 'text-[#5B1E3F] font-semibold after:absolute after:left-0 after:right-0 after:-bottom-0.5 after:h-0.5 after:bg-[#5B1E3F] after:rounded-full'
                  : 'text-[#5D5358] hover:text-[#1E191B]'
              }`
            }
          >
            My Bookings
            {totalSaved > 0 && (
              <span className="text-xs font-semibold text-[#5B1E3F] tabular-nums">
                ({totalSaved})
              </span>
            )}
          </NavLink>
        </nav>

        {/* Zone 3: Primary Action (plus subtle Owner Desk link ONLY when owner is signed in) */}
        <div className="flex items-center gap-2.5 shrink-0">
          {ownerUnlocked && (
            <Link
              to="/manager"
              className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-xl border transition-colors whitespace-nowrap shrink-0 ${
                location.pathname === '/manager'
                  ? 'bg-[#F4EDE4] text-[#5B1E3F] border-[#5B1E3F]/40'
                  : 'bg-white text-[#1E191B] border-[#E6DDD3] hover:bg-[#F4EDE4] hover:text-[#5B1E3F]'
              }`}
            >
              <Lock className="w-3.5 h-3.5 text-[#5B1E3F]" aria-hidden="true" />
              <span>Owner Desk</span>
              {pendingCount > 0 && (
                <span className="text-[11px] font-bold text-[#5B1E3F] tabular-nums">
                  ({pendingCount})
                </span>
              )}
            </Link>
          )}

          <Link
            to="/plan-occasion"
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors duration-150 whitespace-nowrap shrink-0"
          >
            Plan Event
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-controls="mobile-nav-drawer"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#E6DDD3] bg-white text-[#1E191B] hover:bg-[#F4EDE4] transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div
          id="mobile-nav-drawer"
          className="lg:hidden border-t border-[#E6DDD3] bg-[#FBF7F2] px-4 py-4 space-y-4 shadow-lg max-h-[calc(100vh-4rem)] overflow-y-auto"
        >
          <nav aria-label="Mobile navigation" className="grid grid-cols-1 gap-1">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#5B1E3F]/10 text-[#5B1E3F] font-semibold'
                    : 'text-[#1E191B] hover:bg-[#F4EDE4]'
                }`
              }
            >
              <Home className="w-4 h-4 text-[#5B1E3F]" aria-hidden="true" />
              Home
            </NavLink>
            <Link
              to="/explore-services?mode=places"
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isVenuesActive
                  ? 'bg-[#5B1E3F]/10 text-[#5B1E3F] font-semibold'
                  : 'text-[#1E191B] hover:bg-[#F4EDE4]'
              }`}
            >
              <Trees className="w-4 h-4 text-[#5B1E3F]" aria-hidden="true" />
              Venues (Picnics, Parties & Gatherings)
            </Link>
            <Link
              to="/explore-services?mode=services-only"
              className={`flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isServicesActive
                  ? 'bg-[#5B1E3F]/10 text-[#5B1E3F] font-semibold'
                  : 'text-[#1E191B] hover:bg-[#F4EDE4]'
              }`}
            >
              <UtensilsCrossed className="w-4 h-4 text-[#5B1E3F]" aria-hidden="true" />
              Supporting Services
            </Link>
            <NavLink
              to="/my-bookings"
              className={({ isActive }) =>
                `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#5B1E3F]/10 text-[#5B1E3F] font-semibold'
                    : 'text-[#1E191B] hover:bg-[#F4EDE4]'
                }`
              }
            >
              <span className="inline-flex items-center gap-2.5">
                <CalendarHeart className="w-4 h-4 text-[#5B1E3F]" aria-hidden="true" />
                My Bookings
              </span>
              {totalSaved > 0 && (
                <span className="text-xs font-semibold text-[#5B1E3F] tabular-nums">
                  ({totalSaved})
                </span>
              )}
            </NavLink>

            {ownerUnlocked && (
              <Link
                to="/manager"
                className="flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-semibold text-[#5B1E3F] bg-white border border-[#E6DDD3] mt-2"
              >
                <span className="inline-flex items-center gap-2.5">
                  <Lock className="w-4 h-4 text-[#5B1E3F]" aria-hidden="true" />
                  Owner Desk
                </span>
                {pendingCount > 0 && (
                  <span className="text-xs font-semibold text-[#5B1E3F] tabular-nums">
                    ({pendingCount})
                  </span>
                )}
              </Link>
            )}
          </nav>

          <Link
            to="/plan-occasion"
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-3 text-sm font-semibold text-[#FBF7F2] bg-[#5B1E3F] hover:bg-[#43142E] rounded-xl transition-colors"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            Plan Event
          </Link>
        </div>
      )}
    </header>
  );
}

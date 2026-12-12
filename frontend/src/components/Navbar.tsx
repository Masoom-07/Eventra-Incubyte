
import React, { useState } from 'react';
import { LogOut, Menu, Ticket, X } from 'lucide-react';
import type { AppRoute, AuthUser } from '../types';

interface NavbarProps {
  route: AppRoute;
  onNavigate: (route: AppRoute, options?: { scrollToExplore?: boolean }) => void;
  user: AuthUser | null;
  onOpenAuth: (mode: 'login' | 'signup') => void;
  onSignOut: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  route,
  onNavigate,
  user,
  onOpenAuth,
  onSignOut,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (target: AppRoute, scrollToExplore = false) => {
    setMobileMenuOpen(false);
    onNavigate(target, { scrollToExplore });
  };

  return (
    <header className="sticky top-0 z-30 bg-surface-container-lowest border-b border-outline">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-20 flex items-center justify-between gap-8">
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-xl cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-sm">
            <Ticket className="w-5 h-5" aria-hidden="true" />
          </span>
          <span className="font-headline text-xl font-semibold text-on-surface tracking-tight">
            EVENTRA
          </span>
        </button>

        <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className={`font-headline text-sm font-semibold py-1 border-b-2 transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
              route === 'home'
                ? 'text-primary border-primary'
                : 'text-on-surface-variant border-transparent hover:text-primary'
            }`}
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', true)}
            className="font-headline text-sm font-semibold py-1 border-b-2 border-transparent text-on-surface-variant hover:text-primary transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
          >
            Explore Events
          </button>
        </nav>

        <div className="hidden md:flex items-center gap-2 shrink-0">
          {user ? (
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => handleNav('bookings')}
                className={`inline-flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full border transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 ${
                  route === 'bookings'
                    ? 'bg-primary-container/50 border-primary/30 text-primary'
                    : 'bg-surface-container-low border-outline text-on-surface hover:border-primary/40'
                }`}
              >
                <span className="w-7 h-7 rounded-full bg-primary text-on-primary font-headline text-xs font-bold flex items-center justify-center shrink-0">
                  {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                </span>
                <span className="font-headline text-sm font-semibold truncate max-w-[140px]">
                  {user.name || user.email.split('@')[0] || 'Profile'}
                </span>
              </button>
              <button
                type="button"
                onClick={onSignOut}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl text-on-surface hover:bg-surface-container-low border border-outline font-headline text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogOut className="w-4 h-4" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          ) : (
            <>
              <button
                type="button"
                onClick={() => onOpenAuth('login')}
                className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl text-on-surface hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary font-headline text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => onOpenAuth('signup')}
                className="inline-flex items-center justify-center px-6 py-2.5 rounded-xl bg-primary text-on-primary hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 font-headline text-sm font-semibold transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0"
              >
                Sign Up
              </button>
            </>
          )}
        </div>

        <button
          type="button"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-xl text-on-surface hover:bg-surface-container-low transition-colors cursor-pointer"
        >
          {mobileMenuOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-surface-container-lowest border-t border-outline px-4 py-4 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => handleNav('home')}
            className="text-left px-3 py-2.5 rounded-xl font-headline text-sm font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
          >
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('home', true)}
            className="text-left px-3 py-2.5 rounded-xl font-headline text-sm font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
          >
            Explore Events
          </button>

          <div className="pt-2 mt-1 border-t border-outline-variant flex flex-col gap-2">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() => handleNav('bookings')}
                  className="w-full inline-flex items-center gap-2.5 px-3 py-2.5 rounded-xl bg-surface-container-low border border-outline font-headline text-sm font-semibold text-on-surface hover:border-primary/40 cursor-pointer"
                >
                  <span className="w-7 h-7 rounded-full bg-primary text-on-primary font-headline text-xs font-bold flex items-center justify-center shrink-0">
                    {(user.name || user.email || 'U').charAt(0).toUpperCase()}
                  </span>
                  <span className="truncate">
                    {user.name || user.email.split('@')[0] || 'My Profile'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onSignOut();
                  }}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-outline font-headline text-sm font-semibold text-on-surface hover:bg-surface-container-low cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth('login');
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl border border-outline font-headline text-sm font-semibold text-on-surface cursor-pointer"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    onOpenAuth('signup');
                  }}
                  className="flex-1 px-4 py-2.5 rounded-xl bg-primary text-on-primary font-headline text-sm font-semibold cursor-pointer"
                >
                  Sign Up
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

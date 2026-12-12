
import React from 'react';
import { Ticket } from 'lucide-react';
import type { AppRoute } from '../types';

interface FooterProps {
  onNavigate: (route: AppRoute) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  return (
    <footer className="bg-surface-container-lowest border-t border-outline mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center text-on-primary">
            <Ticket className="w-4 h-4" aria-hidden="true" />
          </span>
          <span className="font-headline text-sm font-semibold text-on-surface">
            EVENTRA
          </span>
          <span className="font-body text-sm text-on-surface-variant">
            © 2026 Eventra India Ticketing
          </span>
        </div>

        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => onNavigate('organizer')}
            className="font-body text-sm text-on-surface-variant hover:text-primary transition-colors duration-150 cursor-pointer"
          >
            Organizer Portal
          </button>
          <button
            type="button"
            onClick={() => onNavigate('bookings')}
            className="font-body text-sm text-on-surface-variant hover:text-primary transition-colors duration-150 cursor-pointer"
          >
            My Bookings
          </button>
        </div>
      </div>
    </footer>
  );
};

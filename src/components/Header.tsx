import { useState } from 'react';
import { Menu, Moon, Sun, X } from 'lucide-react';

export type ActiveView = 'showcase' | 'saved' | 'admin';

interface HeaderProps {
  activeView: ActiveView;
  savedCount: number;
  adminSignedIn: boolean;
  isDark: boolean;
  isManualTheme: boolean;
  onToggleTheme: () => void;
  onNavigate: (view: ActiveView, anchor?: string) => void;
}

export function Header({
  activeView,
  savedCount,
  adminSignedIn,
  isDark,
  isManualTheme,
  onToggleTheme,
  onNavigate,
}: HeaderProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLink = (view: ActiveView, anchor?: string) => {
    setMobileOpen(false);
    onNavigate(view, anchor);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#F9F8F6]/95 dark:bg-[#111316]/95 backdrop-blur-sm border-b border-[#E4E0D8] dark:border-[#262B33] transition-colors duration-200">
      <div className="max-w-[1320px] mx-auto px-6 md:px-10 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single text wordmark */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            handleLink('showcase');
          }}
          className="font-display text-[26px] leading-none font-medium tracking-[-0.01em] text-[#141619] dark:text-[#F0EDE6] whitespace-nowrap shrink-0"
        >
          Om Properties
        </a>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-[13px] text-[#5E646C] dark:text-[#A3A8B0]"
        >
          <a
            href="#collection"
            onClick={(e) => {
              e.preventDefault();
              handleLink('showcase', 'collection');
            }}
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-200 ${
              activeView === 'showcase'
                ? 'font-semibold text-[#141619] dark:text-[#F0EDE6] border-[#141619] dark:border-[#F0EDE6]'
                : 'border-transparent hover:text-[#141619] dark:hover:text-[#F0EDE6] hover:border-[#141619]/40 dark:hover:border-[#F0EDE6]/40'
            }`}
          >
            Homes
          </a>
          <button
            type="button"
            onClick={() => handleLink('saved')}
            className={`whitespace-nowrap shrink-0 py-1 border-b transition-colors duration-200 cursor-pointer ${
              activeView === 'saved'
                ? 'font-semibold text-[#141619] dark:text-[#F0EDE6] border-[#141619] dark:border-[#F0EDE6]'
                : 'border-transparent hover:text-[#141619] dark:hover:text-[#F0EDE6] hover:border-[#141619]/40 dark:hover:border-[#F0EDE6]/40'
            }`}
          >
            {savedCount > 0 ? `Saved (${savedCount})` : 'Saved'}
          </button>
          <a
            href="#contact"
            onClick={(e) => {
              e.preventDefault();
              handleLink('showcase', 'contact');
            }}
            className="whitespace-nowrap shrink-0 py-1 border-b border-transparent hover:text-[#141619] dark:hover:text-[#F0EDE6] hover:border-[#141619]/40 dark:hover:border-[#F0EDE6]/40 transition-colors duration-200"
          >
            Contact
          </a>
        </nav>

        {/* Zone 3: Theme toggle + primary action */}
        <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
            aria-pressed={isDark}
            title={
              isDark
                ? isManualTheme
                  ? 'Switch to light mode (manual)'
                  : 'Switch to light mode (auto-detected)'
                : isManualTheme
                  ? 'Switch to dark mode (manual)'
                  : 'Switch to dark mode (auto-detected)'
            }
            className="inline-flex items-center justify-center w-10 h-10 md:w-9 md:h-9 border border-[#E4E0D8] dark:border-[#2F3540] bg-transparent text-[#141619] dark:text-[#F0EDE6] hover:border-[#1B365D]/60 dark:hover:border-[#7EA6E0]/70 hover:text-[#1B365D] dark:hover:text-[#8BB0E8] transition-colors duration-200 cursor-pointer shrink-0"
          >
            {isDark ? (
              <Sun className="w-[16px] h-[16px] stroke-[1.5]" aria-hidden="true" />
            ) : (
              <Moon className="w-[16px] h-[16px] stroke-[1.5]" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={() => handleLink('admin')}
            className={`hidden md:inline-flex items-center justify-center px-5 py-2 text-[13px] font-semibold whitespace-nowrap shrink-0 transition-colors duration-200 cursor-pointer ${
              activeView === 'admin'
                ? 'bg-[#132642] dark:bg-[#4A79C2] text-white'
                : 'bg-[#1B365D] dark:bg-[#355E9B] text-white hover:bg-[#132642] dark:hover:bg-[#4A79C2]'
            }`}
          >
            {adminSignedIn ? 'Dashboard' : 'Admin'}
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 text-[#141619] dark:text-[#F0EDE6] cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5 stroke-[1.5]" /> : <Menu className="w-5 h-5 stroke-[1.5]" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#E4E0D8] dark:border-[#262B33] bg-[#F9F8F6] dark:bg-[#111316] px-6 py-4 flex flex-col gap-1"
        >
          <button
            type="button"
            onClick={() => handleLink('showcase', 'collection')}
            className="text-left py-3 text-sm font-medium text-[#141619] dark:text-[#F0EDE6] border-b border-[#E4E0D8]/70 dark:border-[#262B33] cursor-pointer"
          >
            Homes
          </button>
          <button
            type="button"
            onClick={() => handleLink('saved')}
            className="text-left py-3 text-sm font-medium text-[#141619] dark:text-[#F0EDE6] border-b border-[#E4E0D8]/70 dark:border-[#262B33] cursor-pointer"
          >
            {savedCount > 0 ? `Saved (${savedCount})` : 'Saved'}
          </button>
          <button
            type="button"
            onClick={() => handleLink('showcase', 'contact')}
            className="text-left py-3 text-sm font-medium text-[#141619] dark:text-[#F0EDE6] border-b border-[#E4E0D8]/70 dark:border-[#262B33] cursor-pointer"
          >
            Contact
          </button>
          <button
            type="button"
            onClick={() => handleLink('admin')}
            className="mt-3 w-full py-3 bg-[#1B365D] dark:bg-[#355E9B] text-white text-sm font-medium tracking-[0.03em] cursor-pointer"
          >
            Admin
          </button>
        </nav>
      )}
    </header>
  );
}

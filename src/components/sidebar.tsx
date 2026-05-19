'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Calendar, Settings, Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '@/lib/auth-context';

const NAV_ITEMS = [
  {
    label: 'Calendar',
    icon: <Calendar className="w-4 h-4" />,
    href: '/calendar',
  },
  {
    label: 'Accounts',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    href: '/accounts',
  },
  {
    label: 'Profile',
    icon: (
      <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}>
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
    href: '/profile',
  },
];

interface SidebarProps {
  mobileOpen?: boolean;
  onMobileClose?: () => void;
}

export function Sidebar({ mobileOpen: mobileOpenProp = false, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    setMobileOpen(mobileOpenProp);
  }, [mobileOpenProp]);

  const toggleMobile = () => {
    setMobileOpen(!mobileOpen);
    onMobileClose?.();
  };

  const isActive = (href: string) => {
    if (href === '/') return pathname === '/';
    return pathname.startsWith(href);
  };

  const displayName = user?.name || user?.email?.split('@')[0] || 'User';
  const email = user?.email || '';
  const initials = displayName.charAt(0).toUpperCase();

  return (
    <>
      {isMobile && (
        <button
          onClick={toggleMobile}
          className="fixed top-4 left-4 z-50 w-10 h-10 bg-white rounded-lg shadow-md flex items-center justify-center border border-gray-100"
        >
          <Menu className="w-5 h-5 text-gray-700" />
        </button>
      )}

      {mobileOpen && isMobile && (
        <div
          className="fixed inset-0 bg-black/30 z-40"
          onClick={toggleMobile}
        />
      )}

      <aside
        className={cn(
          'h-screen flex flex-col bg-white border-r border-gray-100 transition-transform duration-300',
          isMobile
            ? 'fixed inset-y-0 left-0 z-50 w-60'
            : 'static w-60 flex-shrink-0',
          isMobile && !mobileOpen ? '-translate-x-full' : 'translate-x-0'
        )}
      >
        <div className="p-5 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-600 flex items-center justify-center">
              <span className="text-white text-sm font-bold">⌗</span>
            </div>
            <span className="text-[15px] font-bold text-gray-900 tracking-tight">Syncalize</span>
          </div>
          {isMobile && (
            <button
              onClick={toggleMobile}
              className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-gray-100"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>
          )}
        </div>

        <nav className="flex-1 px-3 overflow-y-auto">
          <div className="mb-6">
            <p className="px-3 mb-2 text-[11px] font-semibold text-gray-400 uppercase tracking-wide">
              Menu
            </p>
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => isMobile && toggleMobile()}
                className={cn(
                  'flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors',
                  isActive(item.href)
                    ? 'bg-gray-900 text-white font-medium'
                    : 'text-gray-500 hover:bg-gray-50 hover:text-gray-700'
                )}
              >
                <span
                  className={cn(
                    'text-base leading-none opacity-70',
                    isActive(item.href) ? 'text-white' : 'text-gray-900'
                  )}
                >
                  {item.icon}
                </span>
                <span
                  className={cn(
                    'text-gray-900',
                    isActive(item.href)
                      ? 'font-medium text-white'
                      : 'font-normal text-gray-900'
                  )}
                >
                  {item.label}
                </span>
              </Link>
            ))}
          </div>
        </nav>

        {user && (
          <div className="p-4 border-t border-gray-100 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-400 to-emerald-500 flex items-center justify-center">
              <span className="text-[11px] font-bold text-white">{initials}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-[13px] font-medium text-gray-900 truncate">{displayName}</p>
              <p className="text-[11px] text-gray-500 truncate">{email}</p>
            </div>
            <Link href="/profile">
              <Settings className="w-4 h-4 text-gray-400" />
            </Link>
          </div>
        )}
      </aside>
    </>
  );
}
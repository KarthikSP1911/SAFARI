'use client';

import React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Globe, User, LogOut, ShieldCheck } from 'lucide-react';
import { useAuthStore } from '@/store/useAuthStore';

const NAV_LINKS = [
  { label: 'Ride', href: '/book' }
];

export const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  const isAdmin = user?.role === 'ROLE_ADMIN';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-black text-white h-[70px]">
      <div className="max-w-[1440px] mx-auto px-6 lg:px-16 h-full flex items-center justify-between">

        {/* Left: Logo & Nav Links */}
        <div className="flex items-center gap-10">
          <Link href="/" className="flex items-center">
            <span className="text-[32px] font-normal tracking-tighter">safari</span>
          </Link>

          <nav className="hidden lg:flex items-center gap-2">
            {NAV_LINKS.map((link) => (
              <Link
                key={link.label}
                href={link.href}
                className="text-[18px] font-medium hover:bg-zinc-800 px-4 py-2.5 rounded-full transition-colors duration-200 flex items-center gap-1.5"
              >
                {link.label}
                {link.hasDropdown && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m6 9 6 6 6-6" /></svg>
                )}
              </Link>
            ))}
            {isAdmin && (
              <Link
                href="/drivers"
                className="text-[18px] font-medium hover:bg-zinc-800 px-4 py-2.5 rounded-full transition-colors duration-200 flex items-center gap-1.5 text-yellow-400"
              >
                <ShieldCheck className="w-4 h-4" />
                Admin
              </Link>
            )}
          </nav>
        </div>

        {/* Right: Auth */}
        <div className="flex items-center gap-3">
          <button className="hidden lg:flex items-center gap-2 text-[18px] font-medium hover:bg-zinc-800 px-4 py-2.5 rounded-full transition-colors duration-200">
            <Globe className="w-5 h-5" />
            EN
          </button>

          {isAuthenticated && user ? (
            <>
              <Link
                href={isAdmin ? "/drivers" : "/profile"}
                className="hidden lg:flex items-center gap-2 text-[18px] font-medium hover:bg-zinc-800 px-4 py-2.5 rounded-full transition-colors duration-200"
              >
                <User className="w-5 h-5" />
                {user.username}
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-5 py-2.5 ml-2 text-[18px] font-medium text-black bg-white hover:bg-zinc-200 rounded-full transition-colors duration-200"
              >
                <LogOut className="w-4 h-4" />
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/auth"
                className="text-[18px] font-medium hover:bg-zinc-800 px-4 py-2.5 rounded-full transition-colors duration-200"
              >
                Log in
              </Link>
              <Link
                href="/auth"
                className="px-5 py-2.5 ml-2 text-[18px] font-medium text-black bg-white hover:bg-zinc-200 rounded-full transition-colors duration-200"
              >
                Sign up
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
};

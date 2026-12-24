import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { PublicPage } from '../types/orenzo';
import { BrandLogo } from './BrandLogo';

interface PublicLayoutProps {
  activePage: PublicPage;
  onNavigate: (page: PublicPage) => void;
  onOpenAuth: (mode: 'login' | 'register' | 'admin-login') => void;
  children: React.ReactNode;
}

const NAV_LINKS: { page: PublicPage; label: string }[] = [
  { page: 'home', label: 'Home' },
  { page: 'features', label: 'Features' },
  { page: 'landlords', label: 'For Landlords' },
  { page: 'tenants', label: 'For Tenants' },
  { page: 'about', label: 'About Us' },
  { page: 'contact', label: 'Contact' },
];

export function PublicLayout({
  activePage,
  onNavigate,
  onOpenAuth,
  children,
}: PublicLayoutProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNav = (page: PublicPage) => {
    onNavigate(page);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F5F8FC] text-[#18243A]">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-6">
          <BrandLogo tone="light" size="md" onClick={() => handleNav('home')} />

          <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
            {NAV_LINKS.map((item) => {
              const isActive = activePage === item.page;
              return (
                <button
                  key={item.page}
                  type="button"
                  onClick={() => handleNav(item.page)}
                  className={`text-sm font-medium whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                    isActive
                      ? 'text-[#101D3A] border-[#087E8B]'
                      : 'text-slate-600 border-transparent hover:text-[#101D3A]'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenAuth('login')}
              className="px-4 py-2 text-sm font-medium text-[#101D3A] hover:text-[#087E8B] transition-colors whitespace-nowrap shrink-0"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => onOpenAuth('register')}
              className="px-5 py-2 text-sm font-semibold text-white bg-[#087E8B] hover:bg-[#066670] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Get Started
            </button>
          </div>

          <button
            type="button"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="lg:hidden p-2 text-[#101D3A] rounded-lg hover:bg-slate-100"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {menuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-4 space-y-1 animate-fade-in">
            {NAV_LINKS.map((item) => (
              <button
                key={item.page}
                type="button"
                onClick={() => handleNav(item.page)}
                className={`block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium ${
                  activePage === item.page
                    ? 'bg-[#F5F8FC] text-[#087E8B]'
                    : 'text-[#18243A] hover:bg-[#F5F8FC]'
                }`}
              >
                {item.label}
              </button>
            ))}
            <div className="pt-3 mt-2 border-t border-slate-100 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenAuth('login');
                }}
                className="py-2.5 text-sm font-medium text-[#101D3A] border border-slate-300 rounded-lg"
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenAuth('register');
                }}
                className="py-2.5 text-sm font-semibold text-white bg-[#087E8B] rounded-lg"
              >
                Get Started
              </button>
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">{children}</main>

      <footer className="bg-[#101D3A] text-slate-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
            <div className="space-y-4">
              <BrandLogo tone="dark" size="md" onClick={() => handleNav('home')} />
              <p className="text-sm text-slate-300 leading-relaxed max-w-xs">
                Rent Management, Made Simple. A modern platform built to connect Indian landlords,
                PG owners, and tenants in one calm workspace.
              </p>
              <p className="text-xs text-slate-400">
                Support: [support@your-domain.in — Placeholder]
              </p>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-4">Platform</h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button onClick={() => handleNav('features')} className="hover:text-white transition-colors">
                    Features
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNav('landlords')} className="hover:text-white transition-colors">
                    For Landlords
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNav('tenants')} className="hover:text-white transition-colors">
                    For Tenants
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNav('how-it-works')} className="hover:text-white transition-colors">
                    How It Works
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-4">Company & Help</h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button onClick={() => handleNav('about')} className="hover:text-white transition-colors">
                    About Us
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNav('contact')} className="hover:text-white transition-colors">
                    Contact Us
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNav('faq')} className="hover:text-white transition-colors">
                    FAQ
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNav('support')} className="hover:text-white transition-colors">
                    Support Page
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-semibold text-white mb-4">Legal & Access</h3>
              <ul className="space-y-2.5 text-sm">
                <li>
                  <button onClick={() => handleNav('privacy')} className="hover:text-white transition-colors">
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNav('terms')} className="hover:text-white transition-colors">
                    Terms & Conditions
                  </button>
                </li>
                <li>
                  <button onClick={() => handleNav('refund')} className="hover:text-white transition-colors">
                    Refund & Cancellation Policy
                  </button>
                </li>
                <li>
                  <button
                    onClick={() => onOpenAuth('admin-login')}
                    className="text-slate-400 hover:text-white transition-colors"
                  >
                    Admin Portal
                  </button>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
            <p>© {new Date().getFullYear()} ORENZO. All rights reserved.</p>
            <p>
              [Registered entity name & office address placeholder — update before public launch]
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

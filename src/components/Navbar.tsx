import React, { useState } from 'react';
import { Menu, X, Globe } from 'lucide-react';
import { BrandLogo } from './BrandLogo';

interface NavbarProps {
  activeTab: string;
  currentView: 'studio' | 'digital';
  onNavigateSection: (id: string) => void;
  onOpenDigitalServices: () => void;
  onOpenBooking: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  currentView,
  onNavigateSection,
  onOpenDigitalServices,
  onOpenBooking
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navLinks = [
    { id: 'hero', label: 'TRANG CHỦ' },
    { id: 'about', label: 'GIỚI THIỆU' },
    { id: 'services', label: 'DỊCH VỤ' },
    { id: 'portfolio', label: 'DỰ ÁN' },
    { id: 'schedule', label: 'LỊCH HẸN' }
  ];

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    onNavigateSection(id);
  };

  const handleDigitalClick = () => {
    setMobileMenuOpen(false);
    onOpenDigitalServices();
  };

  return (
    <header className="sticky top-0 z-50 bg-[#FAFAFA]/95 backdrop-blur-md border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-6 py-3.5 flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark + S mark */}
        <button
          onClick={() => handleNavClick('hero')}
          className="shrink-0 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E31E24] rounded"
          aria-label="Hồng Sơn Studio - Trang chủ"
        >
          <BrandLogo variant="light" size="sm" />
        </button>

        {/* Zone 2: 5 concise single-line text nav links */}
        <nav className="hidden md:flex items-center gap-7 text-xs font-display font-bold tracking-wider">
          {navLinks.map((link) => {
            const isActive = currentView === 'studio' && activeTab === link.id;
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`whitespace-nowrap shrink-0 py-1.5 border-b-2 transition-colors ${
                  isActive
                    ? 'text-[#E31E24] border-[#E31E24]'
                    : 'text-[#111111] border-transparent hover:text-[#E31E24]'
                }`}
              >
                {link.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Digital Services (Domain/Hosting/VPS) + Primary CTA */}
        <div className="hidden sm:flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleDigitalClick}
            className={`px-3.5 py-2.5 text-xs font-display font-bold tracking-wider uppercase rounded transition-colors whitespace-nowrap shrink-0 inline-flex items-center gap-1.5 border ${
              currentView === 'digital'
                ? 'bg-[#111111] text-white border-[#111111]'
                : 'bg-white text-[#111111] border-zinc-300 hover:border-[#111111]'
            }`}
          >
            <Globe className={`w-3.5 h-3.5 ${currentView === 'digital' ? 'text-[#E31E24]' : 'text-[#E31E24]'}`} />
            <span>DỊCH VỤ SỐ</span>
          </button>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenBooking();
            }}
            className="px-5 py-2.5 text-xs font-display font-bold tracking-wider uppercase text-white bg-[#E31E24] rounded hover:bg-[#c8181e] transition-colors whitespace-nowrap shrink-0"
          >
            LIÊN HỆ NGAY
          </button>
        </div>

        {/* Mobile menu trigger */}
        <div className="flex md:hidden items-center gap-2.5">
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenBooking();
            }}
            className="px-3.5 py-2 text-[11px] font-display font-bold uppercase text-white bg-[#E31E24] rounded whitespace-nowrap"
          >
            LIÊN HỆ
          </button>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[#111111] hover:text-[#E31E24]"
            aria-label="Mở menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-white border-b border-zinc-200 px-6 py-4 space-y-2">
          {navLinks.map((link) => (
            <button
              key={link.id}
              onClick={() => handleNavClick(link.id)}
              className={`block w-full text-left py-2.5 text-xs font-display font-bold tracking-wider ${
                currentView === 'studio' && activeTab === link.id ? 'text-[#E31E24]' : 'text-[#111111]'
              }`}
            >
              {link.label}
            </button>
          ))}
          <div className="pt-2 space-y-2">
            <button
              type="button"
              onClick={handleDigitalClick}
              className={`w-full py-2.5 text-center text-xs font-display font-bold uppercase rounded flex items-center justify-center gap-1.5 border ${
                currentView === 'digital'
                  ? 'bg-[#111111] text-white border-[#111111]'
                  : 'bg-zinc-100 text-[#111111] border-zinc-300'
              }`}
            >
              <Globe className="w-3.5 h-3.5 text-[#E31E24]" />
              <span>DỊCH VỤ SỐ (TÊN MIỀN · HOSTING · VPS)</span>
            </button>
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenBooking();
              }}
              className="w-full py-3 text-center text-xs font-display font-bold uppercase text-white bg-[#E31E24] rounded"
            >
              ĐẶT LỊCH TƯ VẤN NGAY
            </button>
          </div>
        </div>
      )}
    </header>
  );
};

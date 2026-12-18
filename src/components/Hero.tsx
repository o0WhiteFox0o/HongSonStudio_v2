import React from 'react';
import { PenTool, CreditCard, BookOpen, Monitor, Camera, Play } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { HERO_IMAGE } from '../data/mockData';

interface HeroProps {
  onOpenBooking: () => void;
  onExplorePortfolio: () => void;
  onOpenVideoDemo: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  onOpenBooking,
  onExplorePortfolio,
  onOpenVideoDemo
}) => {
  const corePillars = [
    {
      icon: PenTool,
      title: 'Thiết kế Logo',
      desc: 'Tạo dấu ấn thương hiệu độc bản, sắc sảo và chuyên nghiệp.'
    },
    {
      icon: CreditCard,
      title: 'Nhận diện thương hiệu',
      desc: 'Xây dựng hệ thống hình ảnh thương hiệu đồng bộ và ấn tượng.'
    },
    {
      icon: Camera,
      title: 'Chụp ảnh & Phim sự kiện',
      desc: 'Sản xuất visual quảng cáo 4K, phóng sự sự kiện và studio concept.'
    },
    {
      icon: Monitor,
      title: 'Thiết kế Website',
      desc: 'Website hiện đại, chuẩn UX/UI, tích hợp công nghệ tối ưu trải nghiệm.'
    }
  ];

  return (
    <section id="hero" className="bg-[#FAFAFA]">
      {/* Top Light Hero Split matching Website Mockup */}
      <div className="max-w-7xl mx-auto px-6 py-14 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column: Slogan & Value Proposition */}
          <div className="lg:col-span-6 space-y-6">
            <div className="flex items-center gap-2 text-xs font-semibold text-zinc-600">
              <span className="text-[#E31E24] font-bold uppercase tracking-wider">Hồng Sơn Studio</span>
              <span aria-hidden="true">·</span>
              <span>Cần Thơ & An Giang</span>
              <span aria-hidden="true">·</span>
              <span>MST 1602163557</span>
            </div>

            <h1 className="font-display font-extrabold tracking-tight leading-[1.08] text-4xl sm:text-5xl lg:text-[54px] [text-wrap:balance]">
              <span className="text-[#E31E24] block">SÁNG TẠO</span>
              <span className="text-[#111111] block">ĐỂ KHÁC BIỆT</span>
            </h1>

            <p className="text-base sm:text-lg text-zinc-600 leading-relaxed max-w-xl">
              Hồng Sơn Studio cung cấp các giải pháp thiết kế sáng tạo, sản xuất hình ảnh, phim quảng cáo và phát triển nền tảng số chuyên nghiệp, hiệu quả cho thương hiệu của bạn.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={onExplorePortfolio}
                className="px-7 py-3.5 text-xs font-display font-bold tracking-wider uppercase text-white bg-[#E31E24] rounded hover:bg-[#c8181e] transition-colors shadow-sm whitespace-nowrap"
              >
                XEM DỰ ÁN
              </button>

              <button
                onClick={onOpenBooking}
                className="px-6 py-3.5 text-xs font-display font-bold tracking-wider uppercase text-[#111111] bg-white border border-zinc-300 rounded hover:border-[#111111] transition-colors whitespace-nowrap"
              >
                ĐẶT LỊCH TƯ VẤN
              </button>
            </div>
          </div>

          {/* Right Column: Geometric Brand Showcase + Showreel Visual */}
          <div className="lg:col-span-6">
            <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-stretch">
              {/* Brand Emblem Card matching mockup right side */}
              <div className="sm:col-span-6 bg-white border border-zinc-200 rounded-xl p-8 flex flex-col items-center justify-center text-center shadow-sm">
                <BrandLogo variant="light" size="lg" layout="stacked" />
                <div className="mt-6 pt-5 border-t border-zinc-100 w-full flex items-center justify-center gap-2 text-[11px] font-medium text-zinc-500">
                  <span>Nghệ thuật</span>
                  <span aria-hidden="true">·</span>
                  <span>Hình ảnh</span>
                  <span aria-hidden="true">·</span>
                  <span>Công nghệ số</span>
                </div>
              </div>

              {/* Production Showreel Preview Card */}
              <div className="sm:col-span-6 relative rounded-xl overflow-hidden border border-zinc-200 bg-[#111111] min-h-[280px] group">
                <img
                  src={HERO_IMAGE}
                  alt="Hồng Sơn Studio - Sản xuất hình ảnh và phim sự kiện 4K"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-85 group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#111111] via-[#111111]/35 to-transparent" />

                <button
                  onClick={onOpenVideoDemo}
                  className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-14 h-14 rounded-full bg-[#E31E24] hover:bg-[#c8181e] text-white flex items-center justify-center pl-0.5 shadow-lg transition-transform hover:scale-105"
                  aria-label="Xem Showreel Hồng Sơn Studio"
                >
                  <Play className="w-6 h-6 fill-white text-white" />
                </button>

                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <div className="text-[11px] font-display font-bold uppercase tracking-wider text-[#E31E24]">
                    SHOWREEL 2026
                  </div>
                  <div className="text-xs font-medium text-zinc-200 mt-0.5">
                    Sản xuất Visual & Phim Sự Kiện 4K
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Core Black (#111111) Services Strip matching Website Mockup */}
      <div className="bg-[#111111] text-[#FAFAFA] py-14 lg:py-16 border-t border-zinc-800">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-10">
            <div className="text-xs font-display font-bold tracking-wider uppercase text-[#E31E24] mb-2">
              DỊCH VỤ CỦA CHÚNG TÔI
            </div>
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
              Giải pháp thiết kế &amp; sản xuất toàn diện
            </h2>
            <div className="w-12 h-0.5 bg-[#E31E24] mt-3" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {corePillars.map((item, idx) => {
              const Icon = item.icon;
              return (
                <div
                  key={idx}
                  className="pt-4 border-t border-zinc-800 hover:border-[#E31E24] transition-colors"
                >
                  <Icon className="w-7 h-7 text-[#E31E24] mb-4 stroke-[1.75]" />
                  <h3 className="text-sm font-display font-bold text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
};

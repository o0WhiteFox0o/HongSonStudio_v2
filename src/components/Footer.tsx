import React from 'react';
import { Phone, Mail, Globe, MapPin, FileText, Server } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { STUDIO_CONTACT } from '../data/mockData';

interface FooterProps {
  onOpenDigitalServices?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onOpenDigitalServices }) => {
  return (
    <footer className="bg-[#111111] text-zinc-300 text-xs py-14 border-t-4 border-t-[#E31E24]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 mb-12">
          {/* Brand Column */}
          <div className="md:col-span-4 space-y-4">
            <BrandLogo variant="dark" size="md" />
            <p className="text-zinc-400 leading-relaxed text-xs max-w-sm">
              Hồng Sơn Studio - Điểm giao thoa giữa Nghệ thuật, Sáng tạo hình ảnh và Giải pháp công nghệ số. Sáng tạo để khác biệt cho thương hiệu của bạn.
            </p>
            <div className="pt-1 text-[11px] font-mono text-zinc-400 flex items-center gap-2">
              <FileText className="w-3.5 h-3.5 text-[#E31E24]" />
              <span>MST: {STUDIO_CONTACT.mst}</span>
            </div>
          </div>

          {/* Direct Contact Info matching Business Card */}
          <div className="md:col-span-4 space-y-3">
            <div className="text-xs font-display font-bold text-white uppercase tracking-wider mb-3">
              Thông Tin Liên Hệ Chính Thức
            </div>

            <div className="flex items-center gap-2.5 text-zinc-300">
              <Phone className="w-4 h-4 text-[#E31E24] shrink-0" />
              <span className="font-mono font-semibold">
                <a href="tel:0907246576" className="hover:text-white">0907 246 576</a>
                {' - '}
                <a href="tel:0778766655" className="hover:text-white">0778 766 655</a>
              </span>
            </div>

            <div className="flex items-center gap-2.5 text-zinc-300">
              <Mail className="w-4 h-4 text-[#E31E24] shrink-0" />
              <a href={`mailto:${STUDIO_CONTACT.email}`} className="hover:text-white transition-colors">
                {STUDIO_CONTACT.email}
              </a>
            </div>

            <div className="flex items-center gap-2.5 text-zinc-300">
              <Globe className="w-4 h-4 text-[#E31E24] shrink-0" />
              <a href="https://www.hongsonstudio.com" target="_blank" rel="noreferrer" className="hover:text-white transition-colors">
                {STUDIO_CONTACT.website}
              </a>
            </div>

            <div className="flex items-center gap-2.5 text-zinc-300">
              <Server className="w-4 h-4 text-[#E31E24] shrink-0" />
              <button
                type="button"
                onClick={onOpenDigitalServices}
                className="hover:text-white transition-colors font-semibold text-left"
              >
                Dịch Vụ Số (Tên Miền · Hosting · Cloud VPS)
              </button>
            </div>
          </div>

          {/* Branch Offices from Business Card */}
          <div className="md:col-span-4 space-y-3">
            <div className="text-xs font-display font-bold text-white uppercase tracking-wider mb-3">
              Hệ Thống Chi Nhánh Trực Tiếp
            </div>

            <div className="flex items-start gap-2.5 text-zinc-300">
              <MapPin className="w-4 h-4 text-[#E31E24] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-white">Cần Thơ</div>
                <div className="text-zinc-400">162 Phạm Ngũ Lão, Ninh Kiều, CT</div>
              </div>
            </div>

            <div className="flex items-start gap-2.5 text-zinc-300">
              <MapPin className="w-4 h-4 text-[#E31E24] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold text-white">An Giang</div>
                <div className="text-zinc-400">212 Thục Phán, Long Xuyên, AG</div>
              </div>
            </div>
          </div>
        </div>

        {/* Quiet Copyright Bar */}
        <div className="pt-8 border-t border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-zinc-500 text-[11px]">
          <div>
            © 2026 Hồng Sơn Studio. All rights reserved. Fanpage: {STUDIO_CONTACT.fanpage}.
          </div>
          <div className="flex items-center gap-4">
            <a href="#about" className="hover:text-white transition-colors">Giới Thiệu</a>
            <span>·</span>
            <a href="#services" className="hover:text-white transition-colors">Dịch Vụ</a>
            <span>·</span>
            <a href="#portfolio" className="hover:text-white transition-colors">Dự Án</a>
            <span>·</span>
            <a href="#booking" className="hover:text-white transition-colors">Đặt Lịch</a>
            <span>·</span>
            <button
              type="button"
              onClick={onOpenDigitalServices}
              className="hover:text-white transition-colors"
            >
              Dịch Vụ Số
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

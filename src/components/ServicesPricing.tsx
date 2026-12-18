import React from 'react';
import { ServicePackage } from '../types';
import { Check, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

interface ServicesPricingProps {
  packages: ServicePackage[];
  onSelectPackage: (packageId: string) => void;
}

export const ServicesPricing: React.FC<ServicesPricingProps> = ({ packages, onSelectPackage }) => {
  const formatVnd = (num: number) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(num);
  };

  const categoryLabels: Record<string, string> = {
    branding: 'Logo & Nhận Diện',
    production: 'Phim & Ảnh Sự Kiện',
    website: 'Website & Công Nghệ',
    wedding: 'Cưới & Studio Concept'
  };

  return (
    <section id="services" className="py-16 lg:py-24 border-b border-zinc-200 bg-[#FAFAFA]">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="w-1 h-7 bg-[#E31E24] inline-block" />
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[#111111] tracking-tight uppercase">
                BẢNG GIÁ &amp; GÓI DỊCH VỤ
              </h2>
            </div>
            <p className="text-sm text-zinc-600 pl-4 max-w-2xl">
              Giải pháp trọn gói minh bạch chi phí cho mọi nhu cầu: Nhận diện thương hiệu, Quay chụp sự kiện, TVC quảng cáo và Thiết kế Website chuyên nghiệp.
            </p>
          </div>
          <span className="px-2.5 py-1 bg-[#111111] text-white text-[11px] font-display font-bold uppercase tracking-wider self-start">
            BÁO GIÁ CHUẨN
          </span>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className={`relative rounded-xl p-6 flex flex-col justify-between transition-all ${
                pkg.popular
                  ? 'bg-[#111111] text-white border-2 border-[#E31E24] shadow-lg'
                  : 'bg-white text-[#111111] border border-zinc-200 hover:border-zinc-400'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-display font-bold text-[#E31E24] uppercase tracking-wider">
                    {categoryLabels[pkg.category] || 'Dịch Vụ'}
                  </span>
                  {pkg.popular && (
                    <span className="text-[10px] font-display font-bold uppercase text-white bg-[#E31E24] px-2 py-0.5 rounded-sm">
                      Tiêu Biểu
                    </span>
                  )}
                </div>

                <h3 className={`text-base font-display font-bold mb-2 leading-snug ${pkg.popular ? 'text-white' : 'text-[#111111]'}`}>
                  {pkg.name}
                </h3>
                <p className={`text-xs mb-4 leading-relaxed ${pkg.popular ? 'text-zinc-400' : 'text-zinc-600'}`}>
                  {pkg.summary}
                </p>

                {/* Price */}
                <div className={`py-4 border-y mb-5 ${pkg.popular ? 'border-zinc-800' : 'border-zinc-200'}`}>
                  <div className={`text-[11px] ${pkg.popular ? 'text-zinc-400' : 'text-zinc-500'}`}>Chi phí đầu tư từ:</div>
                  <div className={`text-2xl font-display font-extrabold mt-0.5 tabular-nums ${pkg.popular ? 'text-white' : 'text-[#111111]'}`}>
                    {formatVnd(pkg.priceVnd)}
                  </div>
                  <div className={`text-[11px] mt-1 ${pkg.popular ? 'text-zinc-400' : 'text-zinc-500'}`}>
                    {pkg.duration} · {pkg.crewSize}
                  </div>
                </div>

                {/* Features */}
                <div className="space-y-4 mb-6">
                  <div>
                    <div className={`text-[11px] font-display font-bold uppercase tracking-wider mb-2 ${pkg.popular ? 'text-zinc-300' : 'text-zinc-700'}`}>
                      Quy chuẩn triển khai:
                    </div>
                    <ul className="space-y-2 text-xs">
                      {pkg.features.map((feat, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#E31E24] shrink-0 mt-0.5" />
                          <span className={pkg.popular ? 'text-zinc-300' : 'text-zinc-600'}>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <div className={`text-[11px] font-display font-bold uppercase tracking-wider mb-2 ${pkg.popular ? 'text-zinc-300' : 'text-zinc-700'}`}>
                      Bàn giao hoàn chỉnh:
                    </div>
                    <ul className="space-y-1.5 text-xs">
                      {pkg.deliverables.map((del, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[#E31E24] font-bold">·</span>
                          <span className={pkg.popular ? 'text-zinc-300' : 'text-zinc-600'}>{del}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              <button
                onClick={() => onSelectPackage(pkg.id)}
                className={`w-full py-3 text-xs font-display font-bold uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2 ${
                  pkg.popular
                    ? 'bg-[#E31E24] hover:bg-[#c8181e] text-white'
                    : 'bg-[#111111] hover:bg-[#E31E24] text-white'
                }`}
              >
                <span>Chọn Gói &amp; Đặt Lịch</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        {/* Commitment bar */}
        <div className="mt-10 p-6 rounded-xl bg-white border border-zinc-200 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-zinc-600">
          <div className="flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#E31E24] shrink-0 mt-0.5" />
            <div>
              <div className="font-display font-bold text-[#111111] mb-0.5">Hợp Đồng &amp; Hóa Đơn VAT (MST 1602163557)</div>
              <p>Quy trình pháp lý minh bạch, cam kết tiến độ và bảo hộ quyền sở hữu trí tuệ 100% cho doanh nghiệp.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Zap className="w-5 h-5 text-[#E31E24] shrink-0 mt-0.5" />
            <div>
              <div className="font-display font-bold text-[#111111] mb-0.5">Kiểm Soát Chất Lượng Từng Pixel</div>
              <p>Áp dụng kỷ luật kỹ thuật công nghệ từ khâu tiền kỳ, hậu kỳ DaVinci Resolve đến triển khai mã nguồn web.</p>
            </div>
          </div>

          <div className="flex items-start gap-3">
            <Check className="w-5 h-5 text-[#E31E24] shrink-0 mt-0.5" />
            <div>
              <div className="font-display font-bold text-[#111111] mb-0.5">Hỗ Trợ Toàn Quốc &amp; Khu Vực Mekong</div>
              <p>Phục vụ trực tiếp tại Cần Thơ, Long Xuyên (An Giang), TP. Hồ Chí Minh và các tỉnh thành toàn quốc.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

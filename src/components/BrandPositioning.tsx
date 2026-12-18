import React from 'react';
import { Lightbulb, Target, Rocket, Zap, UserCheck, Heart } from 'lucide-react';

export const BrandPositioning: React.FC = () => {
  const coreValues = [
    {
      icon: Lightbulb,
      title: 'SÁNG TẠO VÔ CỰC',
      desc: 'Từ chối mọi sự rập khuôn lối mòn. Đối với Hồng Sơn Studio, mỗi dự án là một tác phẩm độc bản được may đo chuyên biệt để mang lại cá tính sắc nét nhất.'
    },
    {
      icon: Target,
      title: 'CHÍNH XÁC TỐI ĐA',
      desc: 'Sự sáng tạo phải luôn đi đôi với kỷ luật kỹ thuật công nghệ. Chúng tôi áp dụng quy trình kiểm soát chất lượng chặt chẽ để sản phẩm đầu ra hoàn hảo đến từng pixel.'
    },
    {
      icon: Rocket,
      title: 'ĐỘT PHÁ LIÊN TỤC',
      desc: 'Không ngừng nghiên cứu và ứng dụng những công nghệ sản xuất hình ảnh, kỹ thuật hậu kỳ tiên tiến nhất thế giới để dẫn dắt xu hướng thị trường.'
    }
  ];

  const traits = [
    {
      icon: Zap,
      title: 'Táo bạo & Đột phá',
      desc: 'Luôn thể hiện tinh thần dẫn đầu tiên phong, không ngại thử thách cấu trúc hình ảnh mới.'
    },
    {
      icon: UserCheck,
      title: 'Chuyên nghiệp & Chuẩn mực',
      desc: 'Đảm bảo tuyệt đối lòng tin cậy thông qua quy trình triển khai nhất quán và chuẩn chỉnh.'
    },
    {
      icon: Heart,
      title: 'Cảm xúc & Tinh tế',
      desc: 'Chạm sâu vào tâm lý khách hàng bằng sức mạnh của những khuôn hình mang tính nghệ thuật cao.'
    }
  ];

  return (
    <section id="about" className="bg-[#FAFAFA] py-16 lg:py-24 border-b border-zinc-200">
      <div className="max-w-7xl mx-auto px-6 space-y-20">
        {/* 1. Tổng Quan Thương Hiệu (Brand Overview) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3 mb-3">
              <span className="w-1 h-7 bg-[#E31E24] inline-block" />
              <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-[#111111] tracking-tight uppercase">
                TỔNG QUAN THƯƠNG HIỆU
              </h2>
            </div>
            <p className="text-xs font-display font-bold tracking-wider uppercase text-[#E31E24] mt-4">
              VỀ CHÚNG TÔI
            </p>
            <h3 className="text-xl sm:text-2xl font-display font-bold text-[#111111] leading-snug mt-2 [text-wrap:balance]">
              Hồng Sơn Studio - Điểm giao thoa giữa Nghệ thuật, Sáng tạo hình ảnh và Giải pháp công nghệ số.
            </h3>
          </div>

          <div className="lg:col-span-7 bg-white border border-zinc-200 rounded-xl p-7 sm:p-8 space-y-4">
            <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
              Được thành lập với sứ mệnh định hình lại thị trường thiết kế, sản xuất phim quảng cáo và phát triển phần mềm, Hồng Sơn Studio mang đến các giải pháp nhận diện chuyên sâu và công nghệ cao cho doanh nghiệp toàn quốc.
            </p>
            <p className="text-sm sm:text-base text-zinc-700 leading-relaxed">
              Chúng tôi không chỉ chụp ảnh, quay phim hay thiết kế website đơn thuần; chúng tôi xây dựng nền tảng trải nghiệm hình ảnh đột phá, thúc đẩy chuyển đổi giá trị kinh tế trực tiếp cho khách hàng.
            </p>

            {/* Clean unboxed metrics row */}
            <div className="pt-5 mt-5 border-t border-zinc-200 grid grid-cols-3 gap-6">
              <div>
                <div className="text-2xl font-display font-extrabold text-[#111111] tabular-nums">60 / 30 / 10</div>
                <div className="text-xs text-zinc-500 mt-0.5">Chuẩn phân bổ mỹ thuật</div>
              </div>
              <div>
                <div className="text-2xl font-display font-extrabold text-[#E31E24] tabular-nums">2030</div>
                <div className="text-xs text-zinc-500 mt-0.5">Mục tiêu dẫn đầu Mekong</div>
              </div>
              <div>
                <div className="text-2xl font-display font-extrabold text-[#111111] tabular-nums">02</div>
                <div className="text-xs text-zinc-500 mt-0.5">Trụ sở Cần Thơ &amp; An Giang</div>
              </div>
            </div>
          </div>
        </div>

        {/* 2. Tầm Nhìn & Sứ Mệnh (2 top-bordered architectural cards) */}
        <div>
          <div className="flex items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <span className="w-1 h-7 bg-[#E31E24] inline-block" />
              <h2 className="text-xl sm:text-2xl font-display font-extrabold text-[#111111] tracking-tight uppercase">
                TẦM NHÌN &amp; SỨ MỆNH
              </h2>
            </div>
            <span className="px-2.5 py-1 bg-[#E31E24] text-white text-[11px] font-display font-bold uppercase tracking-wider">
              ĐỊNH VỊ
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Tầm nhìn chiến lược */}
            <div className="bg-white border border-zinc-200 border-t-[3px] border-t-[#111111] p-7 sm:p-8 space-y-4">
              <div className="text-sm font-display font-extrabold text-[#E31E24] uppercase tracking-wide pb-3 border-b border-zinc-200">
                TẦM NHÌN CHIẾN LƯỢC
              </div>
              <h3 className="text-base sm:text-lg font-display font-bold text-[#111111] leading-snug">
                Trở thành biểu tượng của dịch vụ sáng tạo tích hợp công nghệ hàng đầu tại Việt Nam.
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Hồng Sơn Studio hướng tới việc thiết lập tiêu chuẩn mới trong ngành truyền thông số. Chúng tôi phát triển hệ sinh thái khép kín từ khâu tư vấn thương hiệu, sản xuất visual đa nền tảng, cho tới lập trình ứng dụng tối ưu hóa trải nghiệm khách hàng. Đến năm 2030, Hồng Sơn Studio đặt mục tiêu dẫn đầu khu vực Mekong về giải pháp hình ảnh và truyền thông tích hợp.
              </p>
            </div>

            {/* Sứ mệnh hoạt động */}
            <div className="bg-white border border-zinc-200 border-t-[3px] border-t-[#111111] p-7 sm:p-8 space-y-4">
              <div className="text-sm font-display font-extrabold text-[#E31E24] uppercase tracking-wide pb-3 border-b border-zinc-200">
                SỨ MỆNH HOẠT ĐỘNG
              </div>
              <h3 className="text-base sm:text-lg font-display font-bold text-[#111111] leading-snug">
                Hiện thực hóa mọi ý tưởng đột phá của doanh nghiệp thông qua ngôn ngữ hình ảnh sắc sảo.
              </h3>
              <p className="text-sm text-zinc-600 leading-relaxed">
                Chúng tôi đồng hành cùng các thương hiệu lớn nhỏ trên hành trình chuyên nghiệp hóa hình ảnh, nâng cao sức cạnh tranh trong môi trường chuyển đổi số toàn cầu. Mỗi sản phẩm website, thước phim quảng cáo hay hệ thống nhận diện từ Hồng Sơn Studio là lời cam kết về tính chân thực, thẩm mỹ nghệ thuật đỉnh cao và tính hiệu quả thương mại vượt trội.
              </p>
            </div>
          </div>
        </div>

        {/* 3. Giá Trị Cốt Lõi */}
        <div>
          <div className="flex items-center justify-between gap-4 mb-8">
            <div className="flex items-center gap-3">
              <span className="w-1 h-7 bg-[#E31E24] inline-block" />
              <h2 className="text-xl sm:text-2xl font-display font-extrabold text-[#111111] tracking-tight uppercase">
                GIÁ TRỊ CỐT LÕI
              </h2>
            </div>
            <span className="px-2.5 py-1 bg-[#E31E24] text-white text-[11px] font-display font-bold uppercase tracking-wider">
              ĐỊNH VỊ
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {coreValues.map((val, idx) => {
              const Icon = val.icon;
              return (
                <div
                  key={idx}
                  className="bg-white border border-zinc-200 p-7 space-y-4 hover:border-zinc-400 transition-colors"
                >
                  <div className="w-12 h-12 rounded-full bg-[#E31E24]/10 text-[#E31E24] flex items-center justify-center">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-display font-extrabold text-[#111111] tracking-wide">
                    {val.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
                    {val.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. Tính Cách Thương Hiệu (03 Tính cách trụ cột) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center bg-white border border-zinc-200 p-7 sm:p-10">
          <div className="lg:col-span-4 bg-[#111111] text-white p-8 border-l-4 border-l-[#E31E24] text-center flex flex-col items-center justify-center min-h-[190px]">
            <div className="text-5xl font-display font-black text-[#E31E24] tabular-nums">03</div>
            <div className="text-xs font-display font-bold tracking-wider uppercase text-white mt-2">
              TÍNH CÁCH TRỤ CỘT
            </div>
          </div>

          <div className="lg:col-span-8 space-y-5">
            <div className="text-sm font-display font-extrabold text-[#E31E24] uppercase tracking-wider">
              TÍNH CÁCH ĐỊNH VỊ CỦA HỒNG SƠN STUDIO
            </div>
            <div className="space-y-4">
              {traits.map((t, i) => {
                const Icon = t.icon;
                return (
                  <div key={i} className="flex items-start gap-3.5">
                    <Icon className="w-4 h-4 text-[#E31E24] shrink-0 mt-1" />
                    <p className="text-sm text-zinc-700 leading-relaxed">
                      <strong className="text-[#111111] font-semibold">{t.title}:</strong> {t.desc}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

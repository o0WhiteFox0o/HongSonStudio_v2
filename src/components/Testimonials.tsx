import React from 'react';
import { CLIENT_REVIEWS } from '../data/mockData';
import type { ClientReview } from '../types';
import { Star } from 'lucide-react';

interface TestimonialsProps {
  reviews?: ClientReview[];
}

export const Testimonials: React.FC<TestimonialsProps> = ({ reviews = CLIENT_REVIEWS }) => {
  return (
    <section className="py-16 lg:py-24 bg-[#FAFAFA]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="w-1 h-7 bg-[#E31E24] inline-block" />
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[#111111] tracking-tight uppercase">
                ĐÁNH GIÁ TỪ ĐỐI TÁC &amp; KHÁCH HÀNG
              </h2>
            </div>
            <p className="text-sm text-zinc-600 pl-4">
              Sự tin cậy được khẳng định thông qua quy trình nhất quán và giá trị kinh tế thực tế cho doanh nghiệp.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {reviews.map((rev) => (
            <div
              key={rev.id}
              className="bg-white border border-zinc-200 border-t-[3px] border-t-[#111111] rounded-xl p-6 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center gap-1 text-[#E31E24] mb-4">
                  {[...Array(rev.rating)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-[#E31E24] text-[#E31E24]" />
                  ))}
                </div>

                <p className="text-xs sm:text-sm text-zinc-700 italic mb-6 leading-relaxed">
                  &quot;{rev.comment}&quot;
                </p>
              </div>

              <div className="pt-4 border-t border-zinc-100">
                <div className="text-xs font-display font-bold text-[#111111]">{rev.author}</div>
                <div className="text-[11px] text-zinc-500">
                  {rev.role} · {rev.company}
                </div>
                <div className="text-[10px] text-[#E31E24] font-mono mt-1 font-semibold">
                  {rev.projectTitle} · {rev.eventDate}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

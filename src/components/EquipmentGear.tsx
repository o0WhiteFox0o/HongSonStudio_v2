import React, { useState } from 'react';
import { GEAR_INVENTORY } from '../data/mockData';
import type { GearItem } from '../types';

interface EquipmentGearProps {
  gear?: GearItem[];
}

export const EquipmentGear: React.FC<EquipmentGearProps> = ({ gear = GEAR_INVENTORY }) => {
  const [activeCategory, setActiveCategory] = useState<string>('all');

  const categories = [
    { id: 'all', label: 'Tất Cả Thiết Bị' },
    { id: 'camera', label: 'Máy Quay & Máy Ảnh' },
    { id: 'lens', label: 'Ống Kính' },
    { id: 'drone', label: 'Flycam 8K' },
    { id: 'stabilizer', label: 'Chống Rung' },
    { id: 'lighting', label: 'Ánh Sáng' },
    { id: 'audio', label: 'Âm Thanh' }
  ];

  const filteredGear = gear.filter((item) => {
    return activeCategory === 'all' || item.category === activeCategory;
  });

  return (
    <section id="gear" className="py-16 lg:py-24 border-b border-zinc-200 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="w-1 h-7 bg-[#E31E24] inline-block" />
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[#111111] tracking-tight uppercase">
                CÔNG NGHỆ &amp; THIẾT BỊ SẢN XUẤT
              </h2>
            </div>
            <p className="text-sm text-zinc-600 pl-4 max-w-2xl">
              Kỷ luật kỹ thuật công nghệ cao đảm bảo từng khung hình đầu ra tại Hồng Sơn Studio sắc nét hoàn hảo đến từng pixel.
            </p>
          </div>
          <span className="px-2.5 py-1 bg-[#111111] text-white text-[11px] font-display font-bold uppercase tracking-wider self-start">
            CHUẨN CINEMA
          </span>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-zinc-200">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 text-xs font-display font-bold rounded transition-all whitespace-nowrap ${
                activeCategory === cat.id
                  ? 'bg-[#E31E24] text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:text-[#111111]'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredGear.map((item) => (
            <div
              key={item.id}
              className="bg-[#FAFAFA] border border-zinc-200 rounded-xl p-5 hover:border-[#111111] transition-colors flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-[11px] font-display font-bold text-[#E31E24] uppercase">
                    {item.categoryLabel}
                  </span>
                  <span className="text-[10px] font-mono font-bold text-white bg-[#111111] px-2 py-0.5 rounded-sm">
                    {item.badge}
                  </span>
                </div>

                <h3 className="text-sm font-display font-bold text-[#111111] mb-2 leading-snug">{item.name}</h3>
                <p className="text-xs text-zinc-600 leading-relaxed">{item.specs}</p>
              </div>

              <div className="pt-3 mt-4 border-t border-zinc-200 flex items-center justify-between text-[11px] text-zinc-500 font-mono">
                <span>Kiểm định kỹ thuật</span>
                <span className="text-emerald-600 font-semibold">✓ Sẵn sàng</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

import React, { useState, useEffect } from 'react';
import { Project } from '../types';
import {
  Film,
  Image as ImageIcon,
  Eye,
  Play,
  MapPin,
  X,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Globe
} from 'lucide-react';

interface PortfolioProps {
  projects: Project[];
  onBookSimilar: (project: Project) => void;
}

export const Portfolio: React.FC<PortfolioProps> = ({ projects, onBookSimilar }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedMediaType, setSelectedMediaType] = useState<'all' | 'photo' | 'video' | 'digital'>('all');
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [activePhotoIndex, setActivePhotoIndex] = useState<number>(0);
  const [isPlayingVideo, setIsPlayingVideo] = useState<boolean>(false);

  const categories = [
    { id: 'all', label: 'Tất Cả Dự Án' },
    { id: 'branding', label: 'Logo & Nhận Diện' },
    { id: 'production', label: 'Phim Quảng Cáo & Studio' },
    { id: 'website', label: 'Website & Công Nghệ' },
    { id: 'event', label: 'Sự Kiện & Gala' },
    { id: 'wedding', label: 'Phóng Sự Cưới' }
  ];

  const filteredProjects = projects.filter((p) => {
    const matchCategory = selectedCategory === 'all' || p.category === selectedCategory;
    const matchMedia =
      selectedMediaType === 'all' ||
      p.mediaType === selectedMediaType ||
      p.mediaType === 'both';
    return matchCategory && matchMedia;
  });

  const openProjectModal = (project: Project) => {
    setActiveProject(project);
    setActivePhotoIndex(0);
    setIsPlayingVideo(false);
  };

  const closeProjectModal = () => {
    setActiveProject(null);
    setIsPlayingVideo(false);
  };

  useEffect(() => {
    if (!activeProject) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeProjectModal();
      } else if (!isPlayingVideo && activeProject.galleryImages.length > 1) {
        if (e.key === 'ArrowLeft') {
          setActivePhotoIndex((prev) =>
            prev === 0 ? activeProject.galleryImages.length - 1 : prev - 1
          );
        } else if (e.key === 'ArrowRight') {
          setActivePhotoIndex((prev) =>
            prev === activeProject.galleryImages.length - 1 ? 0 : prev + 1
          );
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [activeProject, isPlayingVideo]);

  return (
    <section id="portfolio" className="py-16 lg:py-24 border-b border-zinc-200 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="w-1 h-7 bg-[#E31E24] inline-block" />
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[#111111] tracking-tight uppercase">
                DỰ ÁN TIÊU BIỂU
              </h2>
            </div>
            <div className="flex items-center gap-2 text-xs text-zinc-500 pl-4">
              <span className="font-semibold text-[#E31E24]">Hồ Sơ Năng Lực Thực Tế</span>
              <span aria-hidden="true">·</span>
              <span>Nhận Diện, Visual &amp; Website 2024 - 2026</span>
            </div>
          </div>

          {/* Segmented Media Type Filter */}
          <div className="flex items-center p-1 bg-zinc-100 border border-zinc-200 rounded-lg shrink-0 self-start md:self-auto">
            <button
              onClick={() => setSelectedMediaType('all')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                selectedMediaType === 'all'
                  ? 'bg-[#111111] text-white'
                  : 'text-zinc-600 hover:text-[#111111]'
              }`}
            >
              Tất Cả
            </button>
            <button
              onClick={() => setSelectedMediaType('photo')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                selectedMediaType === 'photo'
                  ? 'bg-[#111111] text-white'
                  : 'text-zinc-600 hover:text-[#111111]'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Chụp Ảnh</span>
            </button>
            <button
              onClick={() => setSelectedMediaType('video')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                selectedMediaType === 'video'
                  ? 'bg-[#111111] text-white'
                  : 'text-zinc-600 hover:text-[#111111]'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>Quay Phim</span>
            </button>
            <button
              onClick={() => setSelectedMediaType('digital')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                selectedMediaType === 'digital'
                  ? 'bg-[#111111] text-white'
                  : 'text-zinc-600 hover:text-[#111111]'
              }`}
            >
              <Globe className="w-3.5 h-3.5" />
              <span>Branding &amp; Web</span>
            </button>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 border-b border-zinc-200">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 text-xs font-display font-bold rounded transition-all whitespace-nowrap ${
                selectedCategory === cat.id
                  ? 'bg-[#E31E24] text-white'
                  : 'text-zinc-600 bg-zinc-100 hover:text-[#111111] hover:bg-zinc-200'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-6">
          {filteredProjects.map((project, idx) => {
            const isWide = idx === 0 || idx === 3;
            const colSpan = isWide ? 'lg:col-span-8' : 'lg:col-span-4';

            return (
              <div
                key={project.id}
                role="button"
                tabIndex={0}
                onClick={() => openProjectModal(project)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    openProjectModal(project);
                  }
                }}
                className={`${colSpan} group cursor-pointer relative bg-[#FAFAFA] border border-zinc-200 rounded-xl overflow-hidden hover:border-[#E31E24] transition-all duration-300 flex flex-col justify-between focus:outline-none focus-visible:ring-2 focus-visible:ring-[#E31E24]`}
              >
                {/* Media Viewport */}
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-zinc-900">
                  <img
                    src={project.coverImage}
                    alt={project.title}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500 ease-out"
                  />

                  <div className="absolute inset-0 bg-gradient-to-t from-[#111111]/75 via-[#111111]/15 to-transparent opacity-70 group-hover:opacity-50 transition-opacity" />

                  <div className="absolute top-3.5 left-3.5 flex items-center gap-2 text-[11px] font-semibold text-white bg-[#111111]/85 px-2.5 py-1 rounded">
                    {project.mediaType === 'video' || project.mediaType === 'both' ? (
                      <span className="flex items-center gap-1">
                        <Film className="w-3.5 h-3.5 text-[#E31E24]" />
                        <span>Cinema 4K {project.videoDuration ? `(${project.videoDuration})` : ''}</span>
                      </span>
                    ) : project.mediaType === 'digital' ? (
                      <span className="flex items-center gap-1">
                        <Globe className="w-3.5 h-3.5 text-[#E31E24]" />
                        <span>Brand &amp; Tech</span>
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <ImageIcon className="w-3.5 h-3.5 text-[#E31E24]" />
                        <span>Studio Photo Set</span>
                      </span>
                    )}
                  </div>

                  {/* Hover Action */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-[#111111]/45">
                    <div className="px-4 py-2 rounded bg-[#E31E24] text-white text-xs font-display font-bold uppercase tracking-wider flex items-center gap-2 shadow-lg">
                      <Eye className="w-4 h-4" />
                      <span>Xem Chi Tiết Dự Án</span>
                    </div>
                  </div>
                </div>

                {/* Card Copy */}
                <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between bg-white">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500 mb-2">
                      <span className="text-[#E31E24] font-semibold">{project.categoryLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{project.client}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{project.date}</span>
                    </div>

                    <h3 className="text-base sm:text-lg font-display font-bold text-[#111111] group-hover:text-[#E31E24] transition-colors mb-2 line-clamp-2">
                      {project.title}
                    </h3>

                    <p className="text-xs sm:text-sm text-zinc-600 line-clamp-2 mb-4 leading-relaxed">
                      {project.description}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
                    <span className="flex items-center gap-1 truncate max-w-[220px]">
                      <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                      <span className="truncate">{project.location}</span>
                    </span>
                    <span className="text-[11px] font-mono text-zinc-500">
                      {project.gearUsed[0]}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Empty state */}
        {filteredProjects.length === 0 && (
          <div className="text-center py-16 bg-[#FAFAFA] rounded-xl border border-zinc-200">
            <Film className="w-10 h-10 text-zinc-400 mx-auto mb-3" />
            <h4 className="text-base font-display font-bold text-[#111111] mb-1">Không có dự án phù hợp</h4>
            <p className="text-xs text-zinc-500 mb-4">Vui lòng chọn bộ lọc danh mục khác để xem các tác phẩm của Hồng Sơn Studio.</p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSelectedMediaType('all');
              }}
              className="px-4 py-2 text-xs font-display font-bold uppercase text-white bg-[#E31E24] rounded hover:bg-[#c8181e] transition-colors"
            >
              Đặt lại bộ lọc
            </button>
          </div>
        )}
      </div>

      {/* Fullscreen Lightbox Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#111111]/90 backdrop-blur-md overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) closeProjectModal();
          }}
        >
          <div className="relative w-full max-w-5xl bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-2xl my-auto">
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-200 bg-[#FAFAFA]">
              <div className="flex items-center gap-3">
                <span className="text-xs font-bold text-[#E31E24] tracking-wider uppercase font-mono">
                  {activeProject.id}
                </span>
                <span className="text-zinc-300">·</span>
                <h3 className="text-sm sm:text-base font-display font-bold text-[#111111] truncate max-w-md">
                  {activeProject.title}
                </h3>
              </div>

              <button
                onClick={closeProjectModal}
                className="p-1.5 rounded text-zinc-500 hover:text-[#111111] hover:bg-zinc-200 transition-colors"
                aria-label="Đóng cửa sổ"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[82vh] overflow-y-auto">
              {/* Media Viewer */}
              <div className="relative aspect-[16/9] w-full rounded-lg overflow-hidden bg-[#111111] border border-zinc-200">
                {isPlayingVideo ? (
                  activeProject.videoUrl ? (
                    <iframe
                      src={activeProject.videoUrl}
                      title={activeProject.title}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#111111] relative">
                      <img
                        src={activeProject.coverImage}
                        alt={activeProject.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover opacity-30"
                      />
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                        <div className="w-16 h-16 rounded-full bg-[#E31E24] text-white flex items-center justify-center mb-4">
                          <Play className="w-8 h-8 fill-white" />
                        </div>
                        <div className="text-lg font-display font-bold text-white mb-2">
                          Bản Phim 4K Cinema — Liên Hệ Xem Full Master
                        </div>
                        <p className="text-xs text-zinc-300 max-w-md mb-4">
                          Video gốc chuẩn Rec.709 &amp; DCI-P3 10-bit được Hồng Sơn Studio gửi link riêng theo yêu cầu bảo mật của đối tác.
                        </p>
                        <button
                          onClick={() => setIsPlayingVideo(false)}
                          className="px-4 py-2 bg-white text-[#111111] text-xs font-semibold rounded hover:bg-zinc-200 transition-colors"
                        >
                          Chuyển về xem Bộ Ảnh Dự Án
                        </button>
                      </div>
                    </div>
                  )
                ) : (
                  <div className="w-full h-full relative">
                    <img
                      src={activeProject.galleryImages[activePhotoIndex] || activeProject.coverImage}
                      alt={`${activeProject.title} ${activePhotoIndex + 1}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-center"
                    />

                    {activeProject.galleryImages.length > 1 && (
                      <>
                        <button
                          onClick={() =>
                            setActivePhotoIndex((prev) =>
                              prev === 0 ? activeProject.galleryImages.length - 1 : prev - 1
                            )
                          }
                          className="absolute left-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#111111]/80 text-white hover:bg-[#E31E24] transition-colors"
                          aria-label="Ảnh trước"
                        >
                          <ChevronLeft className="w-5 h-5" />
                        </button>

                        <button
                          onClick={() =>
                            setActivePhotoIndex((prev) =>
                              prev === activeProject.galleryImages.length - 1 ? 0 : prev + 1
                            )
                          }
                          className="absolute right-4 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-[#111111]/80 text-white hover:bg-[#E31E24] transition-colors"
                          aria-label="Ảnh tiếp theo"
                        >
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      </>
                    )}

                    {(activeProject.mediaType === 'video' || activeProject.mediaType === 'both') && (
                      <button
                        onClick={() => setIsPlayingVideo(true)}
                        className="absolute bottom-4 right-4 px-4 py-2 bg-[#E31E24] text-white font-display font-bold text-xs rounded hover:bg-[#c8181e] transition-colors flex items-center gap-2 shadow-lg"
                      >
                        <Play className="w-4 h-4 fill-white" />
                        <span>Xem Video ({activeProject.videoDuration || '03:30'})</span>
                      </button>
                    )}

                    <div className="absolute bottom-4 left-4 px-3 py-1 bg-[#111111]/85 rounded text-xs font-mono text-white">
                      {activePhotoIndex + 1} / {activeProject.galleryImages.length}
                    </div>
                  </div>
                )}
              </div>

              {/* Project Details */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
                <div className="md:col-span-2 space-y-4">
                  <div>
                    <h4 className="text-xs font-display font-bold text-[#E31E24] uppercase tracking-wider mb-1.5">
                      Bối Cảnh &amp; Ý Tưởng Thực Hiện
                    </h4>
                    <p className="text-sm text-zinc-700 leading-relaxed">{activeProject.description}</p>
                    <p className="text-xs text-zinc-500 italic mt-2">
                      Concept: &quot;{activeProject.creativeConcept}&quot;
                    </p>
                  </div>

                  <div>
                    <h4 className="text-xs font-display font-bold text-[#111111] uppercase tracking-wider mb-2">
                      Hạng Mục Bàn Giao (Deliverables)
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {activeProject.deliverables.map((item, idx) => (
                        <div key={idx} className="flex items-start gap-2 text-xs text-zinc-700 bg-[#FAFAFA] p-3 rounded border border-zinc-200">
                          <CheckCircle2 className="w-4 h-4 text-[#E31E24] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {activeProject.testimonial && (
                    <div className="p-4 rounded bg-[#FAFAFA] border border-zinc-200">
                      <p className="text-xs text-zinc-700 italic mb-1.5">
                        &quot;{activeProject.testimonial.quote}&quot;
                      </p>
                      <div className="text-xs font-bold text-[#111111]">
                        {activeProject.testimonial.author} · <span className="text-[#E31E24]">{activeProject.testimonial.role}</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Specs sidebar */}
                <div className="space-y-4 bg-[#FAFAFA] p-5 rounded-lg border border-zinc-200">
                  <div>
                    <div className="text-xs font-display font-bold text-[#111111] uppercase tracking-wider mb-2">
                      Thông Tin Dự Án
                    </div>
                    <div className="space-y-2 text-xs text-zinc-700">
                      <div className="flex justify-between py-1 border-b border-zinc-200">
                        <span className="text-zinc-500">Khách hàng:</span>
                        <span className="font-semibold text-right">{activeProject.client}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-zinc-200">
                        <span className="text-zinc-500">Thời gian:</span>
                        <span className="font-mono">{activeProject.date}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-zinc-200">
                        <span className="text-zinc-500">Địa điểm:</span>
                        <span className="text-right">{activeProject.location}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-zinc-200">
                        <span className="text-zinc-500">Tiến độ:</span>
                        <span>{activeProject.duration}</span>
                      </div>
                    </div>
                  </div>

                  <div>
                    <div className="text-xs font-display font-bold text-[#111111] uppercase tracking-wider mb-2">
                      Công Nghệ &amp; Thiết Bị
                    </div>
                    <div className="text-xs text-zinc-600 leading-relaxed">
                      {activeProject.gearUsed.join(' · ')}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      closeProjectModal();
                      onBookSimilar(activeProject);
                    }}
                    className="w-full py-3 text-xs font-display font-bold uppercase tracking-wider text-white bg-[#E31E24] rounded hover:bg-[#c8181e] transition-colors"
                  >
                    Đặt Lịch Dự Án Tương Tự
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

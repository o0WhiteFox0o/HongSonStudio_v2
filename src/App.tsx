import React, { useState, useEffect } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BrandPositioning } from './components/BrandPositioning';
import { Portfolio } from './components/Portfolio';
import { ServicesPricing } from './components/ServicesPricing';
import { BookingSystem } from './components/BookingSystem';
import { ScheduleManager } from './components/ScheduleManager';
import { EquipmentGear } from './components/EquipmentGear';
import { Testimonials } from './components/Testimonials';
import { Footer } from './components/Footer';
import { Project, ServicePackage, Booking, BookingStatus } from './types';
import { PROJECTS, SERVICE_PACKAGES, INITIAL_BOOKINGS, HERO_IMAGE } from './data/mockData';
import { Play, X, CheckCircle2 } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('hero');
  const [projects, setProjects] = useState<Project[]>(PROJECTS);
  const [packages, setPackages] = useState<ServicePackage[]>(SERVICE_PACKAGES);
  const [bookings, setBookings] = useState<Booking[]>(INITIAL_BOOKINGS);

  const [preselectedPackageId, setPreselectedPackageId] = useState<string | undefined>(undefined);
  const [preselectedProject, setPreselectedProject] = useState<Project | null>(null);

  const [videoModalOpen, setVideoModalOpen] = useState<boolean>(false);
  const [toastNotification, setToastNotification] = useState<string | null>(null);

  useEffect(() => {
    fetch('/api/projects')
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data.length > 0) {
          setProjects(res.data);
        }
      })
      .catch(() => {});

    fetch('/api/services')
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data.length > 0) {
          setPackages(res.data);
        }
      })
      .catch(() => {});

    fetch('/api/bookings')
      .then((res) => res.json())
      .then((res) => {
        if (res.success && res.data.length > 0) {
          setBookings(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const showToast = (message: string) => {
    setToastNotification(message);
    setTimeout(() => {
      setToastNotification(null);
    }, 4000);
  };

  const handleOpenBooking = () => {
    setActiveTab('booking');
    const el = document.getElementById('booking');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectPackage = (packageId: string) => {
    setPreselectedPackageId(packageId);
    setPreselectedProject(null);
    setActiveTab('booking');
    const el = document.getElementById('booking');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleBookSimilar = (project: Project) => {
    setPreselectedProject(project);
    setActiveTab('booking');
    const el = document.getElementById('booking');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleUpdateBookingStatus = async (id: string, newStatus: BookingStatus) => {
    try {
      const res = await fetch(`/api/bookings/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
        );
        showToast(`Đã cập nhật trạng thái hồ sơ ${id}`);
      }
    } catch {
      setBookings((prev) =>
        prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
      );
      showToast(`Đã cập nhật trạng thái hồ sơ ${id}`);
    }
  };

  const handleBookingCreated = (newBooking: Booking) => {
    setBookings((prev) => [newBooking, ...prev]);
    showToast(`Đặt lịch thành công! Mã hồ sơ: ${newBooking.id}`);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col font-sans selection:bg-[#E31E24] selection:text-white">
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenBooking={handleOpenBooking}
      />

      <main className="flex-1">
        <Hero
          onOpenBooking={handleOpenBooking}
          onExplorePortfolio={() => {
            setActiveTab('portfolio');
            const el = document.getElementById('portfolio');
            if (el) el.scrollIntoView({ behavior: 'smooth' });
          }}
          onOpenVideoDemo={() => setVideoModalOpen(true)}
        />

        <BrandPositioning />

        <Portfolio
          projects={projects}
          onBookSimilar={handleBookSimilar}
        />

        <ServicesPricing
          packages={packages}
          onSelectPackage={handleSelectPackage}
        />

        <BookingSystem
          packages={packages}
          onBookingCreated={handleBookingCreated}
          preselectedPackageId={preselectedPackageId}
          preselectedProject={preselectedProject}
        />

        <EquipmentGear />

        <ScheduleManager
          bookings={bookings}
          onUpdateStatus={handleUpdateBookingStatus}
          onOpenNewBookingModal={handleOpenBooking}
        />

        <Testimonials />
      </main>

      <Footer />

      {/* Showreel Modal */}
      {videoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/90 backdrop-blur-md">
          <div className="relative w-full max-w-4xl bg-[#111111] border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 bg-[#E31E24] inline-block" />
                <span className="text-sm font-display font-bold text-white tracking-wide uppercase">
                  HỒNG SƠN STUDIO — SHOWREEL 2026
                </span>
              </div>
              <button
                onClick={() => setVideoModalOpen(false)}
                className="p-1 rounded text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative aspect-[16/9] bg-black flex items-center justify-center overflow-hidden">
              <img
                src={HERO_IMAGE}
                alt="Showreel Hồng Sơn Studio"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-40"
              />

              <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center">
                <div className="w-16 h-16 rounded-full bg-[#E31E24] text-white flex items-center justify-center pl-1 shadow-xl mb-4">
                  <Play className="w-8 h-8 fill-white" />
                </div>
                <h4 className="text-xl font-display font-bold text-white mb-1">
                  Sáng Tạo Để Khác Biệt — Showreel 2026
                </h4>
                <p className="text-xs text-zinc-300 max-w-lg mb-6 leading-relaxed">
                  Tuyển tập dự án nhận diện thương hiệu, phim quảng cáo TVC 4K, phóng sự sự kiện và giải pháp website công nghệ của Hồng Sơn Studio.
                </p>

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => {
                      setVideoModalOpen(false);
                      handleOpenBooking();
                    }}
                    className="px-5 py-2.5 bg-[#E31E24] hover:bg-[#c8181e] text-white text-xs font-display font-bold uppercase rounded transition-colors"
                  >
                    Đặt Lịch Ngay
                  </button>
                  <button
                    onClick={() => setVideoModalOpen(false)}
                    className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-medium rounded transition-colors"
                  >
                    Đóng
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notification */}
      {toastNotification && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#111111] border border-[#E31E24] shadow-xl px-4 py-3 rounded-lg flex items-center gap-3 text-xs text-white">
          <CheckCircle2 className="w-4 h-4 text-[#E31E24] shrink-0" />
          <span>{toastNotification}</span>
        </div>
      )}
    </div>
  );
}

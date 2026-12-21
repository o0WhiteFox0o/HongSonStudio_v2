import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { BrandPositioning } from './components/BrandPositioning';
import { Portfolio } from './components/Portfolio';
import { ServicesPricing } from './components/ServicesPricing';
import { DomainLookup } from './components/DomainLookup';
import { DigitalServicesPage } from './components/DigitalServicesPage';
import { BookingSystem } from './components/BookingSystem';
import { ScheduleManager } from './components/ScheduleManager';
import { EquipmentGear } from './components/EquipmentGear';
import { Testimonials } from './components/Testimonials';
import { Footer } from './components/Footer';
import { Project, ServicePackage, Booking, BookingStatus, PaymentStatus, DomainRegistrantInfo, GearItem, ClientReview } from './types';
import {
  PROJECTS,
  SERVICE_PACKAGES,
  GEAR_INVENTORY,
  CLIENT_REVIEWS,
  HERO_IMAGE
} from './data/mockData';
import { Play, X, CheckCircle2 } from 'lucide-react';

const ADMIN_TOKEN_KEY = 'hs_admin_token';

export default function App() {
  const [currentView, setCurrentView] = useState<'studio' | 'digital'>(() =>
    typeof window !== 'undefined' && window.location.pathname.startsWith('/dich-vu-so') ? 'digital' : 'studio'
  );
  const [initialDomainOrder, setInitialDomainOrder] = useState<{ domain: string; priceVnd?: number } | null>(null);
  const [activeTab, setActiveTab] = useState<string>('hero');
  const [projects, setProjects] = useState<Project[]>(PROJECTS);
  const [packages, setPackages] = useState<ServicePackage[]>(SERVICE_PACKAGES);
  const [gear, setGear] = useState<GearItem[]>(GEAR_INVENTORY);
  const [reviews, setReviews] = useState<ClientReview[]>(CLIENT_REVIEWS);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [adminToken, setAdminToken] = useState<string | null>(() => {
    try {
      return sessionStorage.getItem(ADMIN_TOKEN_KEY);
    } catch {
      return null;
    }
  });

  const [preselectedPackageId, setPreselectedPackageId] = useState<string | undefined>(undefined);
  const [preselectedProject, setPreselectedProject] = useState<Project | null>(null);
  const [preselectedDomain, setPreselectedDomain] = useState<string | undefined>(undefined);

  const [videoModalOpen, setVideoModalOpen] = useState<boolean>(false);
  const [toastNotification, setToastNotification] = useState<string | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string) => {
    setToastNotification(message);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastNotification(null);
      toastTimerRef.current = null;
    }, 4000);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  // Load public catalog data from API
  useEffect(() => {
    fetch('/api/projects')
      .then((res) => res.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          setProjects(res.data);
        }
      })
      .catch(() => {});

    fetch('/api/services')
      .then((res) => res.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          setPackages(res.data);
        }
      })
      .catch(() => {});

    fetch('/api/gear')
      .then((res) => res.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          setGear(res.data);
        }
      })
      .catch(() => {});

    fetch('/api/reviews')
      .then((res) => res.json())
      .then((res) => {
        if (res.success && Array.isArray(res.data) && res.data.length > 0) {
          setReviews(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const fetchBookings = useCallback(
    async (token: string) => {
      try {
        const res = await fetch('/api/bookings', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (res.status === 401) {
          setAdminToken(null);
          try {
            sessionStorage.removeItem(ADMIN_TOKEN_KEY);
          } catch {}
          return;
        }
        const json = await res.json();
        if (json && json.success && Array.isArray(json.data)) {
          setBookings(json.data);
        }
      } catch {}
    },
    []
  );

  // Fetch protected bookings when adminToken is present
  useEffect(() => {
    if (!adminToken) {
      setBookings([]);
      return;
    }
    void fetchBookings(adminToken);
  }, [adminToken, fetchBookings]);

  // Sync browser back/forward navigation between / and /dich-vu-so
  useEffect(() => {
    const handlePopState = () => {
      setCurrentView(window.location.pathname.startsWith('/dich-vu-so') ? 'digital' : 'studio');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Scroll Spy for Navbar activeTab
  useEffect(() => {
    if (currentView !== 'studio') return;
    const sectionIds = ['hero', 'about', 'portfolio', 'services', 'booking', 'schedule'];
    const elements = sectionIds
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]?.target.id) {
          setActiveTab(visible[0].target.id);
        }
      },
      { rootMargin: '-25% 0px -55% 0px', threshold: [0.1, 0.3, 0.6] }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [currentView]);

  // Keyboard Escape + body scroll lock for Showreel modal
  useEffect(() => {
    if (!videoModalOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setVideoModalOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [videoModalOpen]);

  const openDigitalServices = (domainOrder?: { domain: string; priceVnd?: number }) => {
    if (domainOrder) {
      setInitialDomainOrder(domainOrder);
    }
    setCurrentView('digital');
    if (window.location.pathname !== '/dich-vu-so') {
      window.history.pushState({}, '', '/dich-vu-so');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigateToStudioSection = (id: string) => {
    setActiveTab(id);
    if (currentView !== 'studio') {
      setCurrentView('studio');
      if (window.location.pathname !== '/') {
        window.history.pushState({}, '', '/');
      }
      window.setTimeout(() => {
        if (id === 'hero') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        }
      }, 60);
      return;
    }
    if (id === 'hero') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleOpenBooking = () => {
    navigateToStudioSection('booking');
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

  const handleBookWithDomain = (domain: string) => {
    setPreselectedPackageId('pkg-website-tech');
    setPreselectedProject(null);
    setPreselectedDomain(domain);
    setActiveTab('booking');
    const el = document.getElementById('booking');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleAdminLogin = async (password: string) => {
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password })
      });
      const data = await res.json();
      if (data.success && data.token) {
        setAdminToken(data.token);
        try {
          sessionStorage.setItem(ADMIN_TOKEN_KEY, data.token);
        } catch {}
        showToast('Đăng nhập quản trị viên thành công');
        return { success: true };
      }
      return { success: false, message: data.message || 'Mật khẩu không chính xác.' };
    } catch {
      return { success: false, message: 'Không thể kết nối máy chủ.' };
    }
  };

  const handleAdminLogout = () => {
    if (adminToken) {
      fetch('/api/admin/logout', {
        method: 'POST',
        headers: { Authorization: `Bearer ${adminToken}` }
      }).catch(() => {});
    }
    setAdminToken(null);
    setBookings([]);
    try {
      sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    } catch {}
    showToast('Đã đăng xuất khỏi cổng quản trị');
  };

  const handleUpdateBookingStatus = async (id: string, newStatus: BookingStatus) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/bookings/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ status: newStatus })
      });
      const data = await res.json();
      if (data.success) {
        setBookings((prev) =>
          prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
        );
        showToast(`Đã cập nhật trạng thái hồ sơ ${id}`);
      } else {
        showToast(data.message || 'Không thể cập nhật trạng thái');
      }
    } catch {
      showToast('Lỗi kết nối máy chủ khi cập nhật trạng thái');
    }
  };

  const handleUpdatePaymentStatus = async (id: string, paymentStatus: PaymentStatus) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/bookings/${id}/payment`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ paymentStatus })
      });
      const data = await res.json();
      if (data.success && data.data) {
        setBookings((prev) => prev.map((b) => (b.id === id ? data.data : b)));
        showToast(`Đã cập nhật thanh toán cho đơn ${id}`);
      } else {
        showToast(data.message || 'Không thể cập nhật trạng thái thanh toán');
      }
    } catch {
      showToast('Lỗi kết nối máy chủ khi cập nhật thanh toán');
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (!adminToken) return;
    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      const data = await res.json();
      if (data.success) {
        setBookings((prev) => prev.filter((b) => b.id !== id));
        showToast(data.message || `Đã xoá hồ sơ ${id}`);
      } else {
        showToast(data.message || 'Không thể xoá hồ sơ');
      }
    } catch {
      showToast('Lỗi kết nối máy chủ khi xoá hồ sơ');
    }
  };

  const handleRefreshBookings = async () => {
    if (!adminToken) return;
    await fetchBookings(adminToken);
    showToast('Đã làm mới danh sách đơn hàng');
  };

  const handleGetInetQuote = async (domain: string) => {
    if (!adminToken) return { success: false, message: 'Chưa đăng nhập quản trị.' };
    try {
      const res = await fetch(`/api/admin/inet/quote?domain=${encodeURIComponent(domain)}&period=1`, {
        headers: { Authorization: `Bearer ${adminToken}` }
      });
      return await res.json();
    } catch {
      return { success: false, message: 'Lỗi kết nối máy chủ khi lấy báo giá iNET.' };
    }
  };

  const handleProvisionInet = async (id: string, domainRegistrant?: DomainRegistrantInfo) => {
    if (!adminToken) return { success: false, message: 'Chưa đăng nhập quản trị.' };
    try {
      const res = await fetch(`/api/admin/orders/${encodeURIComponent(id)}/provision-inet`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${adminToken}`
        },
        body: JSON.stringify({ domainRegistrant })
      });
      const data = await res.json();
      if (data.data) {
        setBookings((prev) => prev.map((b) => (b.id === id ? data.data : b)));
      }
      if (data.success) {
        showToast(data.message || `Kích hoạt iNET thành công cho đơn ${id}`);
      } else {
        showToast(data.message || 'Kích hoạt iNET chưa thành công');
      }
      return data;
    } catch {
      const msg = 'Lỗi kết nối máy chủ khi kích hoạt iNET.';
      showToast(msg);
      return { success: false, message: msg };
    }
  };

  const handleBookingCreated = (newBooking: Booking) => {
    if (adminToken) {
      setBookings((prev) => [newBooking, ...prev]);
    }
    showToast(`Đặt lịch thành công! Mã hồ sơ: ${newBooking.id}`);
  };

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-[#111111] flex flex-col font-sans selection:bg-[#E31E24] selection:text-white">
      <Navbar
        activeTab={activeTab}
        currentView={currentView}
        onNavigateSection={navigateToStudioSection}
        onOpenDigitalServices={() => openDigitalServices()}
        onOpenBooking={handleOpenBooking}
      />

      <main className="flex-1">
        {currentView === 'digital' ? (
          <DigitalServicesPage
            onBackToStudio={() => navigateToStudioSection('hero')}
            onOrderCreated={handleBookingCreated}
            initialDomainOrder={initialDomainOrder}
            onClearInitialDomainOrder={() => setInitialDomainOrder(null)}
          />
        ) : (
          <>
            <Hero
              onOpenBooking={handleOpenBooking}
              onExplorePortfolio={() => navigateToStudioSection('portfolio')}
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

            <DomainLookup
              onBookWithDomain={handleBookWithDomain}
              onOrderDomain={(domain, priceVnd) => openDigitalServices({ domain, priceVnd })}
              onOpenDigitalServices={() => openDigitalServices()}
            />

            <BookingSystem
              packages={packages}
              onBookingCreated={handleBookingCreated}
              preselectedPackageId={preselectedPackageId}
              preselectedProject={preselectedProject}
              preselectedDomain={preselectedDomain}
            />

            <EquipmentGear gear={gear} />

            <ScheduleManager
              bookings={bookings}
              isAdmin={Boolean(adminToken)}
              onAdminLogin={handleAdminLogin}
              onAdminLogout={handleAdminLogout}
              onRefreshBookings={handleRefreshBookings}
              onUpdateStatus={handleUpdateBookingStatus}
              onUpdatePaymentStatus={handleUpdatePaymentStatus}
              onDeleteBooking={handleDeleteBooking}
              onGetInetQuote={handleGetInetQuote}
              onProvisionInet={handleProvisionInet}
              onOpenNewBookingModal={handleOpenBooking}
            />

            <Testimonials reviews={reviews} />
          </>
        )}
      </main>

      <Footer onOpenDigitalServices={() => openDigitalServices()} />

      {/* Showreel Modal */}
      {videoModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/90 backdrop-blur-md"
          onClick={(e) => {
            if (e.target === e.currentTarget) setVideoModalOpen(false);
          }}
        >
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
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 bg-[#111111] border border-[#E31E24] shadow-xl px-4 py-3 rounded-lg flex items-center gap-3 text-xs text-white"
        >
          <CheckCircle2 className="w-4 h-4 text-[#E31E24] shrink-0" />
          <span>{toastNotification}</span>
        </div>
      )}
    </div>
  );
}

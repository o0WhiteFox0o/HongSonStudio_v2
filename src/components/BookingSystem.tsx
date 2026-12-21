import React, { useState, useEffect } from 'react';
import { ServicePackage, ServiceAddon, Booking, Project } from '../types';
import { COMMON_ADDONS, SERVICE_PACKAGES, STUDIO_CONTACT } from '../data/mockData';
import { formatVnd, parseTimeSlotToIcsRange } from '../utils/format';
import {
  Check,
  Download,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  DollarSign
} from 'lucide-react';

interface BookingSystemProps {
  packages: ServicePackage[];
  onBookingCreated?: (booking: Booking) => void;
  preselectedPackageId?: string;
  preselectedProject?: Project | null;
  preselectedDomain?: string;
}

export const BookingSystem: React.FC<BookingSystemProps> = ({
  packages = SERVICE_PACKAGES,
  onBookingCreated,
  preselectedPackageId,
  preselectedProject,
  preselectedDomain
}) => {
  const [step, setStep] = useState<number>(1);

  const [selectedPkgId, setSelectedPkgId] = useState<string>(
    preselectedPackageId || packages[0]?.id || 'pkg-brand-identity'
  );

  const [eventDate, setEventDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 10);
    return d.toISOString().split('T')[0];
  });
  const [timeSlot, setTimeSlot] = useState<string>('08:00 - 20:00 (Trọn Ngày)');
  const [location, setLocation] = useState<string>('162 Phạm Ngũ Lão, Ninh Kiều, Cần Thơ');
  const [guestCount, setGuestCount] = useState<number>(150);

  const [selectedAddons, setSelectedAddons] = useState<ServiceAddon[]>([]);

  const [clientName, setClientName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [organization, setOrganization] = useState<string>('');
  const [notes, setNotes] = useState<string>('');

  const [availability, setAvailability] = useState<{
    loading: boolean;
    availableCrews: number;
    isAvailable: boolean;
  }>({
    loading: false,
    availableCrews: 3,
    isAvailable: true
  });

  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedBooking, setSubmittedBooking] = useState<Booking | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  useEffect(() => {
    if (preselectedPackageId) {
      setSelectedPkgId(preselectedPackageId);
    }
  }, [preselectedPackageId]);

  useEffect(() => {
    if (preselectedProject) {
      const match = packages.find((p) => p.category === preselectedProject.category);
      if (match) {
        setSelectedPkgId(match.id);
      }
      setNotes(`Yêu cầu triển khai theo phong cách dự án: "${preselectedProject.title}"`);
    }
  }, [preselectedProject, packages]);

  useEffect(() => {
    if (preselectedDomain) {
      setNotes(`Đăng ký tên miền "${preselectedDomain}" kèm gói Thiết Kế Website & Công Nghệ Số.`);
    }
  }, [preselectedDomain]);

  useEffect(() => {
    if (!eventDate) return;
    setAvailability((prev) => ({ ...prev, loading: true }));

    fetch(`/api/availability?date=${eventDate}`)
      .then((res) => res.json())
      .then((res) => {
        if (res.success) {
          setAvailability({
            loading: false,
            availableCrews: res.availableCrews,
            isAvailable: res.isAvailable
          });
        }
      })
      .catch(() => {
        setAvailability({
          loading: false,
          availableCrews: 3,
          isAvailable: true
        });
      });
  }, [eventDate]);

  const activePackage = packages.find((p) => p.id === selectedPkgId) || packages[0];

  const toggleAddon = (addon: ServiceAddon) => {
    if (selectedAddons.some((a) => a.id === addon.id)) {
      setSelectedAddons(selectedAddons.filter((a) => a.id !== addon.id));
    } else {
      setSelectedAddons([...selectedAddons, addon]);
    }
  };

  const basePrice = activePackage?.priceVnd || 0;
  const addonsTotal = selectedAddons.reduce((sum, item) => sum + item.priceVnd, 0);
  const grandTotal = basePrice + addonsTotal;

  const handleNextStep = () => {
    if (step === 2) {
      if (!eventDate) {
        setErrorMessage('Vui lòng chọn ngày hẹn hoặc ngày bấm máy.');
        return;
      }
      if (!availability.loading && !availability.isAvailable) {
        setErrorMessage('Ngày này đã kín toàn bộ 3 ekip chính. Vui lòng chọn ngày khác hoặc liên hệ hotline 0907 246 576.');
        return;
      }
      if (!location.trim()) {
        setErrorMessage('Vui lòng nhập địa điểm hoặc chọn chi nhánh làm việc.');
        return;
      }
    }
    setErrorMessage('');
    setStep((prev) => Math.min(4, prev + 1));
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!clientName.trim() || !phone.trim() || !email.trim()) {
      setErrorMessage('Vui lòng điền đầy đủ Họ tên, Số điện thoại và Email liên hệ.');
      return;
    }

    setIsSubmitting(true);

    try {
      const payload = {
        clientName,
        phone,
        email,
        organization: organization || 'Cá nhân',
        eventType: activePackage.name,
        packageId: activePackage.id,
        packageName: activePackage.name,
        eventDate,
        timeSlot,
        location,
        guestCount: Number(guestCount),
        selectedAddons: selectedAddons.map((a) => ({
          id: a.id,
          name: a.name,
          priceVnd: a.priceVnd
        })),
        basePriceVnd: basePrice,
        totalPriceVnd: grandTotal,
        notes
      };

      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (data.success) {
        setSubmittedBooking(data.data);
        if (onBookingCreated) {
          onBookingCreated(data.data);
        }
      } else {
        setErrorMessage(data.message || 'Có lỗi xảy ra khi lưu lịch hẹn.');
      }
    } catch {
      setErrorMessage('Không thể kết nối đến máy chủ. Vui lòng thử lại sau.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const downloadCalendarFile = () => {
    if (!submittedBooking) return;
    const dateCompact = submittedBooking.eventDate.replace(/-/g, '');
    const { start, end } = parseTimeSlotToIcsRange(submittedBooking.timeSlot);
    const startTime = `${dateCompact}T${start}`;
    const endTime = `${dateCompact}T${end}`;

    const icsContent = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Hong Son Studio//Booking System//VI',
      'BEGIN:VEVENT',
      `UID:${submittedBooking.id}@hongsonstudio.com`,
      `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').split('.')[0]}Z`,
      `DTSTART:${startTime}`,
      `DTEND:${endTime}`,
      `SUMMARY:Hồng Sơn Studio - ${submittedBooking.packageName} (${submittedBooking.id})`,
      `DESCRIPTION:Lịch hẹn của ${submittedBooking.clientName}. Địa điểm: ${submittedBooking.location}. Hotline: 0907 246 576 - 0778 766 655`,
      `LOCATION:${submittedBooking.location}`,
      'STATUS:CONFIRMED',
      'END:VEVENT',
      'END:VCALENDAR'
    ].join('\r\n');

    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `HongSonStudio_Booking_${submittedBooking.id}.ics`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const categoryLabels: Record<string, string> = {
    branding: 'Logo & Nhận Diện',
    production: 'Phim & Ảnh Sự Kiện',
    website: 'Website & Công Nghệ',
    wedding: 'Cưới & Concept'
  };

  return (
    <section id="booking" className="py-16 lg:py-24 border-b border-zinc-200 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="w-1 h-7 bg-[#E31E24] inline-block" />
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[#111111] tracking-tight uppercase">
                ĐẶT LỊCH HẸN &amp; BÁO GIÁ TRỰC TUYẾN
              </h2>
            </div>
            <p className="text-sm text-zinc-600 pl-4 max-w-2xl">
              Chọn gói giải pháp sáng tạo hoặc sản xuất sự kiện, kiểm tra lịch trống trực tiếp và nhận dự toán chi phí ngay lập tức.
            </p>
          </div>
          <span className="px-2.5 py-1 bg-[#E31E24] text-white text-[11px] font-display font-bold uppercase tracking-wider self-start">
            TƯ VẤN 24/7
          </span>
        </div>

        {submittedBooking ? (
          <div className="max-w-2xl mx-auto bg-[#FAFAFA] border border-zinc-200 border-t-[3px] border-t-[#111111] rounded-xl p-6 sm:p-8 shadow-sm">
            <div className="text-center pb-6 border-b border-zinc-200">
              <div className="w-14 h-14 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-4">
                <Check className="w-7 h-7" />
              </div>
              <h3 className="text-xl font-display font-bold text-[#111111] mb-1">
                Đặt Lịch Thành Công!
              </h3>
              <p className="text-xs text-zinc-500">
                Mã hồ sơ tại Hồng Sơn Studio:
              </p>
              <div className="inline-block mt-2 px-4 py-1.5 bg-[#111111] text-white rounded font-mono font-bold text-sm tracking-wider">
                {submittedBooking.id}
              </div>
            </div>

            <div className="py-6 space-y-3 text-xs sm:text-sm">
              <div className="flex justify-between py-2 border-b border-zinc-200">
                <span className="text-zinc-500">Khách hàng:</span>
                <span className="font-semibold text-[#111111]">{submittedBooking.clientName}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-zinc-200">
                <span className="text-zinc-500">Số điện thoại:</span>
                <span className="font-mono text-[#111111]">{submittedBooking.phone}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-zinc-200">
                <span className="text-zinc-500">Gói dịch vụ:</span>
                <span className="font-semibold text-[#E31E24] text-right">{submittedBooking.packageName}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-zinc-200">
                <span className="text-zinc-500">Ngày dự kiến:</span>
                <span className="font-mono text-[#111111]">{submittedBooking.eventDate} ({submittedBooking.timeSlot})</span>
              </div>
              <div className="flex justify-between py-2 border-b border-zinc-200">
                <span className="text-zinc-500">Địa điểm:</span>
                <span className="text-right text-[#111111] max-w-[280px]">{submittedBooking.location}</span>
              </div>

              {submittedBooking.selectedAddons.length > 0 && (
                <div className="py-2 border-b border-zinc-200">
                  <span className="text-zinc-500 block mb-1.5">Hạng mục mở rộng:</span>
                  <div className="space-y-1 pl-2">
                    {submittedBooking.selectedAddons.map((ad, i) => (
                      <div key={i} className="flex justify-between text-xs text-zinc-700">
                        <span>+ {ad.name}</span>
                        <span className="font-mono text-zinc-500">{formatVnd(ad.priceVnd)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex justify-between items-baseline pt-3">
                <span className="text-sm font-display font-bold text-[#111111]">Tổng chi phí dự toán:</span>
                <span className="text-xl font-display font-extrabold font-mono text-[#E31E24] tabular-nums">
                  {formatVnd(submittedBooking.totalPriceVnd)}
                </span>
              </div>
            </div>

            <div className="p-4 rounded bg-white border border-zinc-200 text-xs text-zinc-600 mb-6 space-y-1.5">
              <div className="font-display font-bold text-[#111111] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[#E31E24]" />
                <span>Bước tiếp theo từ Hồng Sơn Studio:</span>
              </div>
              <p>1. Chuyên viên tư vấn sẽ liên hệ qua Zalo/Hotline trong vòng 30 phút.</p>
              <p>2. Gửi báo giá chi tiết, hợp đồng điện tử qua Email ({STUDIO_CONTACT.email}).</p>
              <p>3. Hẹn gặp trực tiếp tại Cần Thơ (162 Phạm Ngũ Lão) hoặc An Giang (212 Thục Phán).</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={downloadCalendarFile}
                className="py-3 px-4 bg-[#111111] hover:bg-zinc-800 text-white font-display font-bold text-xs uppercase rounded transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                <span>Lưu Vào Lịch (.ICS)</span>
              </button>

              <button
                onClick={() => {
                  setSubmittedBooking(null);
                  setSelectedAddons([]);
                  setClientName('');
                  setPhone('');
                  setEmail('');
                  setOrganization('');
                  setNotes('');
                  setErrorMessage('');
                  setStep(1);
                }}
                className="py-3 px-4 bg-[#E31E24] hover:bg-[#c8181e] text-white font-display font-bold text-xs uppercase rounded transition-colors"
              >
                Tạo Lịch Hẹn Mới
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left 8 cols: Form Steps */}
            <div className="lg:col-span-8 bg-[#FAFAFA] border border-zinc-200 rounded-xl p-6 sm:p-8">
              <div className="flex items-center justify-between pb-6 mb-6 border-b border-zinc-200">
                {[
                  { num: 1, title: '1. Chọn Gói' },
                  { num: 2, title: '2. Thời Gian & Cơ Sở' },
                  { num: 3, title: '3. Hạng Mục Mở Rộng' },
                  { num: 4, title: '4. Xác Nhận Đặt Lịch' }
                ].map((s) => (
                  <button
                    key={s.num}
                    onClick={() => {
                      if (s.num < step) setStep(s.num);
                    }}
                    className={`text-xs font-display font-bold transition-colors flex items-center gap-1.5 whitespace-nowrap ${
                      step === s.num
                        ? 'text-[#E31E24]'
                        : step > s.num
                        ? 'text-[#111111] cursor-pointer'
                        : 'text-zinc-400 cursor-not-allowed'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-mono ${
                        step === s.num
                          ? 'bg-[#E31E24] text-white font-bold'
                          : step > s.num
                          ? 'bg-[#111111] text-white'
                          : 'bg-zinc-200 text-zinc-500'
                      }`}
                    >
                      {step > s.num ? '✓' : s.num}
                    </span>
                    <span className="hidden sm:inline">{s.title}</span>
                  </button>
                ))}
              </div>

              {errorMessage && (
                <div className="mb-6 p-4 rounded bg-red-50 border border-red-200 text-xs text-[#E31E24] flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* STEP 1 */}
              {step === 1 && (
                <div className="space-y-4">
                  <div className="text-xs font-display font-bold text-zinc-500 uppercase tracking-wider mb-2">
                    Bước 1: Lựa chọn gói dịch vụ tại Hồng Sơn Studio
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {packages.map((pkg) => (
                      <div
                        key={pkg.id}
                        onClick={() => setSelectedPkgId(pkg.id)}
                        className={`cursor-pointer p-5 rounded-lg border transition-all flex flex-col justify-between bg-white ${
                          selectedPkgId === pkg.id
                            ? 'border-[#E31E24] ring-1 ring-[#E31E24]'
                            : 'border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        <div>
                          <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-[11px] font-display font-bold text-[#E31E24] uppercase">
                              {categoryLabels[pkg.category] || 'Dịch vụ'}
                            </span>
                            {pkg.popular && (
                              <span className="text-[10px] font-bold text-white bg-[#111111] px-2 py-0.5 rounded-sm">
                                Phổ biến
                              </span>
                            )}
                          </div>

                          <h4 className="text-sm font-display font-bold text-[#111111] mb-1.5">{pkg.name}</h4>
                          <p className="text-xs text-zinc-600 mb-3 line-clamp-2">{pkg.summary}</p>

                          <div className="text-xs text-zinc-500 space-y-1 mb-4">
                            <div>· {pkg.crewSize}</div>
                            <div>· {pkg.duration}</div>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-zinc-100 flex items-center justify-between">
                          <span className="text-xs text-zinc-500">Chi phí từ:</span>
                          <span className="text-sm font-display font-extrabold font-mono text-[#111111] tabular-nums">
                            {formatVnd(pkg.priceVnd)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="pt-4 flex justify-end">
                    <button
                      onClick={handleNextStep}
                      className="px-6 py-3 text-xs font-display font-bold uppercase tracking-wider text-white bg-[#E31E24] rounded hover:bg-[#c8181e] transition-colors"
                    >
                      Tiếp tục: Chọn Thời Gian &rarr;
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 2 */}
              {step === 2 && (
                <div className="space-y-6">
                  <div className="text-xs font-display font-bold text-zinc-500 uppercase tracking-wider mb-2">
                    Bước 2: Chọn ngày hẹn / triển khai và địa điểm
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#111111] mb-2">
                        Ngày dự kiến *
                      </label>
                      <input
                        type="date"
                        value={eventDate}
                        onChange={(e) => setEventDate(e.target.value)}
                        className="w-full bg-white border border-zinc-300 rounded px-3 py-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                        min={new Date().toISOString().split('T')[0]}
                      />

                      <div className="mt-2 text-xs flex items-center gap-1.5">
                        {availability.loading ? (
                          <span className="text-zinc-500">Đang kiểm tra lịch trống...</span>
                        ) : availability.isAvailable ? (
                          <span className="text-emerald-600 font-medium flex items-center gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Còn {availability.availableCrews}/3 ekip trống sẵn sàng cho ngày này
                          </span>
                        ) : (
                          <span className="text-[#E31E24] font-medium flex items-center gap-1">
                            <AlertCircle className="w-3.5 h-3.5" />
                            Ngày này đã kín lịch chính, gọi 0907 246 576 để xếp ekip dự phòng
                          </span>
                        )}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#111111] mb-2">
                        Khung giờ làm việc *
                      </label>
                      <select
                        value={timeSlot}
                        onChange={(e) => setTimeSlot(e.target.value)}
                        className="w-full bg-white border border-zinc-300 rounded px-3 py-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                      >
                        <option value="08:00 - 20:00 (Trọn Ngày)">Trọn Ngày (08:00 - 20:00)</option>
                        <option value="08:30 - 11:30 (Họp Tư Vấn / Ca Sáng)">Ca Sáng (08:30 - 11:30)</option>
                        <option value="14:00 - 17:30 (Ca Chiều)">Ca Chiều (14:00 - 17:30)</option>
                        <option value="17:30 - 22:30 (Gala / Tiệc Tối)">Ca Tối (17:30 - 22:30)</option>
                      </select>
                    </div>
                  </div>

                  {/* Quick Branch Presets */}
                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-2">
                      Địa điểm / Chi nhánh làm việc *
                    </label>
                    <div className="flex flex-wrap gap-2 mb-2.5">
                      <button
                        type="button"
                        onClick={() => setLocation('Chi nhánh Cần Thơ - 162 Phạm Ngũ Lão, Ninh Kiều, CT')}
                        className="px-3 py-1.5 text-[11px] font-medium bg-white border border-zinc-300 rounded hover:border-[#E31E24] text-zinc-700"
                      >
                        Cần Thơ: 162 Phạm Ngũ Lão
                      </button>
                      <button
                        type="button"
                        onClick={() => setLocation('Chi nhánh An Giang - 212 Thục Phán, Long Xuyên, AG')}
                        className="px-3 py-1.5 text-[11px] font-medium bg-white border border-zinc-300 rounded hover:border-[#E31E24] text-zinc-700"
                      >
                        An Giang: 212 Thục Phán
                      </button>
                    </div>
                    <input
                      type="text"
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="Nhập địa chỉ sự kiện hoặc chi nhánh Hồng Sơn Studio..."
                      className="w-full bg-white border border-zinc-300 rounded px-3 py-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-2">
                      Quy mô nhân sự / khách mời dự kiến
                    </label>
                    <input
                      type="number"
                      value={guestCount}
                      onChange={(e) => setGuestCount(Number(e.target.value))}
                      className="w-full bg-white border border-zinc-300 rounded px-3 py-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                      min={1}
                      max={10000}
                    />
                  </div>

                  <div className="pt-4 flex justify-between">
                    <button
                      onClick={() => setStep(1)}
                      className="px-4 py-2.5 text-xs font-semibold text-zinc-500 hover:text-[#111111]"
                    >
                      &larr; Quay lại
                    </button>
                    <button
                      onClick={handleNextStep}
                      className="px-6 py-3 text-xs font-display font-bold uppercase tracking-wider text-white bg-[#E31E24] rounded hover:bg-[#c8181e] transition-colors"
                    >
                      Tiếp tục: Hạng Mục Mở Rộng &rarr;
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 3 */}
              {step === 3 && (
                <div className="space-y-4">
                  <div className="text-xs font-display font-bold text-zinc-500 uppercase tracking-wider mb-2">
                    Bước 3: Tùy chọn nâng cấp công nghệ &amp; ấn phẩm
                  </div>

                  <div className="space-y-3">
                    {COMMON_ADDONS.map((addon) => {
                      const isSelected = selectedAddons.some((a) => a.id === addon.id);
                      return (
                        <div
                          key={addon.id}
                          onClick={() => toggleAddon(addon)}
                          className={`cursor-pointer p-4 rounded-lg border transition-all flex items-start justify-between gap-4 bg-white ${
                            isSelected
                              ? 'border-[#E31E24] ring-1 ring-[#E31E24]'
                              : 'border-zinc-200 hover:border-zinc-400'
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <div
                              className={`w-5 h-5 rounded mt-0.5 flex items-center justify-center shrink-0 border ${
                                isSelected
                                  ? 'bg-[#E31E24] border-[#E31E24] text-white'
                                  : 'border-zinc-300 bg-white'
                              }`}
                            >
                              {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                            </div>
                            <div>
                              <div className="text-xs sm:text-sm font-display font-bold text-[#111111]">
                                {addon.name}
                              </div>
                              <p className="text-xs text-zinc-600 mt-1">{addon.description}</p>
                            </div>
                          </div>

                          <div className="text-right shrink-0">
                            <span className="text-xs font-mono font-bold text-[#E31E24] block tabular-nums">
                              +{formatVnd(addon.priceVnd)}
                            </span>
                            <span className="text-[10px] text-zinc-500">/{addon.unit}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-4 flex justify-between">
                    <button
                      onClick={() => setStep(2)}
                      className="px-4 py-2.5 text-xs font-semibold text-zinc-500 hover:text-[#111111]"
                    >
                      &larr; Quay lại
                    </button>
                    <button
                      onClick={handleNextStep}
                      className="px-6 py-3 text-xs font-display font-bold uppercase tracking-wider text-white bg-[#E31E24] rounded hover:bg-[#c8181e] transition-colors"
                    >
                      Tiếp tục: Thông Tin Liên Hệ &rarr;
                    </button>
                  </div>
                </div>
              )}

              {/* STEP 4 */}
              {step === 4 && (
                <form onSubmit={handleSubmitBooking} className="space-y-4">
                  <div className="text-xs font-display font-bold text-zinc-500 uppercase tracking-wider mb-2">
                    Bước 4: Thông tin khách hàng &amp; xác nhận đặt lịch
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                        Họ và tên người đại diện *
                      </label>
                      <input
                        type="text"
                        required
                        value={clientName}
                        onChange={(e) => setClientName(e.target.value)}
                        placeholder="VD: Nguyễn Văn A"
                        className="w-full bg-white border border-zinc-300 rounded px-3 py-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                        Số điện thoại / Zalo *
                      </label>
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="VD: 0907 246 576"
                        className="w-full bg-white border border-zinc-300 rounded px-3 py-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                        Địa chỉ Email nhận hợp đồng *
                      </label>
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="VD: contact@company.vn"
                        className="w-full bg-white border border-zinc-300 rounded px-3 py-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                        Doanh nghiệp / Tổ chức
                      </label>
                      <input
                        type="text"
                        value={organization}
                        onChange={(e) => setOrganization(e.target.value)}
                        placeholder="VD: Công ty TNHH ABC hoặc Cá nhân"
                        className="w-full bg-white border border-zinc-300 rounded px-3 py-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1.5">
                      Ghi chú yêu cầu chi tiết / Concept mong muốn
                    </label>
                    <textarea
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Mô tả sơ bộ nhu cầu quay chụp, thiết kế nhận diện hoặc website của bạn..."
                      className="w-full bg-white border border-zinc-300 rounded px-3 py-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24] resize-none"
                    />
                  </div>

                  <div className="pt-4 flex justify-between items-center">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="px-4 py-2.5 text-xs font-semibold text-zinc-500 hover:text-[#111111]"
                    >
                      &larr; Quay lại
                    </button>

                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="px-7 py-3 text-xs font-display font-bold uppercase tracking-wider text-white bg-[#E31E24] rounded hover:bg-[#c8181e] disabled:opacity-50 transition-colors"
                    >
                      {isSubmitting ? 'Đang Gửi Hồ Sơ...' : 'Xác Nhận Đặt Lịch Ngay'}
                    </button>
                  </div>
                </form>
              )}
            </div>

            {/* Right 4 cols: Core Black (#111111) Live Quote Sidebar */}
            <div className="lg:col-span-4 bg-[#111111] text-white rounded-xl p-6 sticky top-24 space-y-6 border border-zinc-800">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-display font-bold text-[#E31E24] uppercase tracking-wider mb-2">
                  <DollarSign className="w-4 h-4" />
                  <span>Dự Toán Chi Phí Trực Tuyến</span>
                </div>
                <div className="text-3xl font-display font-extrabold font-mono text-white tabular-nums">
                  {formatVnd(grandTotal)}
                </div>
                <p className="text-[11px] text-zinc-400 mt-1">
                  Đã bao gồm chi phí nhân sự, thiết bị &amp; hậu kỳ chuẩn mực
                </p>
              </div>

              <div className="p-4 rounded-lg bg-zinc-900 border border-zinc-800 space-y-2">
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <div className="text-xs font-display font-bold text-white">{activePackage.name}</div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">{activePackage.crewSize}</div>
                  </div>
                  <div className="text-xs font-mono font-bold text-[#E31E24] shrink-0 tabular-nums">
                    {formatVnd(activePackage.priceVnd)}
                  </div>
                </div>

                <div className="text-[11px] text-zinc-400 pt-2 border-t border-zinc-800 space-y-1">
                  <div>· Tiến độ: {activePackage.duration}</div>
                  <div>· Ngày hẹn: <span className="font-mono text-white">{eventDate}</span></div>
                  <div className="truncate">· Địa điểm: <span className="text-white">{location}</span></div>
                </div>
              </div>

              {selectedAddons.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs font-display font-bold text-zinc-300">
                    Hạng mục mở rộng ({selectedAddons.length}):
                  </div>
                  {selectedAddons.map((ad) => (
                    <div key={ad.id} className="flex justify-between items-center text-xs text-zinc-300 py-1 border-b border-zinc-800">
                      <span className="truncate max-w-[200px]">{ad.name}</span>
                      <span className="font-mono text-[#E31E24] shrink-0 tabular-nums">+{formatVnd(ad.priceVnd)}</span>
                    </div>
                  ))}
                </div>
              )}

              <div className="space-y-2">
                <div className="text-xs font-display font-bold text-zinc-300">Sản phẩm bàn giao chuẩn:</div>
                <ul className="text-xs text-zinc-400 space-y-1.5">
                  {activePackage.deliverables.map((d, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#E31E24] shrink-0 mt-0.5" />
                      <span>{d}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-zinc-800 text-xs text-zinc-400 flex items-center justify-between">
                <span>Hotline trực tiếp:</span>
                <a href="tel:0907246576" className="font-mono font-bold text-white hover:text-[#E31E24] transition-colors">
                  0907 246 576 · 0778 766 655
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};

import React, { useState, useEffect } from 'react';
import { Booking, BookingStatus, DomainRegistrantInfo, PaymentStatus } from '../types';
import { formatVnd } from '../utils/format';
import {
  Calendar as CalendarIcon,
  Search,
  UserCheck,
  MapPin,
  Plus,
  Lock,
  LogOut,
  AlertCircle,
  RefreshCw,
  Trash2,
  CreditCard,
  Globe,
  CheckCircle2,
  Loader2,
  Zap
} from 'lucide-react';

interface ScheduleManagerProps {
  bookings: Booking[];
  isAdmin: boolean;
  onAdminLogin: (password: string) => Promise<{ success: boolean; message?: string }>;
  onAdminLogout: () => void;
  onRefreshBookings: () => Promise<void>;
  onUpdateStatus: (id: string, newStatus: BookingStatus) => void;
  onUpdatePaymentStatus: (id: string, paymentStatus: PaymentStatus) => void;
  onDeleteBooking: (id: string) => void;
  onGetInetQuote: (domain: string) => Promise<{ success: boolean; message?: string; data?: Record<string, unknown> }>;
  onProvisionInet: (
    id: string,
    domainRegistrant?: DomainRegistrantInfo
  ) => Promise<{ success: boolean; message?: string; data?: Booking }>;
  onOpenNewBookingModal: () => void;
}

function getDomainNameFromBooking(booking: Booking | null): string | null {
  if (!booking) return null;
  if (booking.domainName) return booking.domainName;
  if (booking.packageId.startsWith('domain-')) {
    return booking.packageId.slice('domain-'.length);
  }
  return null;
}

export const ScheduleManager: React.FC<ScheduleManagerProps> = ({
  bookings,
  isAdmin,
  onAdminLogin,
  onAdminLogout,
  onRefreshBookings,
  onUpdateStatus,
  onUpdatePaymentStatus,
  onDeleteBooking,
  onGetInetQuote,
  onProvisionInet,
  onOpenNewBookingModal
}) => {
  const [filterCategory, setFilterCategory] = useState<'all' | 'digital' | 'studio'>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(bookings[0]?.id ?? null);

  const [password, setPassword] = useState<string>('');
  const [loginError, setLoginError] = useState<string>('');
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  // iNET provisioning state for selected domain order
  const [regIdNumber, setRegIdNumber] = useState<string>('');
  const [regAddress, setRegAddress] = useState<string>('');
  const [regCity, setRegCity] = useState<string>('Cần Thơ');
  const [regBirthDate, setRegBirthDate] = useState<string>('');
  const [inetQuoteLoading, setInetQuoteLoading] = useState<boolean>(false);
  const [inetQuoteInfo, setInetQuoteInfo] = useState<string | null>(null);
  const [inetActionLoading, setInetActionLoading] = useState<boolean>(false);
  const [inetActionMessage, setInetActionMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const selectedBooking = bookings.find((b) => b.id === selectedBookingId) ?? bookings[0] ?? null;
  const selectedDomain = getDomainNameFromBooking(selectedBooking);

  useEffect(() => {
    setRegIdNumber(selectedBooking?.domainRegistrant?.idNumber || '');
    setRegAddress(selectedBooking?.domainRegistrant?.address || '');
    setRegCity(selectedBooking?.domainRegistrant?.city || 'Cần Thơ');
    setRegBirthDate(selectedBooking?.domainRegistrant?.birthDate || '');
    setInetQuoteInfo(null);
    setInetActionMessage(null);
    setConfirmDeleteId(null);
  }, [selectedBooking?.id]);

  const filtered = bookings.filter((b) => {
    const isDigital = b.orderCategory === 'digital' || b.id.startsWith('HS-SO-');
    const matchCategory =
      filterCategory === 'all' ||
      (filterCategory === 'digital' && isDigital) ||
      (filterCategory === 'studio' && !isDigital);
    const matchStatus = filterStatus === 'all' || b.status === filterStatus;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      b.clientName.toLowerCase().includes(q) ||
      b.id.toLowerCase().includes(q) ||
      b.packageName.toLowerCase().includes(q) ||
      b.phone.toLowerCase().includes(q) ||
      b.location.toLowerCase().includes(q);
    return matchCategory && matchStatus && matchSearch;
  });

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError('');
    if (!password.trim()) {
      setLoginError('Vui lòng nhập mật khẩu quản trị.');
      return;
    }
    setIsLoggingIn(true);
    try {
      const result = await onAdminLogin(password);
      if (result.success) {
        setPassword('');
      } else {
        setLoginError(result.message || 'Mật khẩu không chính xác.');
      }
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await onRefreshBookings();
    } finally {
      setIsRefreshing(false);
    }
  };

  const handleCheckQuote = async () => {
    if (!selectedDomain) return;
    setInetQuoteLoading(true);
    setInetQuoteInfo(null);
    try {
      const res = await onGetInetQuote(selectedDomain);
      if (res.success && res.data) {
        const d = res.data;
        const price =
          typeof d.price === 'number'
            ? d.price
            : typeof d.totalPrice === 'number'
            ? d.totalPrice
            : typeof d.fee === 'number'
            ? d.fee
            : null;
        setInetQuoteInfo(
          price
            ? `Giá vốn đại lý iNET cho ${selectedDomain}: ${formatVnd(price)}/năm`
            : `Phản hồi báo giá iNET: ${JSON.stringify(d).slice(0, 140)}`
        );
      } else {
        setInetQuoteInfo(res.message || 'Không lấy được báo giá đại lý từ iNET.');
      }
    } finally {
      setInetQuoteLoading(false);
    }
  };

  const handleActivateOnInet = async () => {
    if (!selectedBooking || !selectedDomain) return;
    const confirmed = window.confirm(
      `Xác nhận kích hoạt tên miền ${selectedDomain} cho đơn ${selectedBooking.id} trên iNET?\n\nLưu ý: Thao tác này sẽ gọi API đại lý iNET và trừ trực tiếp vào số dư tài khoản đại lý của bạn.`
    );
    if (!confirmed) return;

    setInetActionLoading(true);
    setInetActionMessage(null);
    try {
      const registrant: DomainRegistrantInfo | undefined =
        regIdNumber.trim() || regAddress.trim()
          ? {
              type: selectedBooking.domainRegistrant?.type || 'individual',
              idNumber: regIdNumber.trim() || undefined,
              address: regAddress.trim() || undefined,
              city: regCity.trim() || undefined,
              birthDate: regBirthDate.trim() || undefined,
              gender: selectedBooking.domainRegistrant?.gender || 'M'
            }
          : selectedBooking.domainRegistrant;

      const res = await onProvisionInet(selectedBooking.id, registrant);
      setInetActionMessage({
        ok: Boolean(res.success),
        text: res.message || (res.success ? 'Kích hoạt thành công!' : 'Kích hoạt thất bại.')
      });
    } finally {
      setInetActionLoading(false);
    }
  };

  const getStatusLabel = (status: BookingStatus) => {
    switch (status) {
      case 'confirmed':
        return <span className="text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-sm">Đã Xác Nhận</span>;
      case 'pending':
        return <span className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-sm">Chờ Xử Lý</span>;
      case 'in_progress':
        return <span className="text-[11px] font-bold text-[#E31E24] bg-red-50 border border-red-200 px-2 py-0.5 rounded-sm">Đang Triển Khai</span>;
      case 'completed':
        return <span className="text-[11px] font-bold text-[#111111] bg-zinc-100 border border-zinc-300 px-2 py-0.5 rounded-sm">Hoàn Thành</span>;
      case 'cancelled':
        return <span className="text-[11px] font-bold text-zinc-500 bg-zinc-100 border border-zinc-200 px-2 py-0.5 rounded-sm">Đã Huỷ</span>;
    }
  };

  const getPaymentBadge = (paymentStatus?: PaymentStatus) => {
    switch (paymentStatus) {
      case 'paid':
        return <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded-sm">Đã TT</span>;
      case 'customer_paid':
        return <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded-sm">Khách báo CK</span>;
      default:
        return <span className="text-[10px] font-semibold text-zinc-500 bg-zinc-100 border border-zinc-200 px-1.5 py-0.5 rounded-sm">Chưa TT</span>;
    }
  };

  return (
    <section id="schedule" className="py-16 lg:py-24 border-b border-zinc-200 bg-[#FAFAFA]">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <span className="w-1 h-7 bg-[#E31E24] inline-block" />
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[#111111] tracking-tight uppercase">
                QUẢN LÝ LỊCH HẸN &amp; ĐƠN HÀNG
              </h2>
            </div>
            <p className="text-sm text-zinc-600 pl-4">
              Cổng quản trị nội bộ dành cho ekip Hồng Sơn Studio theo dõi đơn Dịch vụ số iNET, thanh toán VietQR &amp; lịch sản xuất.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
            {isAdmin && (
              <>
                <button
                  type="button"
                  onClick={handleRefresh}
                  disabled={isRefreshing}
                  className="px-3.5 py-2.5 text-xs font-display font-bold uppercase tracking-wider text-[#111111] bg-white border border-zinc-300 rounded hover:border-[#111111] disabled:opacity-50 transition-colors flex items-center gap-2 whitespace-nowrap"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? 'animate-spin' : ''}`} />
                  <span>Làm Mới</span>
                </button>
                <button
                  onClick={onAdminLogout}
                  className="px-4 py-2.5 text-xs font-display font-bold uppercase tracking-wider text-zinc-700 bg-white border border-zinc-300 rounded hover:border-[#111111] transition-colors flex items-center gap-2 whitespace-nowrap"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Đăng Xuất</span>
                </button>
              </>
            )}
            <button
              onClick={onOpenNewBookingModal}
              className="px-5 py-2.5 text-xs font-display font-bold uppercase tracking-wider text-white bg-[#E31E24] rounded hover:bg-[#c8181e] transition-colors flex items-center gap-2 whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Thêm Lịch Hẹn Mới</span>
            </button>
          </div>
        </div>

        {!isAdmin ? (
          <div className="max-w-md mx-auto bg-white border border-zinc-200 border-t-[3px] border-t-[#111111] rounded-xl p-6 sm:p-8 shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full bg-[#111111] text-white flex items-center justify-center shrink-0">
                <Lock className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-display font-bold text-[#111111] uppercase">
                  Khu Vực Quản Trị Ekip
                </h3>
                <p className="text-xs text-zinc-500">
                  Bảo vệ thông tin khách hàng &amp; lịch trình sản xuất
                </p>
              </div>
            </div>

            {loginError && (
              <div className="mb-4 p-3 rounded bg-red-50 border border-red-200 text-xs text-[#E31E24] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label htmlFor="admin-password" className="block text-xs font-semibold text-[#111111] mb-1.5">
                  Mật khẩu quản trị viên
                </label>
                <input
                  id="admin-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Nhập mật khẩu ekip..."
                  className="w-full bg-[#FAFAFA] border border-zinc-300 rounded px-3 py-2.5 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                />
              </div>
              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-2.5 text-xs font-display font-bold uppercase tracking-wider text-white bg-[#111111] hover:bg-[#E31E24] disabled:opacity-50 rounded transition-colors"
              >
                {isLoggingIn ? 'Đang xác thực...' : 'Đăng Nhập Quản Lý Lịch'}
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Category Switch + Search & Filter */}
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {[
                { id: 'all' as const, label: `Tất Cả (${bookings.length})` },
                {
                  id: 'digital' as const,
                  label: `Dịch Vụ Số (${bookings.filter((b) => b.orderCategory === 'digital' || b.id.startsWith('HS-SO-')).length})`
                },
                {
                  id: 'studio' as const,
                  label: `Lịch Studio (${bookings.filter((b) => !(b.orderCategory === 'digital' || b.id.startsWith('HS-SO-'))).length})`
                }
              ].map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilterCategory(cat.id)}
                  className={`px-3.5 py-1.5 text-xs font-display font-bold rounded transition-colors ${
                    filterCategory === cat.id
                      ? 'bg-[#E31E24] text-white'
                      : 'bg-white border border-zinc-200 text-zinc-700 hover:border-[#111111]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 mb-6">
              <div className="md:col-span-7 relative">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm theo tên khách hàng, SĐT, mã hồ sơ (HS-SO / HS-2026), tên miền..."
                  className="w-full bg-white border border-zinc-300 rounded pl-10 pr-4 py-2.5 text-xs text-[#111111] placeholder-zinc-400 focus:outline-none focus:border-[#E31E24]"
                />
              </div>

              <div className="md:col-span-5 flex items-center gap-1.5 p-1 bg-white border border-zinc-200 rounded overflow-x-auto">
                {[
                  { id: 'all', label: 'Tất Cả' },
                  { id: 'confirmed', label: 'Đã Xác Nhận' },
                  { id: 'pending', label: 'Chờ Xử Lý' },
                  { id: 'in_progress', label: 'Đang Làm' },
                  { id: 'completed', label: 'Hoàn Thành' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setFilterStatus(tab.id)}
                    className={`flex-1 px-3 py-1.5 text-xs font-semibold rounded-sm transition-colors whitespace-nowrap text-center ${
                      filterStatus === tab.id
                        ? 'bg-[#111111] text-white'
                        : 'text-zinc-600 hover:text-[#111111]'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left 7 cols */}
              <div className="lg:col-span-7 space-y-3 max-h-[680px] overflow-y-auto pr-1">
                {filtered.length === 0 ? (
                  <div className="p-8 text-center bg-white rounded-xl border border-zinc-200 text-zinc-500 text-xs">
                    Không tìm thấy đơn hàng hoặc lịch hẹn nào phù hợp.
                  </div>
                ) : (
                  filtered.map((b) => {
                    const isSelected = selectedBooking?.id === b.id;
                    return (
                      <div
                        key={b.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => setSelectedBookingId(b.id)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            setSelectedBookingId(b.id);
                          }
                        }}
                        className={`cursor-pointer p-4 rounded-xl border transition-all bg-white ${
                          isSelected
                            ? 'border-[#E31E24] ring-1 ring-[#E31E24]'
                            : 'border-zinc-200 hover:border-zinc-400'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-xs font-mono font-bold text-[#E31E24] shrink-0">
                              {b.id}
                            </span>
                            <span className="text-zinc-300">·</span>
                            <span className="text-xs font-display font-bold text-[#111111] truncate max-w-[160px]">
                              {b.clientName}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5 shrink-0">
                            {getPaymentBadge(b.paymentStatus)}
                            {getStatusLabel(b.status)}
                          </div>
                        </div>

                        <div className="flex items-center justify-between gap-2 mb-2">
                          <div className="text-xs text-zinc-700 font-medium truncate">
                            {b.packageName}
                          </div>
                          <span className="text-xs font-mono font-bold text-[#111111] shrink-0 tabular-nums">
                            {formatVnd(b.totalPriceVnd)}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px] text-zinc-500 pt-2 border-t border-zinc-100">
                          <div className="flex items-center gap-1.5 truncate">
                            <CalendarIcon className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                            <span className="font-mono text-zinc-700">{b.eventDate}</span>
                          </div>
                          <div className="flex items-center gap-1.5 truncate">
                            <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                            <span className="truncate">{b.location}</span>
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Right 5 cols */}
              <div className="lg:col-span-5 bg-white border border-zinc-200 border-t-[3px] border-t-[#111111] rounded-xl p-6 sticky top-24">
                {selectedBooking ? (
                  <div className="space-y-5">
                    <div className="flex items-center justify-between pb-4 border-b border-zinc-200">
                      <div>
                        <span className="text-xs font-mono text-[#E31E24] font-bold block">
                          {selectedBooking.id}
                        </span>
                        <h3 className="text-base font-display font-bold text-[#111111] mt-0.5">
                          {selectedBooking.clientName}
                        </h3>
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        {getStatusLabel(selectedBooking.status)}
                        {getPaymentBadge(selectedBooking.paymentStatus)}
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div className="flex justify-between py-1 border-b border-zinc-100">
                        <span className="text-zinc-500">Dịch vụ:</span>
                        <span className="font-semibold text-[#111111] text-right max-w-[240px]">{selectedBooking.packageName}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-zinc-100">
                        <span className="text-zinc-500">Ngày thực hiện:</span>
                        <span className="font-mono font-medium text-[#111111]">{selectedBooking.eventDate} ({selectedBooking.timeSlot})</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-zinc-100">
                        <span className="text-zinc-500">Địa điểm:</span>
                        <span className="text-right text-zinc-700 max-w-[220px]">{selectedBooking.location}</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-zinc-100">
                        <span className="text-zinc-500">Điện thoại:</span>
                        <a href={`tel:${selectedBooking.phone}`} className="font-mono font-semibold text-[#E31E24] hover:underline">
                          {selectedBooking.phone}
                        </a>
                      </div>
                      <div className="flex justify-between py-1 border-b border-zinc-100">
                        <span className="text-zinc-500">Email:</span>
                        <a href={`mailto:${selectedBooking.email}`} className="text-zinc-700 hover:text-[#E31E24] truncate max-w-[220px]">
                          {selectedBooking.email}
                        </a>
                      </div>
                      <div className="flex justify-between py-1 border-b border-zinc-100">
                        <span className="text-zinc-500">Chi phí dự kiến:</span>
                        <span className="font-mono font-bold text-[#111111] text-sm tabular-nums">
                          {formatVnd(selectedBooking.totalPriceVnd)}
                        </span>
                      </div>
                    </div>

                    {/* Payment verification controls */}
                    <div className="p-3.5 rounded-lg bg-[#FAFAFA] border border-zinc-200 space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div className="text-xs font-display font-bold text-[#111111] flex items-center gap-1.5">
                          <CreditCard className="w-3.5 h-3.5 text-[#E31E24]" />
                          <span>Thanh Toán</span>
                        </div>
                        {getPaymentBadge(selectedBooking.paymentStatus)}
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onUpdatePaymentStatus(selectedBooking.id, 'paid')}
                          className={`py-2 px-2 text-[11px] rounded font-bold transition-colors ${
                            selectedBooking.paymentStatus === 'paid'
                              ? 'bg-emerald-600 text-white'
                              : 'bg-white border border-zinc-300 text-zinc-700 hover:border-emerald-600 hover:text-emerald-700'
                          }`}
                        >
                          Đã Nhận Tiền
                        </button>
                        <button
                          type="button"
                          onClick={() => onUpdatePaymentStatus(selectedBooking.id, 'unpaid')}
                          className={`py-2 px-2 text-[11px] rounded font-bold transition-colors ${
                            !selectedBooking.paymentStatus || selectedBooking.paymentStatus === 'unpaid'
                              ? 'bg-[#111111] text-white'
                              : 'bg-white border border-zinc-300 text-zinc-700 hover:border-[#111111]'
                          }`}
                        >
                          Chưa Thanh Toán
                        </button>
                      </div>
                    </div>

                    {/* 1-Click iNET Domain Provisioning Panel */}
                    {selectedDomain && (
                      <div className="p-4 rounded-lg bg-[#111111] text-white space-y-3">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-wider">
                            <Globe className="w-4 h-4 text-[#E31E24]" />
                            <span>Kích Hoạt iNET</span>
                          </div>
                          <span className="font-mono text-[11px] text-zinc-300">{selectedDomain}</span>
                        </div>

                        {selectedBooking.inetProvision?.status === 'success' ? (
                          <div className="p-3 rounded bg-emerald-950/60 border border-emerald-700/60 text-xs text-emerald-200 flex items-start gap-2">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <div>
                              <div className="font-bold text-white">Đã kích hoạt thành công trên iNET</div>
                              {selectedBooking.inetProvision.orderId && (
                                <div className="font-mono text-[11px] text-emerald-300 mt-0.5">
                                  Mã tham chiếu: {selectedBooking.inetProvision.orderId}
                                </div>
                              )}
                            </div>
                          </div>
                        ) : (
                          <>
                            {selectedDomain.endsWith('.vn') && (
                              <div className="space-y-2 pt-1">
                                <div className="text-[11px] text-zinc-400">
                                  Thông tin chủ thể .VN (bắt buộc trước khi kích hoạt):
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                  <input
                                    type="text"
                                    value={regIdNumber}
                                    onChange={(e) => setRegIdNumber(e.target.value)}
                                    placeholder="Số CCCD / MST *"
                                    className="bg-zinc-900 border border-zinc-700 rounded px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#E31E24]"
                                  />
                                  <input
                                    type="date"
                                    value={regBirthDate}
                                    onChange={(e) => setRegBirthDate(e.target.value)}
                                    className="bg-zinc-900 border border-zinc-700 rounded px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-[#E31E24]"
                                  />
                                </div>
                                <div className="grid grid-cols-3 gap-2">
                                  <input
                                    type="text"
                                    value={regAddress}
                                    onChange={(e) => setRegAddress(e.target.value)}
                                    placeholder="Địa chỉ chủ thể *"
                                    className="col-span-2 bg-zinc-900 border border-zinc-700 rounded px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#E31E24]"
                                  />
                                  <input
                                    type="text"
                                    value={regCity}
                                    onChange={(e) => setRegCity(e.target.value)}
                                    placeholder="Tỉnh/TP"
                                    className="bg-zinc-900 border border-zinc-700 rounded px-2.5 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#E31E24]"
                                  />
                                </div>
                              </div>
                            )}

                            {inetQuoteInfo && (
                              <div className="p-2.5 rounded bg-zinc-900 border border-zinc-700 text-[11px] text-zinc-200">
                                {inetQuoteInfo}
                              </div>
                            )}

                            {(inetActionMessage || selectedBooking.inetProvision?.status === 'failed') && (
                              <div
                                className={`p-2.5 rounded text-[11px] border ${
                                  inetActionMessage?.ok
                                    ? 'bg-emerald-950/60 border-emerald-700 text-emerald-200'
                                    : 'bg-red-950/60 border-red-800 text-red-200'
                                }`}
                              >
                                {inetActionMessage?.text || selectedBooking.inetProvision?.message}
                              </div>
                            )}

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={handleCheckQuote}
                                disabled={inetQuoteLoading}
                                className="py-2 px-3 bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-white text-[11px] font-semibold rounded transition-colors flex items-center justify-center gap-1.5"
                              >
                                {inetQuoteLoading ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Globe className="w-3.5 h-3.5" />
                                )}
                                <span>Xem Giá Đại Lý</span>
                              </button>
                              <button
                                type="button"
                                onClick={handleActivateOnInet}
                                disabled={inetActionLoading}
                                className="py-2 px-3 bg-[#E31E24] hover:bg-[#c8181e] disabled:opacity-50 text-white text-[11px] font-display font-bold uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-1.5"
                              >
                                {inetActionLoading ? (
                                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                ) : (
                                  <Zap className="w-3.5 h-3.5" />
                                )}
                                <span>Kích Hoạt iNET</span>
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    )}

                    {selectedBooking.crewAssigned && (
                      <div className="p-3.5 rounded bg-[#FAFAFA] border border-zinc-200 space-y-1 text-xs">
                        <div className="text-[#111111] font-display font-bold flex items-center gap-1.5 mb-1.5">
                          <UserCheck className="w-3.5 h-3.5 text-[#E31E24]" />
                          <span>Ekip Phụ Trách</span>
                        </div>
                        <div className="text-zinc-700"><span className="text-zinc-500">Trưởng nhóm / DP:</span> {selectedBooking.crewAssigned.dp}</div>
                        <div className="text-zinc-700"><span className="text-zinc-500">Triển khai:</span> {selectedBooking.crewAssigned.leadCamera}</div>
                      </div>
                    )}

                    {selectedBooking.notes && (
                      <div className="text-xs bg-[#FAFAFA] p-3 rounded border border-zinc-200">
                        <span className="text-zinc-500 block mb-1">Ghi chú:</span>
                        <p className="text-zinc-700 italic">&quot;{selectedBooking.notes}&quot;</p>
                      </div>
                    )}

                    <div className="pt-2 border-t border-zinc-200 space-y-3">
                      <div>
                        <span className="text-xs text-zinc-500 block mb-2 font-semibold">
                          Cập nhật trạng thái:
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                          <button
                            onClick={() => onUpdateStatus(selectedBooking.id, 'confirmed')}
                            className={`py-2 px-2 text-[11px] rounded font-bold transition-colors ${
                              selectedBooking.status === 'confirmed'
                                ? 'bg-[#111111] text-white'
                                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                            }`}
                          >
                            Xác Nhận
                          </button>
                          <button
                            onClick={() => onUpdateStatus(selectedBooking.id, 'in_progress')}
                            className={`py-2 px-2 text-[11px] rounded font-bold transition-colors ${
                              selectedBooking.status === 'in_progress'
                                ? 'bg-[#E31E24] text-white'
                                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                            }`}
                          >
                            Đang Làm
                          </button>
                          <button
                            onClick={() => onUpdateStatus(selectedBooking.id, 'completed')}
                            className={`py-2 px-2 text-[11px] rounded font-bold transition-colors ${
                              selectedBooking.status === 'completed'
                                ? 'bg-emerald-600 text-white'
                                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                            }`}
                          >
                            Hoàn Thành
                          </button>
                          <button
                            onClick={() => onUpdateStatus(selectedBooking.id, 'cancelled')}
                            className={`py-2 px-2 text-[11px] rounded font-bold transition-colors ${
                              selectedBooking.status === 'cancelled'
                                ? 'bg-zinc-600 text-white'
                                : 'bg-zinc-100 text-zinc-700 hover:bg-zinc-200'
                            }`}
                          >
                            Huỷ Lịch
                          </button>
                        </div>
                      </div>

                      {/* Delete test/sample booking */}
                      <div className="pt-2 border-t border-zinc-100 flex justify-end">
                        {confirmDeleteId === selectedBooking.id ? (
                          <div className="flex items-center gap-2 text-xs">
                            <span className="text-zinc-500">Xoá vĩnh viễn đơn này?</span>
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteBooking(selectedBooking.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1 bg-[#E31E24] text-white font-bold rounded text-[11px]"
                            >
                              Xác nhận xoá
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1 bg-zinc-100 text-zinc-600 rounded text-[11px]"
                            >
                              Huỷ
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(selectedBooking.id)}
                            className="text-[11px] text-zinc-400 hover:text-[#E31E24] inline-flex items-center gap-1 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Xoá hồ sơ / đơn test</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="py-12 text-center text-xs text-zinc-500">
                    Chọn một hồ sơ bên trái để xem chi tiết.
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

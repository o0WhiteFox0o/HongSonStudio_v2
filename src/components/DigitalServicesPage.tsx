import React, { useState, useEffect } from 'react';
import {
  Globe,
  Search,
  Server,
  Mail,
  Cpu,
  Check,
  CheckCircle2,
  XCircle,
  Loader2,
  Info,
  X,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  Zap,
  Headphones,
  ExternalLink,
  Copy,
  QrCode,
  Download
} from 'lucide-react';
import { DIGITAL_SERVICE_PLANS, STUDIO_CONTACT } from '../data/mockData';
import type { DigitalServiceCategory, DigitalServicePlan, Booking, PaymentConfig } from '../types';
import { formatVnd } from '../utils/format';

const POPULAR_TLDS = ['.vn', '.com', '.com.vn', '.net', '.org', '.studio'];

interface DomainCheckResult {
  domain: string;
  available: boolean;
  status: 'available' | 'unavailable' | 'unknown';
  priceVnd?: number;
  originalPriceVnd?: number;
}

export interface PendingDigitalOrder {
  serviceType: 'domain' | DigitalServiceCategory;
  title: string;
  subtitle: string;
  planId?: string;
  domainName?: string;
  billingMonths: 12 | 24;
  totalPriceVnd: number;
}

interface DigitalServicesPageProps {
  onBackToStudio: () => void;
  onOrderCreated?: (order: Booking) => void;
  initialDomainOrder?: { domain: string; priceVnd?: number } | null;
  onClearInitialDomainOrder?: () => void;
}

export const DigitalServicesPage: React.FC<DigitalServicesPageProps> = ({
  onBackToStudio,
  onOrderCreated,
  initialDomainOrder,
  onClearInitialDomainOrder
}) => {
  // Domain lookup state
  const [domainInput, setDomainInput] = useState<string>('');
  const [selectedTld, setSelectedTld] = useState<string>('.vn');
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [results, setResults] = useState<DomainCheckResult[]>([]);
  const [domainError, setDomainError] = useState<string>('');

  // WHOIS modal state
  const [whoisDomain, setWhoisDomain] = useState<string | null>(null);
  const [whoisLoading, setWhoisLoading] = useState<boolean>(false);
  const [whoisData, setWhoisData] = useState<Record<string, unknown> | null>(null);
  const [whoisError, setWhoisError] = useState<string>('');

  // Pricing tabs & billing cycle
  const [activeCategory, setActiveCategory] = useState<DigitalServiceCategory>('hosting');
  const [billingMonths, setBillingMonths] = useState<12 | 24>(12);

  // Order modal state
  const [pendingOrder, setPendingOrder] = useState<PendingDigitalOrder | null>(null);
  const [clientName, setClientName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [organization, setOrganization] = useState<string>('');
  const [attachedDomain, setAttachedDomain] = useState<string>('');
  const [notes, setNotes] = useState<string>('');
  // .VN domain registrant fields (only shown for .vn domains so customer fills once)
  const [registrantType, setRegistrantType] = useState<'individual' | 'organization'>('individual');
  const [registrantIdNumber, setRegistrantIdNumber] = useState<string>('');
  const [registrantBirthDate, setRegistrantBirthDate] = useState<string>('');
  const [registrantGender, setRegistrantGender] = useState<'M' | 'F'>('M');
  const [registrantAddress, setRegistrantAddress] = useState<string>('');
  const [registrantCity, setRegistrantCity] = useState<string>('Cần Thơ');

  const [orderSubmitting, setOrderSubmitting] = useState<boolean>(false);
  const [orderError, setOrderError] = useState<string>('');
  const [completedOrder, setCompletedOrder] = useState<Booking | null>(null);

  // VietQR payment config & post-order state
  const [paymentConfig, setPaymentConfig] = useState<PaymentConfig | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [claimingPayment, setClaimingPayment] = useState<boolean>(false);
  const [paymentClaimed, setPaymentClaimed] = useState<boolean>(false);

  useEffect(() => {
    fetch('/api/payment-config')
      .then((res) => res.json())
      .then((json) => {
        if (json.success && json.data) {
          setPaymentConfig(json.data);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (initialDomainOrder?.domain) {
      setPendingOrder({
        serviceType: 'domain',
        title: `Đăng Ký Tên Miền ${initialDomainOrder.domain}`,
        subtitle: 'Thời hạn đăng ký 1 năm · Kích hoạt trực tiếp trên hệ thống iNET',
        domainName: initialDomainOrder.domain,
        billingMonths: 12,
        totalPriceVnd: initialDomainOrder.priceVnd || 0
      });
      setAttachedDomain(initialDomainOrder.domain);
      setCompletedOrder(null);
      setOrderError('');
      onClearInitialDomainOrder?.();
    }
  }, [initialDomainOrder, onClearInitialDomainOrder]);

  useEffect(() => {
    if (!whoisDomain && !pendingOrder) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setWhoisDomain(null);
        setPendingOrder(null);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [whoisDomain, pendingOrder]);

  const handleDomainSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = domainInput.trim();
    if (!trimmed) {
      setDomainError('Vui lòng nhập tên miền bạn muốn kiểm tra (VD: hongsonstudio hoặc tencongty.vn).');
      return;
    }

    setDomainError('');
    setIsChecking(true);
    const orderedTlds = [selectedTld, ...POPULAR_TLDS.filter((t) => t !== selectedTld)];

    try {
      const res = await fetch('/api/domain/check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed, tlds: orderedTlds })
      });
      const json = await res.json();
      if (json.success && Array.isArray(json.data)) {
        setResults(json.data);
      } else {
        setResults([]);
        setDomainError(json.message || 'Không thể kiểm tra tên miền lúc này. Vui lòng thử lại sau.');
      }
    } catch {
      setResults([]);
      setDomainError('Lỗi kết nối máy chủ kiểm tra tên miền.');
    } finally {
      setIsChecking(false);
    }
  };

  const handleTldClick = (tld: string) => {
    setSelectedTld(tld);
    const trimmed = domainInput.trim();
    if (!trimmed) return;
    const baseName = trimmed
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .split('.')[0];
    if (baseName) {
      setDomainInput(`${baseName}${tld}`);
    }
  };

  const handleOpenWhois = async (domain: string) => {
    setWhoisDomain(domain);
    setWhoisLoading(true);
    setWhoisData(null);
    setWhoisError('');

    try {
      const res = await fetch(`/api/domain/whois/${encodeURIComponent(domain)}`);
      const json = await res.json();
      if (json.success && json.data) {
        setWhoisData(typeof json.data === 'object' ? json.data : { raw: String(json.data) });
      } else {
        setWhoisError(json.message || 'Không tìm thấy thông tin WHOIS.');
      }
    } catch {
      setWhoisError('Lỗi kết nối khi tra cứu WHOIS.');
    } finally {
      setWhoisLoading(false);
    }
  };

  const openDomainOrderModal = (item: DomainCheckResult) => {
    setCompletedOrder(null);
    setPaymentClaimed(false);
    setOrderError('');
    setAttachedDomain(item.domain);
    setPendingOrder({
      serviceType: 'domain',
      title: `Đăng Ký Tên Miền ${item.domain}`,
      subtitle: 'Thời hạn đăng ký 1 năm · Quản lý DNS & kích hoạt trực tiếp qua iNET',
      domainName: item.domain,
      billingMonths: 12,
      totalPriceVnd: item.priceVnd || 0
    });
  };

  const openPlanOrderModal = (plan: DigitalServicePlan) => {
    const discountRate = billingMonths === 24 ? 0.9 : 1;
    const total = Math.round(plan.priceMonthlyVnd * billingMonths * discountRate);
    setCompletedOrder(null);
    setPaymentClaimed(false);
    setOrderError('');
    setPendingOrder({
      serviceType: plan.category,
      title: plan.name,
      subtitle:
        billingMonths === 24
          ? 'Chu kỳ thanh toán 24 tháng (Ưu đãi giảm 10%)'
          : 'Chu kỳ thanh toán 12 tháng',
      planId: plan.id,
      billingMonths,
      totalPriceVnd: total
    });
  };

  const isVnDomainOrder =
    pendingOrder?.serviceType === 'domain' && Boolean(pendingOrder.domainName?.toLowerCase().endsWith('.vn'));

  const handleSubmitOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingOrder) return;
    setOrderError('');

    if (!clientName.trim() || !phone.trim() || !email.trim()) {
      setOrderError('Vui lòng điền đầy đủ Họ tên, Số điện thoại và Email.');
      return;
    }

    if (isVnDomainOrder && (!registrantIdNumber.trim() || !registrantAddress.trim())) {
      setOrderError('Tên miền .vn cần Số CCCD/MST và Địa chỉ chủ thể để kích hoạt ngay trên iNET.');
      return;
    }

    setOrderSubmitting(true);
    try {
      const res = await fetch('/api/digital-orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clientName,
          phone,
          email,
          organization,
          serviceType: pendingOrder.serviceType,
          planId: pendingOrder.planId,
          domainName: pendingOrder.serviceType === 'domain' ? pendingOrder.domainName : attachedDomain,
          billingMonths: pendingOrder.billingMonths,
          quotedDomainPriceVnd: pendingOrder.serviceType === 'domain' ? pendingOrder.totalPriceVnd : undefined,
          domainRegistrant: isVnDomainOrder
            ? {
                type: registrantType,
                idNumber: registrantIdNumber.trim(),
                birthDate: registrantType === 'individual' ? registrantBirthDate.trim() : undefined,
                gender: registrantType === 'individual' ? registrantGender : undefined,
                address: registrantAddress.trim(),
                city: registrantCity.trim()
              }
            : undefined,
          notes
        })
      });
      const json = await res.json();
      if (json.success && json.data) {
        setCompletedOrder(json.data);
        setPaymentClaimed(false);
        onOrderCreated?.(json.data);
      } else {
        setOrderError(json.message || 'Có lỗi xảy ra khi gửi đơn đăng ký.');
      }
    } catch {
      setOrderError('Không thể kết nối máy chủ. Vui lòng thử lại hoặc gọi hotline 0907 246 576.');
    } finally {
      setOrderSubmitting(false);
    }
  };

  const handleCopyText = (key: string, value: string) => {
    navigator.clipboard?.writeText(value).catch(() => {});
    setCopiedField(key);
    window.setTimeout(() => setCopiedField(null), 1800);
  };

  const handleClaimPayment = async () => {
    if (!completedOrder || claimingPayment || paymentClaimed) return;
    setClaimingPayment(true);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(completedOrder.id)}/payment-claimed`, {
        method: 'POST'
      });
      const json = await res.json();
      if (json.success) {
        setPaymentClaimed(true);
      }
    } catch {
      // ignore transient error
    } finally {
      setClaimingPayment(false);
    }
  };

  const getVietQrImageUrl = (order: Booking): string | null => {
    if (!paymentConfig?.enabled || order.totalPriceVnd <= 0) return null;
    const params = new URLSearchParams();
    params.set('amount', String(Math.round(order.totalPriceVnd)));
    params.set('addInfo', order.id);
    if (paymentConfig.accountName) params.set('accountName', paymentConfig.accountName);
    return `https://img.vietqr.io/image/${encodeURIComponent(paymentConfig.bankId)}-${encodeURIComponent(
      paymentConfig.accountNo
    )}-${encodeURIComponent(paymentConfig.template || 'compact2')}.png?${params.toString()}`;
  };

  const filteredPlans = DIGITAL_SERVICE_PLANS.filter((p) => p.category === activeCategory);

  const categoryCards: {
    id: DigitalServiceCategory;
    icon: React.FC<{ className?: string }>;
    title: string;
    priceFrom: string;
    bullets: string[];
  }[] = [
    {
      id: 'hosting',
      icon: Server,
      title: 'Cloud Hosting',
      priceFrom: '32.340 ₫/tháng',
      bullets: ['Ổ cứng SSD NVMe siêu tốc', 'Băng thông không giới hạn · SSL miễn phí']
    },
    {
      id: 'email',
      icon: Mail,
      title: 'Email Doanh Nghiệp',
      priceFrom: '32.340 ₫/tháng',
      bullets: ['Email @tencongty.vn uy tín', 'IP sạch vào Inbox > 99% · Chống spam']
    },
    {
      id: 'vps',
      icon: Cpu,
      title: 'Cloud VPS',
      priceFrom: '83.930 ₫/tháng',
      bullets: ['Toàn quyền Root · IPv4 riêng', 'Hỗ trợ cài sẵn Docker / aaPanel / SSL']
    }
  ];

  const getWhoisRows = (data: Record<string, unknown>) => {
    const labelMap: Record<string, string> = {
      domain: 'Tên miền',
      domainName: 'Tên miền',
      registrar: 'Nhà đăng ký',
      registrantName: 'Chủ sở hữu',
      registrant: 'Chủ sở hữu',
      creationDate: 'Ngày đăng ký',
      createdDate: 'Ngày đăng ký',
      expirationDate: 'Ngày hết hạn',
      expiredDate: 'Ngày hết hạn',
      status: 'Trạng thái',
      nameServers: 'DNS Servers',
      nameServer: 'DNS Servers',
      dns: 'DNS Servers'
    };
    return Object.entries(data)
      .filter(([, v]) => v !== null && v !== undefined && v !== '' && !(Array.isArray(v) && v.length === 0))
      .slice(0, 12)
      .map(([k, v]) => ({
        label: labelMap[k] || k,
        value: Array.isArray(v) ? v.map(String).join(', ') : typeof v === 'object' ? JSON.stringify(v) : String(v)
      }));
  };

  return (
    <div className="bg-[#FAFAFA] min-h-screen">
      {/* Dark Architectural Hero + Real-Time Domain Search */}
      <section className="bg-[#111111] text-white py-14 lg:py-20 border-b border-zinc-800">
        <div className="max-w-7xl mx-auto px-6">
          <button
            type="button"
            onClick={onBackToStudio}
            className="inline-flex items-center gap-2 text-xs font-display font-bold uppercase tracking-wider text-zinc-400 hover:text-white mb-8 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#E31E24]" />
            <span>Quay Lại Trang Chủ Hồng Sơn Studio</span>
          </button>

          <div className="max-w-3xl space-y-4 mb-10">
            <div className="flex items-center gap-2.5 text-xs font-display font-bold uppercase tracking-wider text-[#E31E24]">
              <span className="w-1 h-5 bg-[#E31E24] inline-block" />
              <span>HẠ TẦNG SỐ HỒNG SƠN STUDIO · ĐẠI LÝ CHÍNH THỨC INET</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-extrabold tracking-tight uppercase leading-[1.1]">
              TÊN MIỀN, HOSTING, EMAIL &amp; <span className="text-[#E31E24]">CLOUD VPS</span>
            </h1>

            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
              Khẳng định thương hiệu số bền vững trên nền tảng hạ tầng chuẩn Tier III. Tra cứu tên miền theo thời gian thực, kích hoạt nhanh và nhận hỗ trợ kỹ thuật trực tiếp 24/7 từ đội ngũ Hồng Sơn Studio.
            </p>
          </div>

          {/* Search Card */}
          <div className="bg-zinc-900/90 border border-zinc-800 rounded-xl p-5 sm:p-7 space-y-5">
            <form onSubmit={handleDomainSearch} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-400 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={domainInput}
                  onChange={(e) => setDomainInput(e.target.value)}
                  placeholder="Nhập tên miền thương hiệu của bạn (VD: thuonghieucuaban)..."
                  aria-label="Nhập tên miền cần kiểm tra"
                  className="w-full bg-[#111111] border border-zinc-700 rounded-lg pl-11 pr-4 py-3.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#E31E24]"
                />
              </div>

              <button
                type="submit"
                disabled={isChecking}
                className="px-7 py-3.5 text-xs font-display font-bold uppercase tracking-wider text-white bg-[#E31E24] hover:bg-[#c8181e] disabled:opacity-60 rounded-lg transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                {isChecking ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang Kiểm Tra...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-4 h-4" />
                    <span>Kiểm Tra Tên Miền</span>
                  </>
                )}
              </button>
            </form>

            {/* Popular TLD Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-zinc-400 mr-1">Đuôi phổ biến:</span>
              {POPULAR_TLDS.map((tld) => (
                <button
                  key={tld}
                  type="button"
                  onClick={() => handleTldClick(tld)}
                  className={`px-3 py-1 text-xs font-mono font-semibold rounded border transition-colors ${
                    selectedTld === tld
                      ? 'bg-[#E31E24] border-[#E31E24] text-white'
                      : 'bg-[#111111] border-zinc-700 text-zinc-300 hover:border-zinc-500'
                  }`}
                >
                  {tld}
                </button>
              ))}
            </div>

            {domainError && (
              <div className="p-3.5 rounded-lg bg-red-950/50 border border-red-800/70 text-xs text-red-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#E31E24] shrink-0" />
                <span>{domainError}</span>
              </div>
            )}

            {/* Real-time Results */}
            {results.length > 0 && (
              <div className="pt-3 border-t border-zinc-800 space-y-3">
                <div className="text-xs font-display font-bold uppercase tracking-wider text-zinc-400">
                  Kết quả kiểm tra trực tiếp từ hệ thống iNET ({results.length} tên miền)
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {results.map((item) => (
                    <div
                      key={item.domain}
                      className={`p-4 rounded-lg border flex items-center justify-between gap-3 ${
                        item.available
                          ? 'bg-emerald-950/25 border-emerald-800/60'
                          : 'bg-[#111111] border-zinc-800'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-sm font-mono font-bold text-white truncate">
                          {item.domain}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-xs">
                          {item.available ? (
                            <>
                              <span className="inline-flex items-center gap-1 text-emerald-400 font-semibold">
                                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                <span>Chưa đăng ký</span>
                              </span>
                              {item.priceVnd && (
                                <span className="font-mono font-bold text-white tabular-nums">
                                  {formatVnd(item.priceVnd)}/năm
                                </span>
                              )}
                              {item.originalPriceVnd && item.priceVnd && item.originalPriceVnd > item.priceVnd && (
                                <span className="font-mono text-zinc-500 line-through tabular-nums text-[11px]">
                                  {formatVnd(item.originalPriceVnd)}
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-zinc-400">
                              <XCircle className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                              <span>Đã có chủ</span>
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="shrink-0">
                        {item.available ? (
                          <button
                            type="button"
                            onClick={() => openDomainOrderModal(item)}
                            className="px-4 py-2 text-xs font-display font-bold uppercase tracking-wider bg-[#E31E24] hover:bg-[#c8181e] text-white rounded transition-colors"
                          >
                            Đăng Ký Ngay
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenWhois(item.domain)}
                            className="px-3.5 py-2 text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded transition-colors inline-flex items-center gap-1.5"
                          >
                            <Info className="w-3.5 h-3.5" />
                            <span>Xem WHOIS</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* 3 Quick Service Pillars */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-8">
            {categoryCards.map((card) => {
              const Icon = card.icon;
              const isSelected = activeCategory === card.id;
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(card.id);
                    document.getElementById('digital-pricing')?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className={`text-left p-6 rounded-xl border transition-all ${
                    isSelected
                      ? 'bg-zinc-900 border-[#E31E24] ring-1 ring-[#E31E24]'
                      : 'bg-zinc-900/60 border-zinc-800 hover:border-zinc-600'
                  }`}
                >
                  <div className="flex items-center justify-between gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-[#E31E24]/15 text-[#E31E24] flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="px-2.5 py-1 bg-[#E31E24] text-white text-[11px] font-mono font-bold rounded">
                      Từ {card.priceFrom}
                    </span>
                  </div>
                  <h3 className="text-base font-display font-bold text-white mb-2">{card.title}</h3>
                  <ul className="space-y-1 text-xs text-zinc-400">
                    {card.bullets.map((b, i) => (
                      <li key={i} className="flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#E31E24] shrink-0" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="digital-pricing" className="py-16 lg:py-24 bg-[#FAFAFA] border-b border-zinc-200">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <div className="flex items-center gap-3 mb-2">
                <span className="w-1 h-7 bg-[#E31E24] inline-block" />
                <h2 className="text-2xl sm:text-3xl lg:text-4xl font-display font-extrabold text-[#111111] tracking-tight uppercase">
                  BẢNG GIÁ HẠ TẦNG SỐ
                </h2>
              </div>
              <p className="text-sm text-zinc-600 pl-4 max-w-2xl">
                Triển khai trên hệ thống máy chủ tốc độ cao iNET, cài đặt sẵn SSL &amp; bảo mật bởi đội ngũ kỹ sư Hồng Sơn Studio.
              </p>
            </div>

            {/* Billing Cycle Switch */}
            <div className="inline-flex items-center p-1 bg-white border border-zinc-200 rounded-lg self-start">
              <button
                type="button"
                onClick={() => setBillingMonths(12)}
                className={`px-4 py-2 text-xs font-display font-bold rounded-md transition-colors ${
                  billingMonths === 12 ? 'bg-[#111111] text-white' : 'text-zinc-600 hover:text-[#111111]'
                }`}
              >
                12 Tháng
              </button>
              <button
                type="button"
                onClick={() => setBillingMonths(24)}
                className={`px-4 py-2 text-xs font-display font-bold rounded-md transition-colors flex items-center gap-1.5 ${
                  billingMonths === 24 ? 'bg-[#E31E24] text-white' : 'text-zinc-600 hover:text-[#111111]'
                }`}
              >
                <span>24 Tháng</span>
                <span className={`text-[10px] px-1.5 py-0.5 rounded ${billingMonths === 24 ? 'bg-white/20 text-white' : 'bg-red-50 text-[#E31E24]'}`}>
                  -10%
                </span>
              </button>
            </div>
          </div>

          {/* Category Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 border-b border-zinc-200">
            {[
              { id: 'hosting' as const, label: 'Cloud Hosting', icon: Server },
              { id: 'email' as const, label: 'Email Doanh Nghiệp', icon: Mail },
              { id: 'vps' as const, label: 'Cloud VPS', icon: Cpu }
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveCategory(tab.id)}
                  className={`px-5 py-2.5 text-xs font-display font-bold uppercase tracking-wider rounded transition-colors inline-flex items-center gap-2 whitespace-nowrap ${
                    activeCategory === tab.id
                      ? 'bg-[#E31E24] text-white'
                      : 'bg-white border border-zinc-200 text-zinc-700 hover:border-[#111111]'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Plans Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {filteredPlans.map((plan) => {
              const monthlyEffective =
                billingMonths === 24 ? Math.round(plan.priceMonthlyVnd * 0.9) : plan.priceMonthlyVnd;
              const cycleTotal = monthlyEffective * billingMonths;

              return (
                <div
                  key={plan.id}
                  className={`rounded-xl p-7 flex flex-col justify-between transition-all ${
                    plan.popular
                      ? 'bg-[#111111] text-white border-2 border-[#E31E24] shadow-xl'
                      : 'bg-white text-[#111111] border border-zinc-200 hover:border-zinc-400'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <span className="text-[11px] font-display font-bold uppercase tracking-wider text-[#E31E24]">
                        {plan.category === 'hosting'
                          ? 'Cloud Hosting'
                          : plan.category === 'email'
                          ? 'Email Doanh Nghiệp'
                          : 'Cloud VPS'}
                      </span>
                      {plan.popular && (
                        <span className="text-[10px] font-display font-bold uppercase text-white bg-[#E31E24] px-2.5 py-0.5 rounded-sm">
                          Khuyên Dùng
                        </span>
                      )}
                    </div>

                    <h3 className={`text-lg font-display font-extrabold mb-2 ${plan.popular ? 'text-white' : 'text-[#111111]'}`}>
                      {plan.name}
                    </h3>
                    <p className={`text-xs mb-5 leading-relaxed ${plan.popular ? 'text-zinc-400' : 'text-zinc-600'}`}>
                      {plan.tagline}
                    </p>

                    <div className={`py-4 border-y mb-5 ${plan.popular ? 'border-zinc-800' : 'border-zinc-200'}`}>
                      <div className="flex items-baseline gap-1.5">
                        <span className={`text-2xl sm:text-3xl font-display font-extrabold font-mono tabular-nums ${plan.popular ? 'text-white' : 'text-[#111111]'}`}>
                          {formatVnd(monthlyEffective)}
                        </span>
                        <span className={`text-xs ${plan.popular ? 'text-zinc-400' : 'text-zinc-500'}`}>/tháng</span>
                      </div>
                      <div className={`text-[11px] mt-1 font-mono ${plan.popular ? 'text-zinc-400' : 'text-zinc-500'}`}>
                        Thanh toán {billingMonths} tháng: <strong className={plan.popular ? 'text-white' : 'text-[#111111]'}>{formatVnd(cycleTotal)}</strong>
                      </div>
                    </div>

                    {/* Specs Table */}
                    <div className="space-y-2 mb-5">
                      {plan.specs.map((spec, idx) => (
                        <div
                          key={idx}
                          className={`flex justify-between text-xs py-1.5 border-b ${
                            plan.popular ? 'border-zinc-800/80' : 'border-zinc-100'
                          }`}
                        >
                          <span className={plan.popular ? 'text-zinc-400' : 'text-zinc-500'}>{spec.label}</span>
                          <span className={`font-semibold text-right ${plan.popular ? 'text-white' : 'text-[#111111]'}`}>
                            {spec.value}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Features */}
                    <ul className="space-y-2 text-xs mb-7">
                      {plan.features.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-[#E31E24] shrink-0 mt-0.5" />
                          <span className={plan.popular ? 'text-zinc-300' : 'text-zinc-600'}>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={() => openPlanOrderModal(plan)}
                    className={`w-full py-3.5 text-xs font-display font-bold uppercase tracking-wider rounded transition-colors ${
                      plan.popular
                        ? 'bg-[#E31E24] hover:bg-[#c8181e] text-white'
                        : 'bg-[#111111] hover:bg-[#E31E24] text-white'
                    }`}
                  >
                    Đăng Ký Gói Này
                  </button>
                </div>
              );
            })}
          </div>

          {/* Trust & Support Bar */}
          <div className="mt-12 p-6 rounded-xl bg-white border border-zinc-200 grid grid-cols-1 md:grid-cols-3 gap-6 text-xs text-zinc-600">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#E31E24] shrink-0 mt-0.5" />
              <div>
                <div className="font-display font-bold text-[#111111] mb-0.5">Đại Lý Chính Thức iNET · Hóa Đơn VAT</div>
                <p>Xuất hóa đơn VAT điện tử đầy đủ theo MST {STUDIO_CONTACT.mst}, đảm bảo quyền sở hữu tên miền 100% cho khách hàng.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Zap className="w-5 h-5 text-[#E31E24] shrink-0 mt-0.5" />
              <div>
                <div className="font-display font-bold text-[#111111] mb-0.5">Kích Hoạt Nhanh &amp; Cài Đặt Trọn Gói</div>
                <p>Miễn phí trỏ DNS, cài SSL HTTPS, cấu hình Email doanh nghiệp và chuyển dữ liệu từ nhà cung cấp cũ.</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Headphones className="w-5 h-5 text-[#E31E24] shrink-0 mt-0.5" />
              <div>
                <div className="font-display font-bold text-[#111111] mb-0.5">Hỗ Trợ Kỹ Thuật Trực Tiếp 24/7</div>
                <p>Liên hệ nhanh qua Hotline/Zalo {STUDIO_CONTACT.phones.join(' - ')} hoặc trực tiếp tại Cần Thơ &amp; An Giang.</p>
              </div>
            </div>
          </div>

          {/* Subtle legacy portal link for existing customers */}
          <div className="mt-8 text-center text-xs text-zinc-500">
            Khách hàng cũ cần truy cập cổng quản lý gia hạn iNET truyền thống?{' '}
            <a
              href={STUDIO_CONTACT.customerPortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-700 hover:text-[#E31E24] font-semibold inline-flex items-center gap-1 underline"
            >
              <span>Mở cổng iNET cũ</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>
      </section>

      {/* On-page Order Modal */}
      {pendingOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#111111]/85 backdrop-blur-sm overflow-y-auto"
          onClick={(e) => {
            if (e.target === e.currentTarget) setPendingOrder(null);
          }}
        >
          <div className="w-full max-w-lg bg-white border border-zinc-200 rounded-xl overflow-hidden shadow-2xl my-auto">
            <div className="flex items-center justify-between px-6 py-4 bg-[#111111] text-white">
              <div className="flex items-center gap-2.5">
                <span className="w-2 h-2 bg-[#E31E24] inline-block" />
                <span className="text-sm font-display font-bold uppercase tracking-wide">
                  Đăng Ký Dịch Vụ Số
                </span>
              </div>
              <button
                onClick={() => setPendingOrder(null)}
                className="p-1 text-zinc-400 hover:text-white rounded"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {completedOrder ? (
              <div className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
                <div className="text-center pb-3 border-b border-zinc-200">
                  <div className="w-11 h-11 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-2.5">
                    <Check className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-display font-bold text-[#111111]">
                    Đã Ghi Nhận Đơn Đăng Ký!
                  </h3>
                  <div className="inline-block mt-1.5 px-3.5 py-1 bg-[#111111] text-white rounded font-mono font-bold text-xs tracking-wider">
                    {completedOrder.id}
                  </div>
                </div>

                {/* VietQR Instant Payment Card */}
                {(() => {
                  const qrUrl = getVietQrImageUrl(completedOrder);
                  if (!qrUrl || !paymentConfig) return null;
                  return (
                    <div className="p-4 rounded-xl bg-[#FAFAFA] border border-zinc-200 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 text-xs font-display font-bold text-[#111111] uppercase">
                          <QrCode className="w-4 h-4 text-[#E31E24]" />
                          <span>Quét VietQR Thanh Toán Nhanh</span>
                        </div>
                        <a
                          href={qrUrl}
                          download={`VietQR_${completedOrder.id}.png`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-semibold text-zinc-600 hover:text-[#E31E24] inline-flex items-center gap-1"
                        >
                          <Download className="w-3.5 h-3.5" />
                          <span>Tải QR</span>
                        </a>
                      </div>

                      <div className="bg-white p-3 rounded-lg border border-zinc-200 flex justify-center">
                        <img
                          src={qrUrl}
                          alt={`Mã VietQR thanh toán đơn ${completedOrder.id}`}
                          className="w-52 h-auto object-contain"
                        />
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <div className="flex items-center justify-between gap-2 py-1 border-b border-zinc-200/70">
                          <span className="text-zinc-500">Ngân hàng:</span>
                          <span className="font-bold text-[#111111]">
                            {paymentConfig.bankId}
                            {paymentConfig.accountName ? ` · ${paymentConfig.accountName}` : ''}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 py-1 border-b border-zinc-200/70">
                          <span className="text-zinc-500">Số tài khoản:</span>
                          <button
                            type="button"
                            onClick={() => handleCopyText('acc', paymentConfig.accountNo)}
                            className="font-mono font-bold text-[#111111] hover:text-[#E31E24] inline-flex items-center gap-1.5"
                          >
                            <span>{paymentConfig.accountNo}</span>
                            <Copy className="w-3.5 h-3.5" />
                            {copiedField === 'acc' && <span className="text-[10px] text-emerald-600">Đã copy</span>}
                          </button>
                        </div>
                        <div className="flex items-center justify-between gap-2 py-1 border-b border-zinc-200/70">
                          <span className="text-zinc-500">Nội dung CK:</span>
                          <button
                            type="button"
                            onClick={() => handleCopyText('memo', completedOrder.id)}
                            className="font-mono font-bold text-[#E31E24] hover:underline inline-flex items-center gap-1.5"
                          >
                            <span>{completedOrder.id}</span>
                            <Copy className="w-3.5 h-3.5" />
                            {copiedField === 'memo' && <span className="text-[10px] text-emerald-600">Đã copy</span>}
                          </button>
                        </div>
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="font-bold text-[#111111]">Số tiền:</span>
                          <span className="font-mono font-extrabold text-base text-[#E31E24] tabular-nums">
                            {formatVnd(completedOrder.totalPriceVnd)}
                          </span>
                        </div>
                      </div>

                      {paymentClaimed ? (
                        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2 font-medium">
                          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                          <span>Đã báo chuyển khoản! Kỹ thuật viên đang kiểm tra và sẽ kích hoạt ngay cho bạn.</span>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={handleClaimPayment}
                          disabled={claimingPayment}
                          className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white text-xs font-display font-bold uppercase tracking-wider rounded transition-colors flex items-center justify-center gap-2"
                        >
                          {claimingPayment ? (
                            <>
                              <Loader2 className="w-4 h-4 animate-spin" />
                              <span>Đang Gửi Xác Nhận...</span>
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-4 h-4" />
                              <span>Tôi Đã Chuyển Khoản</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  );
                })()}

                <div className="space-y-1.5 text-xs">
                  <div className="flex justify-between py-1 border-b border-zinc-100">
                    <span className="text-zinc-500">Dịch vụ:</span>
                    <span className="font-semibold text-[#111111] text-right">{completedOrder.packageName}</span>
                  </div>
                  <div className="flex justify-between py-1 border-b border-zinc-100">
                    <span className="text-zinc-500">Khách hàng:</span>
                    <span className="font-semibold text-[#111111]">{completedOrder.clientName} · {completedOrder.phone}</span>
                  </div>
                  {!getVietQrImageUrl(completedOrder) && completedOrder.totalPriceVnd > 0 && (
                    <div className="flex justify-between py-1.5">
                      <span className="font-bold text-[#111111]">Tổng dự kiến:</span>
                      <span className="font-mono font-extrabold text-base text-[#E31E24]">
                        {formatVnd(completedOrder.totalPriceVnd)}
                      </span>
                    </div>
                  )}
                </div>

                {!getVietQrImageUrl(completedOrder) && (
                  <p className="text-xs text-zinc-600 bg-[#FAFAFA] p-3.5 rounded border border-zinc-200 leading-relaxed">
                    Kỹ thuật viên Hồng Sơn Studio sẽ liên hệ qua Zalo/Hotline trong vòng <strong>15 phút</strong> để xác nhận thông tin đăng ký và kích hoạt dịch vụ ngay cho bạn.
                  </p>
                )}

                <button
                  type="button"
                  onClick={() => setPendingOrder(null)}
                  className="w-full py-2.5 bg-[#111111] hover:bg-[#E31E24] text-white text-xs font-display font-bold uppercase tracking-wider rounded transition-colors"
                >
                  Đóng Cửa Sổ
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmitOrder} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
                {/* Summary banner */}
                <div className="p-4 rounded-lg bg-[#FAFAFA] border border-zinc-200 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-display font-bold text-[#111111]">{pendingOrder.title}</div>
                    <div className="text-[11px] text-zinc-500 mt-0.5">{pendingOrder.subtitle}</div>
                  </div>
                  {pendingOrder.totalPriceVnd > 0 && (
                    <div className="text-right shrink-0">
                      <div className="text-base font-display font-extrabold font-mono text-[#E31E24] tabular-nums">
                        {formatVnd(pendingOrder.totalPriceVnd)}
                      </div>
                    </div>
                  )}
                </div>

                {orderError && (
                  <div className="p-3 rounded bg-red-50 border border-red-200 text-xs text-[#E31E24] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{orderError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1">Họ và tên *</label>
                    <input
                      type="text"
                      required
                      value={clientName}
                      onChange={(e) => setClientName(e.target.value)}
                      placeholder="VD: Nguyễn Văn A"
                      className="w-full bg-white border border-zinc-300 rounded px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1">Số điện thoại / Zalo *</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="VD: 0907 246 576"
                      className="w-full bg-white border border-zinc-300 rounded px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1">Email nhận thông tin *</label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="VD: contact@company.vn"
                      className="w-full bg-white border border-zinc-300 rounded px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1">Công ty / Cá nhân</label>
                    <input
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="VD: Công ty TNHH ABC"
                      className="w-full bg-white border border-zinc-300 rounded px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                    />
                  </div>
                </div>

                {isVnDomainOrder && (
                  <div className="p-3.5 rounded-lg bg-[#FAFAFA] border border-zinc-200 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-display font-bold uppercase tracking-wider text-[#111111]">
                        Thông tin chủ thể tên miền .VN
                      </span>
                      <div className="inline-flex rounded border border-zinc-300 bg-white overflow-hidden text-[11px]">
                        <button
                          type="button"
                          onClick={() => setRegistrantType('individual')}
                          className={`px-2.5 py-1 font-semibold ${
                            registrantType === 'individual' ? 'bg-[#111111] text-white' : 'text-zinc-600'
                          }`}
                        >
                          Cá nhân
                        </button>
                        <button
                          type="button"
                          onClick={() => setRegistrantType('organization')}
                          className={`px-2.5 py-1 font-semibold ${
                            registrantType === 'organization' ? 'bg-[#111111] text-white' : 'text-zinc-600'
                          }`}
                        >
                          Tổ chức
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#111111] mb-1">
                          {registrantType === 'organization' ? 'Mã số thuế *' : 'Số CCCD / CMND *'}
                        </label>
                        <input
                          type="text"
                          required
                          value={registrantIdNumber}
                          onChange={(e) => setRegistrantIdNumber(e.target.value)}
                          placeholder={registrantType === 'organization' ? 'VD: 1602163557' : 'VD: 092099001234'}
                          className="w-full bg-white border border-zinc-300 rounded px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                        />
                      </div>

                      {registrantType === 'individual' ? (
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-xs font-semibold text-[#111111] mb-1">Ngày sinh</label>
                            <input
                              type="date"
                              value={registrantBirthDate}
                              onChange={(e) => setRegistrantBirthDate(e.target.value)}
                              className="w-full bg-white border border-zinc-300 rounded px-2 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-semibold text-[#111111] mb-1">Giới tính</label>
                            <select
                              value={registrantGender}
                              onChange={(e) => setRegistrantGender(e.target.value === 'F' ? 'F' : 'M')}
                              className="w-full bg-white border border-zinc-300 rounded px-2 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                            >
                              <option value="M">Nam</option>
                              <option value="F">Nữ</option>
                            </select>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <label className="block text-xs font-semibold text-[#111111] mb-1">Tỉnh / Thành phố</label>
                          <input
                            type="text"
                            value={registrantCity}
                            onChange={(e) => setRegistrantCity(e.target.value)}
                            placeholder="VD: Cần Thơ"
                            className="w-full bg-white border border-zinc-300 rounded px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                          />
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div className={registrantType === 'individual' ? 'sm:col-span-2' : 'sm:col-span-3'}>
                        <label className="block text-xs font-semibold text-[#111111] mb-1">Địa chỉ chủ thể *</label>
                        <input
                          type="text"
                          required
                          value={registrantAddress}
                          onChange={(e) => setRegistrantAddress(e.target.value)}
                          placeholder="VD: 162 Phạm Ngũ Lão, Ninh Kiều"
                          className="w-full bg-white border border-zinc-300 rounded px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                        />
                      </div>
                      {registrantType === 'individual' && (
                        <div>
                          <label className="block text-xs font-semibold text-[#111111] mb-1">Tỉnh / TP</label>
                          <input
                            type="text"
                            value={registrantCity}
                            onChange={(e) => setRegistrantCity(e.target.value)}
                            placeholder="Cần Thơ"
                            className="w-full bg-white border border-zinc-300 rounded px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                          />
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {pendingOrder.serviceType !== 'domain' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#111111] mb-1">
                      Tên miền gắn kèm (nếu đã có)
                    </label>
                    <input
                      type="text"
                      value={attachedDomain}
                      onChange={(e) => setAttachedDomain(e.target.value)}
                      placeholder="VD: tencongty.vn"
                      className="w-full bg-white border border-zinc-300 rounded px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1">Ghi chú thêm</label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="VD: Cần xuất hóa đơn VAT, cần hỗ trợ chuyển website cũ..."
                    className="w-full bg-white border border-zinc-300 rounded px-3 py-2 text-xs text-[#111111] focus:outline-none focus:border-[#E31E24] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={orderSubmitting}
                  className="w-full py-3 bg-[#E31E24] hover:bg-[#c8181e] disabled:opacity-60 text-white text-xs font-display font-bold uppercase tracking-wider rounded transition-colors"
                >
                  {orderSubmitting ? 'Đang Gửi Đơn...' : 'Xác Nhận Đăng Ký Ngay'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* WHOIS Modal */}
      {whoisDomain && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          onClick={(e) => {
            if (e.target === e.currentTarget) setWhoisDomain(null);
          }}
        >
          <div className="w-full max-w-lg bg-[#111111] border border-zinc-800 rounded-xl overflow-hidden shadow-2xl">
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-800">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#E31E24]" />
                <span className="text-sm font-display font-bold text-white uppercase">
                  Thông Tin WHOIS: <span className="font-mono text-[#E31E24]">{whoisDomain}</span>
                </span>
              </div>
              <button
                onClick={() => setWhoisDomain(null)}
                className="p-1 text-zinc-400 hover:text-white rounded"
                aria-label="Đóng"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 max-h-[70vh] overflow-y-auto text-xs">
              {whoisLoading ? (
                <div className="py-10 flex items-center justify-center gap-2 text-zinc-400">
                  <Loader2 className="w-5 h-5 animate-spin text-[#E31E24]" />
                  <span>Đang tra cứu dữ liệu WHOIS từ iNET...</span>
                </div>
              ) : whoisError ? (
                <div className="p-4 rounded bg-red-950/50 border border-red-800/70 text-red-200 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-[#E31E24] shrink-0" />
                  <span>{whoisError}</span>
                </div>
              ) : whoisData ? (
                <div className="space-y-2">
                  {getWhoisRows(whoisData).map((row) => (
                    <div key={row.label} className="flex justify-between gap-4 py-2 border-b border-zinc-800">
                      <span className="text-zinc-400 shrink-0">{row.label}:</span>
                      <span className="text-white font-mono text-right break-all">{row.value}</span>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState, useEffect } from 'react';
import {
  Globe,
  Search,
  ExternalLink,
  ShieldCheck,
  Server,
  Mail,
  CheckCircle2,
  XCircle,
  Loader2,
  Info,
  X,
  AlertCircle
} from 'lucide-react';
import { STUDIO_CONTACT } from '../data/mockData';
import { formatVnd } from '../utils/format';

const POPULAR_TLDS = ['.vn', '.com', '.com.vn', '.net', '.org', '.studio'];

interface DomainCheckResult {
  domain: string;
  available: boolean;
  status: 'available' | 'unavailable' | 'unknown';
  priceVnd?: number;
  originalPriceVnd?: number;
}

interface DomainLookupProps {
  onBookWithDomain?: (domain: string) => void;
  onOrderDomain?: (domain: string, priceVnd?: number) => void;
  onOpenDigitalServices?: () => void;
}

export const DomainLookup: React.FC<DomainLookupProps> = ({
  onBookWithDomain,
  onOrderDomain,
  onOpenDigitalServices
}) => {
  const [domainInput, setDomainInput] = useState<string>('');
  const [selectedTld, setSelectedTld] = useState<string>('.vn');
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [results, setResults] = useState<DomainCheckResult[]>([]);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const [whoisDomain, setWhoisDomain] = useState<string | null>(null);
  const [whoisLoading, setWhoisLoading] = useState<boolean>(false);
  const [whoisData, setWhoisData] = useState<Record<string, unknown> | null>(null);
  const [whoisError, setWhoisError] = useState<string>('');

  useEffect(() => {
    if (!whoisDomain) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setWhoisDomain(null);
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [whoisDomain]);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = domainInput.trim();
    if (!trimmed) {
      setErrorMsg('Vui lòng nhập tên miền bạn muốn kiểm tra (VD: hongsonstudio hoặc hongsonstudio.vn).');
      return;
    }

    setErrorMsg('');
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
        setErrorMsg(json.message || 'Không thể kiểm tra tên miền lúc này. Bạn có thể kiểm tra trực tiếp tại Cổng Khách Hàng.');
      }
    } catch {
      setResults([]);
      setErrorMsg('Lỗi kết nối máy chủ. Vui lòng thử lại hoặc tra cứu trực tiếp tại Cổng Khách Hàng.');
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
        setWhoisError(json.message || 'Không lấy được thông tin WHOIS cho tên miền này.');
      }
    } catch {
      setWhoisError('Lỗi kết nối khi tra cứu WHOIS.');
    } finally {
      setWhoisLoading(false);
    }
  };

  const formatWhoisValue = (val: unknown): string => {
    if (val === null || val === undefined || val === '') return '—';
    if (Array.isArray(val)) return val.map(String).join(', ');
    if (typeof val === 'object') return JSON.stringify(val);
    return String(val);
  };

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
        value: formatWhoisValue(v)
      }));
  };

  return (
    <section id="domain-services" className="py-14 lg:py-20 bg-[#111111] text-white border-b border-zinc-800">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left copy */}
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-2.5">
              <span className="w-1 h-6 bg-[#E31E24] inline-block" />
              <span className="text-xs font-display font-bold uppercase tracking-wider text-[#E31E24]">
                DỊCH VỤ SỐ &amp; HẠ TẦNG ĐẠI LÝ INET
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-display font-extrabold text-white tracking-tight uppercase leading-tight">
              TRA CỨU TÊN MIỀN &amp; CỔNG KHÁCH HÀNG
            </h2>

            <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
              Kiểm tra trực tiếp tình trạng tên miền Việt Nam &amp; quốc tế theo thời gian thực qua hệ thống iNET, xem WHOIS và đăng ký nhanh kèm Hosting, Email doanh nghiệp &amp; SSL.
            </p>

            <div className="grid grid-cols-3 gap-3 pt-2 text-[11px] text-zinc-300">
              <div className="flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 text-[#E31E24] shrink-0" />
                <span>Tên miền .VN / .COM</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Server className="w-3.5 h-3.5 text-[#E31E24] shrink-0" />
                <span>Cloud Hosting</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[#E31E24] shrink-0" />
                <span>Email &amp; SSL</span>
              </div>
            </div>
          </div>

          {/* Right search box + live results */}
          <div className="lg:col-span-7 bg-zinc-900/90 border border-zinc-800 rounded-xl p-5 sm:p-6 space-y-4">
            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={domainInput}
                  onChange={(e) => setDomainInput(e.target.value)}
                  placeholder="Nhập tên miền cần tra cứu (VD: thuonghieucuaban)..."
                  aria-label="Nhập tên miền cần tra cứu"
                  className="w-full bg-[#111111] border border-zinc-700 rounded pl-10 pr-4 py-3 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#E31E24]"
                />
              </div>

              <button
                type="submit"
                disabled={isChecking}
                className="px-6 py-3 text-xs font-display font-bold uppercase tracking-wider text-white bg-[#E31E24] hover:bg-[#c8181e] disabled:opacity-60 rounded transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
              >
                {isChecking ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Đang Kiểm Tra...</span>
                  </>
                ) : (
                  <>
                    <Search className="w-3.5 h-3.5" />
                    <span>Kiểm Tra Ngay</span>
                  </>
                )}
              </button>
            </form>

            {/* Quick TLD pills */}
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] text-zinc-400 mr-1">Đuôi ưu tiên:</span>
              {POPULAR_TLDS.map((tld) => (
                <button
                  key={tld}
                  type="button"
                  onClick={() => handleTldClick(tld)}
                  className={`px-2.5 py-1 text-[11px] font-mono font-semibold rounded border transition-colors ${
                    selectedTld === tld
                      ? 'bg-[#E31E24] border-[#E31E24] text-white'
                      : 'bg-[#111111] border-zinc-700 text-zinc-300 hover:border-zinc-500'
                  }`}
                >
                  {tld}
                </button>
              ))}
            </div>

            {/* Error state */}
            {errorMsg && (
              <div className="p-3 rounded bg-red-950/50 border border-red-800/70 text-xs text-red-200 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[#E31E24] shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Live check results */}
            {results.length > 0 && (
              <div className="space-y-2 pt-2">
                <div className="text-[11px] font-display font-bold uppercase tracking-wider text-zinc-400">
                  Kết quả kiểm tra trực tiếp từ iNET ({results.length} đuôi tên miền)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {results.map((item) => (
                    <div
                      key={item.domain}
                      className={`p-3 rounded-lg border flex items-center justify-between gap-2 ${
                        item.available
                          ? 'bg-emerald-950/25 border-emerald-800/60'
                          : 'bg-[#111111] border-zinc-800'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="text-xs sm:text-sm font-mono font-bold text-white truncate">
                          {item.domain}
                        </div>
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-0.5 text-[11px]">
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
                                <span className="font-mono text-zinc-500 line-through tabular-nums text-[10px]">
                                  {formatVnd(item.originalPriceVnd)}
                                </span>
                              )}
                            </>
                          ) : item.status === 'unavailable' ? (
                            <>
                              <XCircle className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                              <span className="text-zinc-400">Đã có chủ</span>
                            </>
                          ) : (
                            <span className="text-amber-400">Chưa xác định</span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {item.available ? (
                          <>
                            {onBookWithDomain && (
                              <button
                                type="button"
                                onClick={() => onBookWithDomain(item.domain)}
                                className="px-2.5 py-1.5 text-[11px] font-display font-bold uppercase bg-zinc-800 hover:bg-zinc-700 text-white rounded transition-colors"
                              >
                                Kèm Web
                              </button>
                            )}
                            {onOrderDomain ? (
                              <button
                                type="button"
                                onClick={() => onOrderDomain(item.domain, item.priceVnd)}
                                className="px-2.5 py-1.5 text-[11px] font-display font-bold uppercase bg-[#E31E24] hover:bg-[#c8181e] text-white rounded transition-colors"
                              >
                                Đăng Ký
                              </button>
                            ) : (
                              <a
                                href={`${STUDIO_CONTACT.customerPortalUrl}?domain=${encodeURIComponent(item.domain)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-2.5 py-1.5 text-[11px] font-display font-bold uppercase bg-[#E31E24] hover:bg-[#c8181e] text-white rounded transition-colors inline-flex items-center gap-1"
                              >
                                <span>Đăng Ký</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            )}
                          </>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleOpenWhois(item.domain)}
                            className="px-2.5 py-1.5 text-[11px] font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 rounded transition-colors inline-flex items-center gap-1"
                          >
                            <Info className="w-3 h-3" />
                            <span>WHOIS</span>
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Direct Digital Services Page bar */}
            <div className="pt-3 border-t border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-zinc-400">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Xem đầy đủ bảng giá Cloud Hosting, Email Doanh Nghiệp &amp; Cloud VPS.</span>
              </div>

              <button
                type="button"
                onClick={onOpenDigitalServices}
                className="inline-flex items-center gap-1.5 text-xs font-display font-bold uppercase tracking-wider text-white hover:text-[#E31E24] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Mở Trang Dịch Vụ Số &rarr;</span>
              </button>
            </div>
          </div>
        </div>
      </div>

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
    </section>
  );
};

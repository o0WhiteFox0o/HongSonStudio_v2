import type { Project, ServicePackage, ServiceAddon, GearItem, ClientReview, Booking, DigitalServicePlan } from '../types/index.ts';

export const HERO_IMAGE = '/assets/images/hero_cinematic_production_1794411790665.jpg';
export const WEDDING_IMAGE = '/assets/images/wedding_cinematic_story_1794411791166.jpg';
export const CORPORATE_IMAGE = '/assets/images/corporate_gala_stage_1794411792875.jpg';
export const CONCERT_IMAGE = '/assets/images/music_concert_festival_1794411793325.jpg';
export const FASHION_IMAGE = '/assets/images/studio_concept_editorial_1794411793182.jpg';
export const BRAND_IMAGE = '/assets/images/brand_identity_showcase_1794929950090.jpg';
export const WEB_IMAGE = '/assets/images/digital_web_design_studio_1794929950780.jpg';

export const STUDIO_CONTACT = {
  brandName: 'Hồng Sơn Studio',
  brandNameUpper: 'HỒNG SƠN STUDIO',
  slogan: 'Sáng Tạo Để Khác Biệt',
  phones: ['0907 246 576', '0778 766 655'],
  email: 'Nhsonstudio@gmail.com',
  website: 'www.hongsonstudio.com',
  customerPortalUrl: 'https://services.hongsonstudio.com/customer',
  branches: [
    { city: 'Cần Thơ', address: '162 Phạm Ngũ Lão, Ninh Kiều, CT' },
    { city: 'An Giang', address: '212 Thục Phán, Long Xuyên, AG' }
  ],
  mst: '1602163557',
  fanpage: 'Hồng Sơn Studio'
};

export const COMMON_ADDONS: ServiceAddon[] = [
  {
    id: 'addon-drone',
    name: 'Ghi hình Flycam 4K Cinema (DJI Inspire / Mavic 3 Pro)',
    priceVnd: 3500000,
    unit: 'Buổi quay',
    description: 'Toàn cảnh công trình, dự án bất động sản hoặc sự kiện từ trên cao chuẩn điện ảnh 4K.'
  },
  {
    id: 'addon-sameday',
    name: 'Dựng Same-Day Highlight Reel (Giao trong 24h)',
    priceVnd: 4500000,
    unit: 'Dự án',
    description: 'Biên tập tại chỗ để phát sóng ngay trong tiệc hoặc truyền thông báo chí ngay trong đêm.'
  },
  {
    id: 'addon-brandbook',
    name: 'Bộ Quy Chuẩn Thương Hiệu (Brand Guidelines Full Edition)',
    priceVnd: 6000000,
    unit: 'Bộ tài liệu',
    description: 'Sổ tay quy chuẩn logo, hệ màu, typography, ấn phẩm văn phòng và quy định ứng dụng đa nền tảng.'
  },
  {
    id: 'addon-cms',
    name: 'Tích Hợp Hệ Thống Đặt Lịch & Quản Trị CMS Theo Yêu Cầu',
    priceVnd: 7500000,
    unit: 'Module',
    description: 'Xây dựng hệ thống đặt lịch hẹn, thanh toán trực tuyến và bảng điều khiển quản lý riêng cho doanh nghiệp.'
  },
  {
    id: 'addon-print',
    name: 'Gói Thiết Kế & In Ấn Bộ Ấn Phẩm Truyền Thông (Brochure / Catalogue)',
    priceVnd: 4200000,
    unit: 'Trọn bộ',
    description: 'Thiết kế layout tạp chí sắc nét, xuất file chế bản in chuẩn màu CMYK và hỗ trợ gia công cao cấp.'
  }
];

export const SERVICE_PACKAGES: ServicePackage[] = [
  {
    id: 'pkg-brand-identity',
    name: 'Thiết Kế Logo & Nhận Diện Thương Hiệu Toàn Diện',
    category: 'branding',
    priceVnd: 15000000,
    duration: '10 - 14 Ngày làm việc',
    crewSize: '3 Chuyên gia (Creative Director + Brand Designer + Strategist)',
    popular: true,
    summary: 'Kiến tạo dấu ấn thương hiệu độc bản, sắc sảo và nhất quán theo chuẩn mỹ thuật hiện đại cho doanh nghiệp.',
    features: [
      'Nghiên cứu thị trường & định vị tính cách thương hiệu',
      'Đề xuất 03 phương án Logo độc bản kèm thuyết minh ý nghĩa',
      'Thiết kế bộ văn phòng: Namecard, Phong bì, Kẹp file, Hóa đơn, QR Code',
      'Xây dựng bảng màu chuẩn 60-30-10 & hệ thống phông chữ ứng dụng'
    ],
    deliverables: [
      'Hồ sơ gốc Vector (.AI, .EPS, .SVG, .PDF, PNG trong suốt)',
      'Sổ tay Brand Guidelines bản PDF chuẩn in ấn',
      'Bộ Avatar, Cover Banner đồng bộ cho Fanpage & Website'
    ],
    availableAddons: COMMON_ADDONS
  },
  {
    id: 'pkg-event-tvc',
    name: 'Quay Phim Sự Kiện, TVC Quảng Cáo & Chụp Ảnh Doanh Nghiệp',
    category: 'production',
    priceVnd: 19500000,
    duration: '1 Ngày bấm máy + 5 ngày hậu kỳ',
    crewSize: '4 Nhân sự (Đạo diễn hình ảnh + 2 Quay phim + 1 Nhiếp ảnh)',
    popular: true,
    summary: 'Hiện thực hóa câu chuyện thương hiệu qua những khung hình điện ảnh 4K sắc nét và phóng sự ảnh cảm xúc.',
    features: [
      'Hệ thống máy quay Cinema 4K (Sony FX6 / FX3) & ống kính G-Master',
      'Thu âm hiện trường chuẩn 32-bit float chống nhiễu tuyệt đối',
      'Hệ thống ánh sáng studio di động Aputure chuẩn CRI 98+',
      'Chỉnh màu DaVinci Resolve Studio mang đậm dấu ấn thương hiệu'
    ],
    deliverables: [
      '01 Phim Recap / TVC Thương Hiệu 4K (3 - 5 phút)',
      '500 - 800 ảnh sự kiện / profile đã tinh chỉnh ánh sáng & màu sắc',
      '01 Teaser dọc 9:16 tối ưu cho TikTok / Reels / Shorts'
    ],
    availableAddons: COMMON_ADDONS
  },
  {
    id: 'pkg-website-tech',
    name: 'Thiết Kế Website Độc Quyền & Giải Pháp Công Nghệ Số',
    category: 'website',
    priceVnd: 24000000,
    duration: '14 - 21 Ngày làm việc',
    crewSize: '4 Nhân sự (UI/UX Lead + Full-stack Engineer + QA)',
    summary: 'Phát triển nền tảng website tốc độ cao, chuẩn UX/UI, tích hợp hệ thống đặt lịch và tối ưu chuyển đổi kinh tế.',
    features: [
      'Thiết kế UI/UX độc quyền theo bộ nhận diện thương hiệu riêng',
      'Tối ưu hiển thị hoàn hảo trên Desktop, Tablet và Mobile (Responsive)',
      'Lập trình Node.js / React hiện đại, bảo mật SSL và tối ưu SEO kỹ thuật',
      'Tích hợp Form tư vấn, Đặt lịch hẹn trực tuyến & Bản đồ chi nhánh'
    ],
    deliverables: [
      'Mã nguồn hoàn chỉnh & triển khai lên tên miền chính thức',
      'Hệ thống quản trị nội dung (Admin Dashboard) trực quan',
      'Bảo hành kỹ thuật 12 tháng & hướng dẫn vận hành chi tiết'
    ],
    availableAddons: COMMON_ADDONS
  },
  {
    id: 'pkg-wedding-concept',
    name: 'Phóng Sự Cưới Signature & Studio Concept Nghệ Thuật',
    category: 'wedding',
    priceVnd: 16500000,
    duration: 'Trọn ngày (Lễ & Tiệc) hoặc 5h Studio',
    crewSize: '3 - 4 Nhân sự (Photographer + Videographer + Lighting)',
    summary: 'Ghi lại những khoảnh khắc chân thực và tinh tế nhất với tiêu chuẩn mỹ thuật và kỹ thuật kiểm soát từng pixel.',
    features: [
      'Ekip quay chụp giàu kinh nghiệm tại Cần Thơ, An Giang & TP.HCM',
      'Máy ảnh độ phân giải cao 61MP & ống kính chân dung khẩu độ lớn',
      'Kịch bản quay dựng riêng biệt dựa trên câu chuyện của cặp đôi / người mẫu',
      'Retouch tỉ mỉ giữ nguyên chất cảm làn da và ánh sáng tự nhiên'
    ],
    deliverables: [
      '01 Phim Phóng Sự 4K Cinema (4 - 6 phút)',
      '600+ ảnh gốc & chỉnh màu chọn lọc',
      'Album Photobook nghệ thuật cao cấp + Link tải Cloud tốc độ cao'
    ],
    availableAddons: COMMON_ADDONS
  }
];

export const PROJECTS: Project[] = [
  {
    id: 'HS-PRJ-01',
    title: 'Hệ Sinh Thái Nhận Diện & Website Hồng Sơn Studio 2026',
    category: 'branding',
    categoryLabel: 'Nhận Diện Thương Hiệu',
    mediaType: 'digital',
    client: 'Hồng Sơn Studio Internal Lab',
    date: '11/2026',
    location: 'Cần Thơ & Long Xuyên, An Giang',
    duration: '3 Tuần triển khai',
    coverImage: BRAND_IMAGE,
    galleryImages: [BRAND_IMAGE, WEB_IMAGE, FASHION_IMAGE],
    description: 'Dự án tái định vị toàn diện từ biểu tượng chữ S cách điệu (Đỏ đột phá #E31E24 - Đen công nghệ #111111 - Trắng tinh tế #FAFAFA), bộ ấn phẩm văn phòng, QR Code fanpage đến hệ thống website tích hợp công nghệ.',
    creativeConcept: 'Tối giản, mạnh mẽ theo quy tắc phân bổ 60-30-10 cùng hệ thống phông chữ Montserrat & Inter chuẩn mực.',
    deliverables: [
      'Logo chữ S độc bản & Sổ tay Brand Guidelines',
      'Danh thiếp 2 mặt tích hợp QR Fanpage & Thông tin 2 chi nhánh',
      'Bộ ấn phẩm truyền thông & Giao diện Web/Mobile đồng bộ'
    ],
    crewDetails: {
      director: 'Nguyễn Hồng Sơn (Founder & Creative Director)',
      dp: 'Trần Minh Quang',
      cameraCrew: ['Team Brand Design Cần Thơ', 'Team UI/UX'],
      editor: 'Nguyễn Hồng Sơn'
    },
    gearUsed: ['Adobe Illustrator CC', 'Figma Design System', 'Montserrat & Inter Type', 'In Offset Mỹ Thuật'],
    featured: true,
    metrics: {
      views: '35,000+',
      photosDelivered: 45,
      hoursRecorded: 120
    },
    testimonial: {
      quote: 'Sự đồng bộ từ logo, danh thiếp đến giao diện web giúp thương hiệu truyền tải ngay tinh thần Sáng tạo để khác biệt ngay từ cái nhìn đầu tiên.',
      author: 'Nguyễn Hồng Sơn',
      role: 'Founder Hồng Sơn Studio'
    }
  },
  {
    id: 'HS-PRJ-02',
    title: 'Glimmer Gala & Hội Nghị Đối Tác Mekong Heritage',
    category: 'event',
    categoryLabel: 'Quay Chụp Sự Kiện',
    mediaType: 'both',
    client: 'Mekong Heritage Hospitality',
    date: '10/2026',
    location: 'Sheraton Cần Thơ, Ninh Kiều',
    duration: '10 tiếng tác nghiệp',
    coverImage: HERO_IMAGE,
    galleryImages: [HERO_IMAGE, CORPORATE_IMAGE, CONCERT_IMAGE],
    videoDuration: '04:20',
    description: 'Chuỗi sự kiện tri ân đối tác lớn nhất khu vực ĐBSCL quy tụ 500 khách mời VIP. Hồng Sơn Studio đảm nhiệm toàn bộ khâu sản xuất phim tư liệu điện ảnh 4K, chụp ảnh báo chí và phát highlight ngay trong đêm.',
    creativeConcept: 'Ngôn ngữ hình ảnh sắc sảo, tôn vinh kiến trúc sang trọng và cảm xúc kết nối doanh nhân.',
    deliverables: [
      '01 Phim Recap 4K Cinema (4 phút 20 giây)',
      '680 Ảnh sự kiện chỉnh màu chuẩn báo chí',
      'Gói 25 ảnh bàn giao nóng trong 2 giờ'
    ],
    crewDetails: {
      director: 'Nguyễn Hồng Sơn',
      dp: 'Lê Hoàng Long',
      cameraCrew: ['Trần Minh Quang', 'Phạm Đức Anh', 'Vũ Quốc Khánh'],
      editor: 'Đỗ Hải Đăng'
    },
    gearUsed: ['Sony FX6 Cinema Line', 'Sony A7R V', 'Sony FE 24-70mm f/2.8 GM II', 'Sennheiser AVX'],
    featured: true,
    metrics: {
      views: '58,000+',
      photosDelivered: 680,
      hoursRecorded: 18
    },
    testimonial: {
      quote: 'Ekip Hồng Sơn Studio làm việc kỷ luật từng phút, hình ảnh cực kỳ sắc nét và sang trọng.',
      author: 'Bà Hoàng Thùy Trang',
      role: 'Giám đốc Sự kiện Mekong Heritage'
    }
  },
  {
    id: 'HS-PRJ-03',
    title: 'Nền Tảng Số & Website Thương Mại Điện Tử Aura Tech',
    category: 'website',
    categoryLabel: 'Thiết Kế Website & Số',
    mediaType: 'digital',
    client: 'Aura Tech Solutions Vietnam',
    date: '09/2026',
    location: 'TP. Hồ Chí Minh & Cần Thơ',
    duration: '21 Ngày phát triển',
    coverImage: WEB_IMAGE,
    galleryImages: [WEB_IMAGE, BRAND_IMAGE],
    description: 'Thiết kế UX/UI và lập trình hệ thống website Node.js/React tích hợp đặt lịch tư vấn tự động, tăng +165% tỷ lệ chuyển đổi khách hàng doanh nghiệp chỉ sau 60 ngày vận hành.',
    creativeConcept: 'Giao diện tương phản cao, tốc độ tải dưới 0.8s, dẫn dắt thị giác thông minh tới nút hành động CTA.',
    deliverables: [
      'Hệ thống Website Full-stack Node.js + React',
      'Bảng quản trị đặt lịch hẹn & quản lý khách hàng CRM',
      'Bộ nhận diện giao diện chuẩn đa thiết bị'
    ],
    crewDetails: {
      director: 'Nguyễn Hồng Sơn',
      dp: 'Trần Hữu Kiên (Tech Lead)',
      cameraCrew: ['UI/UX Squad', 'Backend Team'],
      editor: 'Trần Hữu Kiên'
    },
    gearUsed: ['React 19', 'Node.js Express', 'TypeScript', 'Tailwind CSS', 'Figma Prototype'],
    featured: true,
    metrics: {
      views: '140,000+',
      hoursRecorded: 160
    }
  },
  {
    id: 'HS-PRJ-04',
    title: 'Global Tech Summit & Mekong Innovation Forum 2026',
    category: 'production',
    categoryLabel: 'Phim Quảng Cáo & TVC',
    mediaType: 'video',
    client: 'Mekong Innovation Alliance',
    date: '08/2026',
    location: 'Trung tâm Hội nghị Quốc gia',
    duration: '2 Ngày quay dựng',
    coverImage: CORPORATE_IMAGE,
    galleryImages: [CORPORATE_IMAGE, HERO_IMAGE, CONCERT_IMAGE],
    videoDuration: '03:15',
    description: 'Sản xuất phim tổng kết hội nghị công nghệ quy mô 2,000 đại biểu với hệ thống cẩu quay sân khấu và flycam toàn cảnh khu vực.',
    creativeConcept: 'Nhịp dựng hiện đại, năng động, kết hợp đồ họa Motion Graphic nhận diện trực tiếp.',
    deliverables: [
      '01 Phim TVC Recap 4K (3 phút 15 giây)',
      '1,200 Ảnh tư liệu độ phân giải cao',
      'Clip phỏng vấn chuyên gia đa góc máy'
    ],
    crewDetails: {
      director: 'Nguyễn Hồng Sơn',
      dp: 'Lê Hoàng Long',
      cameraCrew: ['Phạm Minh Đức', 'Vũ Quốc Khánh'],
      editor: 'Đỗ Hải Đăng'
    },
    gearUsed: ['RED Komodo 6K', 'Sony FX6', 'Flycam DJI Inspire 3', 'Jimmy Jib 9m'],
    featured: false,
    metrics: {
      views: '95,000+',
      photosDelivered: 1200,
      hoursRecorded: 32
    }
  },
  {
    id: 'HS-PRJ-05',
    title: 'Atelier Haute Couture - Lookbook & Studio Concept',
    category: 'production',
    categoryLabel: 'Chụp Ảnh Studio Concept',
    mediaType: 'photo',
    client: 'Atelier Maison De Luxe',
    date: '07/2026',
    location: 'Studio Stage - 162 Phạm Ngũ Lão, Cần Thơ',
    duration: '5 tiếng chụp concept',
    coverImage: FASHION_IMAGE,
    galleryImages: [FASHION_IMAGE, WEDDING_IMAGE],
    videoDuration: '01:00',
    description: 'Bộ ảnh thời trang kiến trúc với kỹ thuật kiểm soát ánh sáng tương phản mạnh, tôn vinh phom dáng và chất liệu vải cao cấp đến từng pixel.',
    creativeConcept: 'Nghệ thuật ánh sáng khối điêu khắc trên nền kiến trúc tối giản.',
    deliverables: [
      '24 Ảnh Fashion Retouch chuẩn tạp chí',
      '01 Fashion Reel 60s hậu trường',
      'Toàn bộ file RAW 61MP'
    ],
    crewDetails: {
      director: 'Nguyễn Hồng Sơn',
      dp: 'Nguyễn Hồng Sơn',
      cameraCrew: ['Phạm Minh Đức'],
      editor: 'Đỗ Hải Đăng'
    },
    gearUsed: ['Sony A7R V', 'Profoto D2 Studio Strobe', 'Elinchrom Softbox Octa'],
    featured: false,
    metrics: {
      photosDelivered: 24,
      hoursRecorded: 5
    }
  },
  {
    id: 'HS-PRJ-06',
    title: 'The Eternal Vow - Phóng Sự Cưới Hoàng Nam & Mai Linh',
    category: 'wedding',
    categoryLabel: 'Tiệc Cưới & Phóng Sự',
    mediaType: 'both',
    client: 'Hoàng Nam & Mai Linh',
    date: '06/2026',
    location: 'Long Xuyên, An Giang',
    duration: 'Trọn ngày 12 tiếng',
    coverImage: WEDDING_IMAGE,
    galleryImages: [WEDDING_IMAGE, HERO_IMAGE, FASHION_IMAGE],
    videoDuration: '05:45',
    description: 'Bộ phim phóng sự cưới đong đầy cảm xúc với những thước phim điện ảnh tự nhiên và bộ ảnh gia đình ấm áp.',
    creativeConcept: 'Cảm xúc & Tinh tế — bắt trọn từng ánh mắt tự nhiên nhất.',
    deliverables: [
      '01 Phim Phóng Sự Cưới 4K (5 phút 45 giây)',
      '950 Ảnh chọn lọc chỉnh màu',
      '02 Photobook cao cấp 30x30cm'
    ],
    crewDetails: {
      director: 'Nguyễn Hồng Sơn',
      dp: 'Trần Minh Quang',
      cameraCrew: ['Bùi Đức Thắng', 'Trịnh Tuấn Anh'],
      editor: 'Đỗ Hải Đăng'
    },
    gearUsed: ['Sony FX3', 'Sony A7R V', 'Sony FE 50mm f/1.2 GM', 'DJI RS3 Pro'],
    featured: false,
    metrics: {
      views: '120,000+',
      photosDelivered: 950,
      hoursRecorded: 20
    }
  }
];

export const INITIAL_BOOKINGS: Booking[] = [
  {
    id: 'HS-2026-1042',
    clientName: 'Nguyễn Minh Quân',
    phone: '0907 555 889',
    email: 'quan.nguyen@mekongcorp.vn',
    organization: 'Mekong Holdings',
    eventType: 'Quay Phim Sự Kiện & TVC Doanh Nghiệp',
    packageId: 'pkg-event-tvc',
    packageName: 'Quay Phim Sự Kiện, TVC Quảng Cáo & Chụp Ảnh Doanh Nghiệp',
    eventDate: '2026-11-25',
    timeSlot: '08:00 - 20:00 (Trọn Ngày)',
    location: 'Khách sạn Mường Thanh Luxury, Cần Thơ',
    guestCount: 300,
    selectedAddons: [
      { id: 'addon-drone', name: 'Ghi hình Flycam 4K Cinema', priceVnd: 3500000 },
      { id: 'addon-sameday', name: 'Dựng Same-Day Highlight Reel (24h)', priceVnd: 4500000 }
    ],
    basePriceVnd: 19500000,
    totalPriceVnd: 27500000,
    notes: 'Lễ kỷ niệm 10 năm thành lập công ty, cần phỏng vấn ban giám đốc lúc 16:00.',
    status: 'confirmed',
    createdAt: '2026-11-15T08:30:00Z',
    crewAssigned: {
      dp: 'Nguyễn Hồng Sơn',
      leadCamera: 'Lê Hoàng Long',
      leadEditor: 'Đỗ Hải Đăng'
    }
  },
  {
    id: 'HS-2026-1043',
    clientName: 'Lê Ngọc Hân',
    phone: '0778 912 345',
    email: 'ngochan@luxefashion.vn',
    organization: 'Luxe Atelier Long Xuyên',
    eventType: 'Thiết Kế Logo & Nhận Diện Thương Hiệu',
    packageId: 'pkg-brand-identity',
    packageName: 'Thiết Kế Logo & Nhận Diện Thương Hiệu Toàn Diện',
    eventDate: '2026-11-29',
    timeSlot: '09:30 - 11:30 (Tư vấn trực tiếp)',
    location: 'Chi nhánh An Giang - 212 Thục Phán, Long Xuyên',
    guestCount: 4,
    selectedAddons: [
      { id: 'addon-brandbook', name: 'Bộ Quy Chuẩn Thương Hiệu Full Edition', priceVnd: 6000000 }
    ],
    basePriceVnd: 15000000,
    totalPriceVnd: 21000000,
    notes: 'Tái định vị thương hiệu thời trang cao cấp theo phong cách tối giản Đỏ - Đen - Trắng.',
    status: 'pending',
    createdAt: '2026-11-16T14:20:00Z'
  },
  {
    id: 'HS-2026-1044',
    clientName: 'Phạm Quốc Bảo',
    phone: '0918 223 445',
    email: 'bao.pham@techmekong.com',
    organization: 'TechMekong Digital',
    eventType: 'Thiết Kế Website & Giải Pháp Số',
    packageId: 'pkg-website-tech',
    packageName: 'Thiết Kế Website Độc Quyền & Giải Pháp Công Nghệ Số',
    eventDate: '2026-12-03',
    timeSlot: '14:00 - 16:00 (Họp Kick-off)',
    location: 'Chi nhánh Cần Thơ - 162 Phạm Ngũ Lão, Ninh Kiều',
    guestCount: 6,
    selectedAddons: [
      { id: 'addon-cms', name: 'Tích Hợp Hệ Thống Đặt Lịch & CMS', priceVnd: 7500000 }
    ],
    basePriceVnd: 24000000,
    totalPriceVnd: 31500000,
    notes: 'Xây dựng website giới thiệu sản phẩm tích hợp hệ thống đặt lịch hẹn trực tuyến.',
    status: 'in_progress',
    createdAt: '2026-11-14T10:00:00Z',
    crewAssigned: {
      dp: 'Trần Hữu Kiên (Tech Lead)',
      leadCamera: 'Team UI/UX',
      leadEditor: 'Nguyễn Hồng Sơn'
    }
  }
];

export const GEAR_INVENTORY: GearItem[] = [
  {
    id: 'gear-01',
    category: 'camera',
    categoryLabel: 'Máy Quay & Máy Ảnh',
    name: 'Sony FX6 Full-Frame Cinema Line',
    specs: '4K 120p, Dual Base ISO, 15+ stops dynamic range, chuẩn màu điện ảnh S-Cinetone',
    badge: 'Cinema 4K'
  },
  {
    id: 'gear-02',
    category: 'camera',
    categoryLabel: 'Máy Quay & Máy Ảnh',
    name: 'RED Komodo 6K Cinema Camera',
    specs: 'Global Shutter Sensor, 6K REDCODE RAW, chất lượng TVC quảng cáo cao cấp',
    badge: 'RED RAW'
  },
  {
    id: 'gear-03',
    category: 'camera',
    categoryLabel: 'Máy Quay & Máy Ảnh',
    name: 'Sony A7R V Flagship 61MP',
    specs: 'Cảm biến 61 Megapixels siêu sắc nét, lấy nét AI chính xác đến từng pixel',
    badge: '61MP Studio'
  },
  {
    id: 'gear-04',
    category: 'lens',
    categoryLabel: 'Ống Kính G-Master',
    name: 'Sony FE G-Master Series',
    specs: '16-35mm GM II, 24-70mm GM II, 70-200mm GM II, 50mm f/1.2 GM',
    badge: 'G-Master'
  },
  {
    id: 'gear-05',
    category: 'drone',
    categoryLabel: 'Flycam Điện Ảnh',
    name: 'DJI Inspire 3 & Mavic 3 Pro Cine',
    specs: 'Ghi hình 8K Full-Frame ProRes, góc quay toàn cảnh bất động sản & đại hội',
    badge: '8K Aerial'
  },
  {
    id: 'gear-06',
    category: 'stabilizer',
    categoryLabel: 'Thiết Bị Chống Rung',
    name: 'DJI RS3 Pro & Jimmy Jib 9m',
    specs: 'Hệ thống lấy nét LiDAR Focus mượt mà trong mọi chuyển động sân khấu',
    badge: 'LiDAR Pro'
  },
  {
    id: 'gear-07',
    category: 'lighting',
    categoryLabel: 'Ánh Sáng Phim Trường',
    name: 'Profoto D2 & Aputure 600d Pro',
    specs: 'Đèn studio & phim trường chuẩn CRI/TLCI 98+, tái tạo màu da trung thực',
    badge: 'CRI 98+'
  },
  {
    id: 'gear-08',
    category: 'audio',
    categoryLabel: 'Âm Thanh Chuyên Dụng',
    name: 'Sennheiser AVX & Sound Devices',
    specs: 'Thu âm không dây chống nhiễu & ghi âm 32-bit float không bao giờ vỡ tiếng',
    badge: '32-Bit Float'
  }
];

export const CLIENT_REVIEWS: ClientReview[] = [
  {
    id: 'rev-01',
    author: 'Bà Hoàng Thùy Trang',
    role: 'Giám Đốc Truyền Thông',
    company: 'Mekong Heritage Hospitality',
    eventDate: 'Tháng 10/2026',
    eventType: 'Quay Chụp Sự Kiện Gala',
    rating: 5,
    comment: 'Hồng Sơn Studio kết hợp hoàn hảo giữa tư duy mỹ thuật và kỷ luật công nghệ. Video recap sự kiện sắc sảo, giao đúng 24h và bộ ảnh báo chí cực kỳ ấn tượng.',
    projectTitle: 'Glimmer Gala Mekong Heritage'
  },
  {
    id: 'rev-02',
    author: 'Ông Trần Quốc Minh',
    role: 'CEO',
    company: 'Aura Tech Solutions',
    eventDate: 'Tháng 09/2026',
    eventType: 'Nhận Diện & Website Độc Quyền',
    rating: 5,
    comment: 'Từ bộ logo, danh thiếp đến website đặt lịch đều đồng bộ tuyệt đối. Tốc độ trang web rất nhanh và tỷ lệ khách hàng để lại thông tin tăng vượt trội.',
    projectTitle: 'Hệ sinh thái số Aura Tech'
  },
  {
    id: 'rev-03',
    author: 'Hoàng Nam & Mai Linh',
    role: 'Khách Hàng Cá Nhân',
    company: 'Long Xuyên, An Giang',
    eventDate: 'Tháng 06/2026',
    eventType: 'Phóng Sự Cưới Signature',
    rating: 5,
    comment: 'Ekip Hồng Sơn Studio cực kỳ nhiệt tình và tinh tế. Xem lại thước phim phóng sự cưới mà gia đình hai bên đều xúc động vì mọi khoảnh khắc tự nhiên đều được giữ lại trọn vẹn.',
    projectTitle: 'The Eternal Vow Wedding'
  }
];

export const DIGITAL_SERVICE_PLANS: DigitalServicePlan[] = [
  // Cloud Hosting
  {
    id: 'hs-host-starter',
    category: 'hosting',
    name: 'Cloud Hosting Starter',
    tagline: 'Phù hợp website giới thiệu, portfolio cá nhân & landing page tốc độ cao.',
    priceMonthlyVnd: 32340,
    specs: [
      { label: 'Dung lượng NVMe', value: '5 GB SSD NVMe' },
      { label: 'Băng thông', value: 'Không giới hạn' },
      { label: 'Website hỗ trợ', value: '02 Website' },
      { label: 'SSL & Backup', value: 'Miễn phí SSL · Backup hàng tuần' }
    ],
    features: [
      'LiteSpeed Web Server + LSCache tăng tốc gấp 5 lần',
      'Miễn phí chứng chỉ bảo mật Let\'s Encrypt SSL',
      'Quét mã độc Imunify360 tự động 24/7',
      'Hỗ trợ kỹ thuật chuyển dữ liệu miễn phí'
    ]
  },
  {
    id: 'hs-host-business',
    category: 'hosting',
    name: 'Cloud Hosting Business',
    tagline: 'Tối ưu cho website doanh nghiệp, bán hàng WordPress / React chuyên nghiệp.',
    priceMonthlyVnd: 79000,
    popular: true,
    specs: [
      { label: 'Dung lượng NVMe', value: '20 GB SSD NVMe' },
      { label: 'Băng thông', value: 'Không giới hạn' },
      { label: 'Website hỗ trợ', value: '10 Website' },
      { label: 'SSL & Backup', value: 'Miễn phí SSL · Backup mỗi ngày' }
    ],
    features: [
      'Tài nguyên CPU/RAM độc lập, chịu tải cao giờ cao điểm',
      'Tự động sao lưu hàng ngày (khôi phục 1 click)',
      'Hỗ trợ Node.js, PHP 8.x, Redis Object Cache',
      'Đội ngũ Hồng Sơn Studio hỗ trợ cài đặt & tối ưu tốc độ'
    ]
  },
  {
    id: 'hs-host-pro',
    category: 'hosting',
    name: 'Cloud Hosting Turbo Pro',
    tagline: 'Hiệu năng tối đa cho hệ thống thương mại điện tử và đa thương hiệu.',
    priceMonthlyVnd: 159000,
    specs: [
      { label: 'Dung lượng NVMe', value: '50 GB SSD NVMe' },
      { label: 'Băng thông', value: 'Không giới hạn' },
      { label: 'Website hỗ trợ', value: 'Không giới hạn' },
      { label: 'SSL & Backup', value: 'Miễn phí SSL · Backup mỗi ngày' }
    ],
    features: [
      'Ổ cứng Enterprise NVMe RAID-10 siêu tốc',
      'Tường lửa WAF chống DDoS tầng ứng dụng',
      'Cài đặt & giám sát Uptime 99.99% ưu tiên',
      'Xuất hóa đơn VAT đầy đủ (MST 1602163557)'
    ]
  },

  // Email Doanh Nghiệp
  {
    id: 'hs-mail-basic',
    category: 'email',
    name: 'Email Doanh Nghiệp Basic',
    tagline: 'Khởi đầu chuyên nghiệp với địa chỉ email theo tên miền riêng @tencongty.vn.',
    priceMonthlyVnd: 32340,
    specs: [
      { label: 'Số lượng tài khoản', value: '05 Hộp thư' },
      { label: 'Dung lượng lưu trữ', value: '25 GB (5 GB / user)' },
      { label: 'Tên miền gắn kèm', value: '01 Tên miền riêng' },
      { label: 'Bảo mật', value: 'SPF / DKIM / DMARC chuẩn' }
    ],
    features: [
      'Tỷ lệ vào Inbox > 99%, IP sạch chuyên biệt',
      'Giao diện Webmail hiện đại, đồng bộ Outlook / Mobile',
      'Bộ lọc chống Spam & Virus đa lớp theo thời gian thực',
      'Hồng Sơn Studio cấu hình DNS bản ghi chuẩn miễn phí'
    ]
  },
  {
    id: 'hs-mail-pro',
    category: 'email',
    name: 'Email Doanh Nghiệp Pro',
    tagline: 'Dành cho công ty đang mở rộng đội ngũ kinh doanh, chăm sóc khách hàng.',
    priceMonthlyVnd: 99000,
    popular: true,
    specs: [
      { label: 'Số lượng tài khoản', value: '20 Hộp thư' },
      { label: 'Dung lượng lưu trữ', value: '200 GB (10 GB / user)' },
      { label: 'Tên miền gắn kèm', value: '03 Tên miền riêng' },
      { label: 'Quản trị', value: 'Admin Console phân quyền' }
    ],
    features: [
      'Gửi nhận email tốc độ cao, không giới hạn lưu lượng',
      'Kiểm soát & lưu trữ bản sao email nội bộ (Archive)',
      'Hỗ trợ bảo mật đăng nhập 2 lớp (2FA)',
      'Hỗ trợ kỹ thuật trực tiếp qua Zalo / Hotline 24/7'
    ]
  },
  {
    id: 'hs-mail-enterprise',
    category: 'email',
    name: 'Email Enterprise Unlimited',
    tagline: 'Giải pháp thư tín quy mô lớn với dung lượng dồi dào và SLA cam kết.',
    priceMonthlyVnd: 249000,
    specs: [
      { label: 'Số lượng tài khoản', value: '50 Hộp thư' },
      { label: 'Dung lượng lưu trữ', value: '1 TB tổng hợp' },
      { label: 'Tên miền gắn kèm', value: 'Không giới hạn' },
      { label: 'Cam kết', value: 'SLA Uptime 99.99%' }
    ],
    features: [
      'Tích hợp lịch họp, danh bạ chung & kho tài liệu nhóm',
      'Giám sát luồng thư gửi đi tránh rơi vào blacklist',
      'Chuyển đổi dữ liệu từ hệ thống mail cũ miễn phí',
      'Hợp đồng & hóa đơn VAT điện tử đầy đủ'
    ]
  },

  // Cloud VPS
  {
    id: 'hs-vps-01',
    category: 'vps',
    name: 'Cloud VPS Starter',
    tagline: 'Máy chủ ảo toàn quyền root, lý tưởng để chạy Web App, Node.js, Docker.',
    priceMonthlyVnd: 83930,
    specs: [
      { label: 'CPU', value: '1 vCore Intel Xeon' },
      { label: 'RAM', value: '2 GB DDR4' },
      { label: 'Ổ cứng', value: '30 GB SSD NVMe' },
      { label: 'IP & Băng thông', value: '01 IPv4 riêng · Không giới hạn' }
    ],
    features: [
      'Khởi tạo tự động trong 60 giây, hỗ trợ Ubuntu / AlmaLinux',
      'Toàn quyền quản trị SSH Root & cài đặt Docker / aaPanel',
      'Hạ tầng Cloud Datacenter Tier III tại Việt Nam',
      'Nâng cấp CPU / RAM / Ổ cứng không làm gián đoạn dịch vụ'
    ]
  },
  {
    id: 'hs-vps-02',
    category: 'vps',
    name: 'Cloud VPS Business',
    tagline: 'Cân bằng hoàn hảo hiệu năng & chi phí cho nhiều website, CRM, API.',
    priceMonthlyVnd: 199000,
    popular: true,
    specs: [
      { label: 'CPU', value: '2 vCore Intel Xeon' },
      { label: 'RAM', value: '4 GB DDR4' },
      { label: 'Ổ cứng', value: '60 GB SSD NVMe' },
      { label: 'IP & Băng thông', value: '01 IPv4 riêng · 1 Gbps' }
    ],
    features: [
      'Hỗ trợ cài sẵn aaPanel / Nginx / Docker / SSL miễn phí',
      'Snapshot sao lưu nhanh trước mỗi lần nâng cấp hệ thống',
      'Tường lửa chống DDoS tiêu chuẩn doanh nghiệp',
      'Hỗ trợ giám sát & bảo trì bởi kỹ sư Hồng Sơn Studio'
    ]
  },
  {
    id: 'hs-vps-03',
    category: 'vps',
    name: 'Cloud VPS Performance',
    tagline: 'Sức mạnh xử lý cao cho hệ thống lưu lượng lớn, ERP & đa container.',
    priceMonthlyVnd: 399000,
    specs: [
      { label: 'CPU', value: '4 vCore Intel Xeon' },
      { label: 'RAM', value: '8 GB DDR4' },
      { label: 'Ổ cứng', value: '120 GB SSD NVMe' },
      { label: 'IP & Băng thông', value: '01 IPv4 riêng · 1 Gbps' }
    ],
    features: [
      'Lưu trữ phân tán NVMe tốc độ đọc ghi siêu cao',
      'Backup tự động định kỳ & khôi phục tức thì',
      'Tối ưu sẵn cho hệ thống Node.js, Next.js, Laravel, Docker',
      'Kỹ sư đồng hành trực tiếp 24/7'
    ]
  }
];

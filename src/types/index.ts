export type EventCategory = 'branding' | 'production' | 'website' | 'event' | 'wedding';

export type MediaType = 'all' | 'photo' | 'video' | 'digital';

export interface Project {
  id: string;
  title: string;
  category: EventCategory;
  categoryLabel: string;
  mediaType: 'photo' | 'video' | 'both' | 'digital';
  client: string;
  date: string;
  location: string;
  duration: string;
  coverImage: string;
  galleryImages: string[];
  videoDuration?: string;
  videoUrl?: string;
  description: string;
  creativeConcept: string;
  deliverables: string[];
  crewDetails: {
    director: string;
    dp: string;
    cameraCrew: string[];
    editor: string;
  };
  gearUsed: string[];
  featured?: boolean;
  metrics?: {
    views?: string;
    photosDelivered?: number;
    hoursRecorded?: number;
  };
  testimonial?: {
    quote: string;
    author: string;
    role: string;
  };
}

export interface ServiceAddon {
  id: string;
  name: string;
  priceVnd: number;
  unit: string;
  description: string;
}

export interface ServicePackage {
  id: string;
  name: string;
  category: EventCategory;
  priceVnd: number;
  duration: string;
  crewSize: string;
  popular?: boolean;
  summary: string;
  features: string[];
  deliverables: string[];
  availableAddons: ServiceAddon[];
}

export type BookingStatus = 'pending' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled';

export type PaymentStatus = 'unpaid' | 'customer_paid' | 'paid';

export interface DomainRegistrantInfo {
  type: 'individual' | 'organization';
  idNumber?: string;
  birthDate?: string;
  gender?: 'M' | 'F';
  address?: string;
  city?: string;
}

export interface InetProvisionInfo {
  status: 'not_started' | 'processing' | 'success' | 'failed';
  orderId?: string;
  domainName?: string;
  quotedResellerPriceVnd?: number;
  message?: string;
  provisionedAt?: string;
}

export interface PaymentConfig {
  enabled: boolean;
  bankId: string;
  accountNo: string;
  accountName: string;
  template: string;
}

export interface Booking {
  id: string;
  orderCategory?: 'studio' | 'digital';
  clientName: string;
  phone: string;
  email: string;
  organization?: string;
  eventType: string;
  packageId: string;
  packageName: string;
  domainName?: string;
  billingMonths?: number;
  eventDate: string;
  timeSlot: string;
  location: string;
  guestCount?: number;
  selectedAddons: { id: string; name: string; priceVnd: number }[];
  basePriceVnd: number;
  totalPriceVnd: number;
  notes?: string;
  status: BookingStatus;
  paymentStatus?: PaymentStatus;
  paymentClaimedAt?: string;
  paidAt?: string;
  domainRegistrant?: DomainRegistrantInfo;
  inetProvision?: InetProvisionInfo;
  createdAt: string;
  crewAssigned?: {
    dp?: string;
    leadCamera?: string;
    leadEditor?: string;
  };
}

export interface GearItem {
  id: string;
  category: 'camera' | 'lens' | 'drone' | 'stabilizer' | 'lighting' | 'audio';
  categoryLabel: string;
  name: string;
  specs: string;
  badge: string;
}

export interface ClientReview {
  id: string;
  author: string;
  role: string;
  company: string;
  eventDate: string;
  eventType: string;
  rating: number;
  comment: string;
  projectTitle: string;
}

export type DigitalServiceCategory = 'hosting' | 'email' | 'vps';

export interface DigitalServicePlan {
  id: string;
  category: DigitalServiceCategory;
  name: string;
  tagline: string;
  priceMonthlyVnd: number;
  popular?: boolean;
  specs: { label: string; value: string }[];
  features: string[];
}

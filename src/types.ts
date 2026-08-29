export type UserRole = 'ADMIN' | 'USER';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;
  authProvider?: string;
  firebaseUid?: string;
  googleUid?: string;
  facebookUid?: string;
  phone?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface Author {
  id: string;
  fullName: string;
  penName: string;
  username: string;
  profileImage: string;
  shortBio: string;
  fullBio: string;
  tagline: string;
  location?: string;
  website?: string;
  instagram?: string;
  facebook?: string;
  twitter?: string;
  email?: string;
  isFeatured: boolean;
  status: 'active' | 'inactive';
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

export interface Poem {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  coverImage: string;
  authorId: string;
  category: string;
  tags: string[];
  status: 'draft' | 'published';
  isFeatured: boolean;
  likesCount: number;
  savesCount: number;
  publicationDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Story {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt: string;
  coverImage: string;
  authorId: string;
  category: string;
  tags: string[];
  status: 'draft' | 'published';
  isFeatured: boolean;
  publicationDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface Book {
  id: string;
  title: string;
  slug: string;
  coverImage: string;
  authorId: string;
  description: string;
  price: string;
  isbn?: string;
  publicationDate: string;
  availability: 'available' | 'preorder' | 'out_of_stock';
  isFeatured: boolean;
  purchaseUrl: string;
  buttonText: string;
  enablePurchase: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Comment {
  id: string;
  targetType: 'poem' | 'story';
  targetId: string;
  userId: string;
  userName: string;
  content: string;
  createdAt: string;
  status: 'approved' | 'pending';
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
}

export interface Tag {
  id: string;
  name: string;
  slug: string;
}

export interface SiteSettings {
  siteName: string;
  tagline: string;
  upiId?: string;
  logoUrl?: string;
  faviconUrl?: string;
  instagram?: string;
  youtube?: string;
  facebook?: string;
  twitter?: string;
  linkedin?: string;
  otherLink?: string;
  contactEmail: string;
  footerText: string;
  aboutTitle?: string;
  aboutContent?: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  image: string;
  description: string;
  price: number;
  discountPrice?: number;
  stock: number;
  sku?: string;
  category: string;
  authorId?: string;
  availability: 'in_stock' | 'out_of_stock' | 'preorder';
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
}

export type OrderStatus =
  | 'Pending'
  | 'Accepted'
  | 'Processing'
  | 'Shipped'
  | 'Out for Delivery'
  | 'Delivered'
  | 'Rejected'
  | 'Cancelled'
  | 'Refund Requested'
  | 'Refund Processing'
  | 'Refunded';

export type PaymentMethod = 'COD' | 'UPI';
export type PaymentStatus = 'UNPAID' | 'PENDING_VERIFICATION' | 'PAID' | 'REJECTED';
export type RefundStatus = 'None' | 'Requested' | 'Approved' | 'Processing' | 'Refunded' | 'Rejected';

export interface OrderItem {
  productId: string;
  title?: string;
  productName?: string;
  price: number;
  quantity: number;
  image?: string;
}

export interface StatusHistoryItem {
  status: OrderStatus;
  timestamp: string;
  note?: string;
}

export interface TrackingInfo {
  trackingId: string;
  courier: string;
  trackingUrl?: string;
  shippingDate?: string;
  estimatedDelivery?: string;
}

export interface Order {
  id: string;
  userId?: string;
  customerInfo: {
    fullName: string;
    mobileNumber: string;
    email: string;
    houseFlatNo: string;
    streetArea: string;
    city: string;
    state: string;
    pinCode: string;
    landmark?: string;
    deliveryInstructions?: string;
  };
  items: OrderItem[];
  subtotal: number;
  deliveryCharge: number;
  discount?: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  refundStatus?: RefundStatus;
  rejectionReason?: string;
  cancellationReason?: string;
  acceptedAt?: string;
  rejectedAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  cancelledAt?: string;
  refundedAt?: string;
  refundNotes?: string;
  refundAmount?: number;
  trackingInfo?: TrackingInfo;
  statusHistory?: StatusHistoryItem[];
  createdAt: string;
  updatedAt: string;
  paymentProof?: {
    screenshotUrl: string;
    transactionRef?: string;
    submittedAt: string;
    adminNotes?: string;
  };
}

export interface AdminAnalytics {
  totalOrders: number;
  pendingOrders: number;
  confirmedOrders: number;
  pendingPayments: number;
  totalProducts: number;
  totalBooks: number;
  totalPoems: number;
  totalStories: number;
  totalAuthors: number;
  registeredUsers: number;
  publishedPoems: number;
  draftPoems: number;
  totalLikes: number;
  totalSavedPoems: number;
  totalComments: number;
}

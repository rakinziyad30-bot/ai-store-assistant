export interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  product_count: number;
}

export interface Product {
  id: number;
  category_id: number;
  category_name: string;
  category_slug: string;
  name: string;
  slug: string;
  sku: string;
  description: string;
  price: number;
  stock: number;
  image_url: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductsResponse {
  items: Product[];
  pagination: Pagination;
}

export interface StoreSettings {
  id: number;
  store_name: string;
  tagline: string | null;
  description: string;
  contact_email: string;
  contact_phone: string | null;
  support_hours: string | null;
  currency: string;
}

export interface StorePolicy {
  id: number;
  title: string;
  slug: string;
  content: string;
  updated_at: string;
}

export interface StoreStats {
  total_products: number;
  total_stock: number;
  low_stock_count: number;
  out_of_stock_count: number;
}

export interface StoreInfoResponse {
  settings: StoreSettings | null;
  policies: StorePolicy[];
  stats: StoreStats;
}

export interface FaqItem {
  id: number;
  question: string;
  answer: string;
  category: string;
  sort_order: number;
}

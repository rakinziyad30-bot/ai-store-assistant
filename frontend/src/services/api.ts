import type { Category, FaqItem, Product, ProductsResponse, StoreInfoResponse } from '../types/store';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

async function request<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.message || `Request failed (${res.status})`);
  }
  return res.json() as Promise<T>;
}

export function fetchProducts(params: {
  page?: number;
  limit?: number;
  search?: string;
  category?: string;
  min_price?: number;
  max_price?: number;
  in_stock?: boolean;
  sort?: 'newest' | 'price_asc' | 'price_desc' | 'name_asc';
}): Promise<ProductsResponse> {
  const qs = new URLSearchParams();
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  if (params.search) qs.set('search', params.search);
  if (params.category) qs.set('category', params.category);
  if (typeof params.min_price === 'number') qs.set('min_price', String(params.min_price));
  if (typeof params.max_price === 'number') qs.set('max_price', String(params.max_price));
  if (params.in_stock) qs.set('in_stock', 'true');
  if (params.sort) qs.set('sort', params.sort);
  const query = qs.toString();
  return request<ProductsResponse>(`/products${query ? `?${query}` : ''}`);
}

export function fetchProductById(
  id: string | number,
): Promise<{ product: Product; relatedProducts: Product[] }> {
  return request<{ product: Product; relatedProducts: Product[] }>(`/products/${id}`);
}

export function fetchCategories(): Promise<{ categories: Category[] }> {
  return request<{ categories: Category[] }>('/categories');
}

export function fetchStoreInfo(): Promise<StoreInfoResponse> {
  return request<StoreInfoResponse>('/store-info');
}

export function fetchFaqs(): Promise<{ faqs: FaqItem[] }> {
  return request<{ faqs: FaqItem[] }>('/faqs');
}

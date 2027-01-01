import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Boxes, FolderTree, Package, Store } from 'lucide-react';
import { fetchCategories, fetchProducts, fetchStoreInfo } from '../services/api';
import type { Category, Product, StoreInfoResponse } from '../types/store';

export function DashboardPage() {
  const [storeInfo, setStoreInfo] = useState<StoreInfoResponse | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [recentProducts, setRecentProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [infoRes, catRes, prodRes] = await Promise.all([
          fetchStoreInfo(),
          fetchCategories(),
          fetchProducts({ page: 1, limit: 4 }),
        ]);
        if (!active) return;
        setStoreInfo(infoRes);
        setCategories(catRes.categories);
        setRecentProducts(prodRes.items);
      } catch (err) {
        if (active) setError(err instanceof Error ? err.message : 'Failed to load dashboard');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <div className="text-sm text-neutral-500">Loading store overview...</div>;
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        {error}
      </div>
    );
  }

  const stats = [
    {
      label: 'Total Products',
      value: storeInfo?.stats.total_products ?? 0,
      icon: Package,
    },
    {
      label: 'Total Categories',
      value: categories.length,
      icon: FolderTree,
    },
    {
      label: 'Available Stock',
      value: storeInfo?.stats.total_stock ?? 0,
      icon: Boxes,
    },
    {
      label: 'Low Stock',
      value: storeInfo?.stats.low_stock_count ?? 0,
      icon: Store,
    },
    {
      label: 'Out of Stock',
      value: storeInfo?.stats.out_of_stock_count ?? 0,
      icon: Package,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
          <p className="text-sm text-neutral-500 mt-1">
            {storeInfo?.settings?.tagline || 'Store inventory and assistant overview'}
          </p>
        </div>
        <Link
          to="/assistant"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-800 transition-colors self-start"
        >
          Open AI Assistant
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map(({ label, value, icon: Icon }) => (
          <div
            key={label}
            className="bg-white rounded-xl border border-neutral-200 p-5 flex items-center justify-between"
          >
            <div>
              <p className="text-xs font-medium text-neutral-500 uppercase tracking-wider">
                {label}
              </p>
              <p className="text-2xl font-semibold mt-1">{value}</p>
            </div>
            <div className="w-10 h-10 rounded-lg bg-neutral-100 text-neutral-700 flex items-center justify-center">
              <Icon className="w-5 h-5" />
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-xl border border-neutral-200">
          <div className="px-5 py-4 border-b border-neutral-200 flex items-center justify-between">
            <h2 className="text-base font-semibold">Recent Products</h2>
            <Link
              to="/catalog"
              className="text-xs font-medium text-neutral-600 hover:text-neutral-900"
            >
              View all
            </Link>
          </div>
          <div className="divide-y divide-neutral-200">
            {recentProducts.map((product) => (
              <Link
                key={product.id}
                to={`/products/${product.id}`}
                className="flex items-center justify-between px-5 py-3.5 hover:bg-neutral-50 transition-colors"
              >
                <div className="min-w-0 pr-4">
                  <p className="text-sm font-medium text-neutral-900 truncate">{product.name}</p>
                  <p className="text-xs text-neutral-500 mt-0.5">
                    {product.category_name} · SKU {product.sku}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold">${Number(product.price).toFixed(2)}</p>
                  <p className="text-xs text-neutral-500">{product.stock} in stock</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl border border-neutral-200 p-5 space-y-4">
          <h2 className="text-base font-semibold">Store Summary</h2>
          <p className="text-sm text-neutral-600 leading-relaxed">
            {storeInfo?.settings?.description}
          </p>
          <div className="pt-2 border-t border-neutral-200 space-y-2 text-xs text-neutral-600">
            <p>
              <span className="font-medium text-neutral-900">Contact:</span>{' '}
              {storeInfo?.settings?.contact_email}
            </p>
            <p>
              <span className="font-medium text-neutral-900">Hours:</span>{' '}
              {storeInfo?.settings?.support_hours}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

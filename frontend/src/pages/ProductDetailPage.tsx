import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Bot, CheckCircle2, Package, XCircle } from 'lucide-react';
import { fetchProductById } from '../services/api';
import type { Product } from '../types/store';

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
  const [imgError, setImgError] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setImgError(false);
    fetchProductById(id)
      .then((res) => {
        if (!active) return;
        setProduct(res.product);
        setRelatedProducts(res.relatedProducts ?? []);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Product not found');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (loading) {
    return <div className="text-sm text-neutral-500">Loading product details...</div>;
  }

  if (error || !product) {
    return (
      <div className="space-y-4">
        <Link
          to="/catalog"
          className="inline-flex items-center gap-1.5 text-sm text-neutral-600 hover:text-neutral-900"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Catalog
        </Link>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error || 'Product not found'}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <Link
        to="/catalog"
        className="inline-flex items-center gap-1.5 text-sm text-neutral-600 hover:text-neutral-900"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Catalog
      </Link>

      <div className="bg-white rounded-xl border border-neutral-200 overflow-hidden grid grid-cols-1 md:grid-cols-2">
        <div className="aspect-[4/3] md:aspect-auto bg-neutral-100">
          {product.image_url && !imgError ? (
            <img
              src={product.image_url}
              alt={product.name}
              onError={() => setImgError(true)}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-sm text-neutral-400 gap-1.5">
              <Package className="w-6 h-6" />
              <span>No image available</span>
            </div>
          )}
        </div>

        <div className="p-6 sm:p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium uppercase tracking-wider text-neutral-500">
                {product.category_name}
              </span>
              <span className="text-xs text-neutral-400">SKU: {product.sku}</span>
            </div>
            <h1 className="text-2xl font-semibold tracking-tight">{product.name}</h1>
            <p className="text-2xl font-semibold text-neutral-900">
              ${Number(product.price).toFixed(2)}
            </p>
            <p className="text-sm text-neutral-600 leading-relaxed pt-2">{product.description}</p>
          </div>

          <div className="pt-4 border-t border-neutral-200 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-sm">
              {product.stock > 0 ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 font-medium">
                    In Stock ({product.stock} available)
                  </span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4 text-red-600" />
                  <span className="text-red-700 font-medium">Out of Stock</span>
                </>
              )}
            </div>
            <Link
              to="/assistant"
              state={{
                productContext: {
                  id: product.id,
                  name: product.name,
                  sku: product.sku,
                  price: Number(product.price),
                  category_name: product.category_name,
                  stock: product.stock,
                },
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-neutral-900 text-white text-sm font-medium hover:bg-neutral-800 transition-colors"
            >
              <Bot className="w-4 h-4" />
              Ask AI About This
            </Link>
          </div>
        </div>
      </div>

      {relatedProducts.length > 0 && (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight">Related in {product.category_name}</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {relatedProducts.map((rel) => (
              <Link
                key={rel.id}
                to={`/products/${rel.id}`}
                className="bg-white rounded-xl border border-neutral-200 p-4 hover:border-neutral-300 transition-colors flex flex-col justify-between space-y-2"
              >
                <div>
                  <p className="text-xs text-neutral-500">SKU {rel.sku}</p>
                  <h3 className="text-sm font-semibold text-neutral-900 mt-0.5 line-clamp-1">
                    {rel.name}
                  </h3>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-neutral-100">
                  <span className="text-sm font-semibold">${Number(rel.price).toFixed(2)}</span>
                  <span className="text-xs text-neutral-500">{rel.stock} in stock</span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

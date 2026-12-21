import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, ShoppingCart, Check } from 'lucide-react';
import { useProducts, useCategories } from '@/hooks/useQueries';
import { useCartStore } from '@/store/cart.store';
import { useAuthStore } from '@/store/auth.store';
import { PageLoader, Price, StatusBadge, Pagination } from '@/components/ui';
import type { Product } from '@/types';

export const RetailerCatalog = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const { data, isLoading } = useProducts({ page, search: search || undefined, category: category || undefined });
  const { data: categories } = useCategories();
  const { addProduct, items } = useCartStore();
  const { user } = useAuthStore();

  const isInCart = (productId: string) => items.some(i => i.product?._id === productId);

  return (
    <div className="flex flex-col gap-5">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="section-title text-xl">Product Catalog</h1>
          <p className="text-white/30 text-sm mt-0.5">Wholesale pricing — your exclusive rates</p>
        </div>
      </div>

      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input className="input pl-9" placeholder="Search products..." value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-44" value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">All Categories</option>
          {(categories as any[])?.map((c: any) => <option key={c._id} value={c._id}>{c.name}</option>)}
        </select>
      </div>

      {isLoading ? <PageLoader /> : (
        <>
          <div className="grid grid-cols-3 gap-4">
            {data?.data?.map((product: Product, i: number) => (
              <motion.div key={product._id}
                initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="glass p-5 flex flex-col transition-all hover:-translate-y-1">
                <div className="w-full h-36 rounded-xl bg-white/[0.03] flex items-center justify-center text-5xl mb-4">
                  {product.thumbnail
                    ? <img src={product.thumbnail} alt={product.name} className="w-full h-full object-contain rounded-xl" />
                    : '📦'
                  }
                </div>

                <div className="flex-1">
                  <div className="font-semibold text-sm leading-snug mb-1">{product.name}</div>
                  <div className="font-mono text-xs text-white/30 mb-3">{product.sku}</div>

                  {/* Price comparison */}
                  <div className="bg-white/[0.03] rounded-xl p-3 mb-4">
                    <div className="flex justify-between mb-2">
                      <span className="text-xs text-white/30">MRP</span>
                      <span className="font-mono text-xs line-through text-white/20">₹{product.prices.retail}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-xs text-gold font-semibold">Your Price</span>
                      <Price amount={product.prices.wholesale} className="text-base text-gold" />
                    </div>
                    <div className="text-[10px] text-emerald text-right mt-1">
                      Save {Math.round((1 - product.prices.wholesale / product.prices.retail) * 100)}%
                    </div>
                  </div>

                  <div className="flex items-center justify-between mb-4">
                    <StatusBadge status={product.stockStatus} />
                    <span className="text-xs text-white/30">Stock: {product.stock}</span>
                  </div>
                </div>

                <button
                  disabled={product.stock === 0}
                  onClick={() => addProduct(product, 1, 'retailer')}
                  className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                    isInCart(product._id)
                      ? 'bg-emerald/10 text-emerald border border-emerald/20'
                      : product.stock === 0
                      ? 'bg-white/[0.04] text-white/20 cursor-not-allowed'
                      : 'bg-gold/10 text-gold border border-gold/20 hover:bg-gold/20'
                  }`}>
                  {isInCart(product._id)
                    ? <><Check size={14} /> In Cart</>
                    : product.stock === 0
                    ? 'Out of Stock'
                    : <><ShoppingCart size={14} /> Add to Cart</>
                  }
                </button>
              </motion.div>
            ))}
          </div>
          {data?.pagination && (
            <Pagination page={data.pagination.page} pages={data.pagination.pages} onChange={setPage} />
          )}
        </>
      )}
    </div>
  );
};

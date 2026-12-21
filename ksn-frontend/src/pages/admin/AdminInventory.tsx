import React, { useState } from 'react';
import { Plus, Search, Edit2, Trash2, Upload } from 'lucide-react';
import { PageLoader, StatusBadge, Price, Modal, EmptyState, Pagination } from '@/components/ui';
import type { Product } from '@/types';
import {
  useProducts,
  useDeleteProduct,
  useCategories,
  useCreateProduct,
  useUpdateProduct
} from '@/hooks/useQueries';

export const AdminInventory = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<Product | null>(null);

  const { data, isLoading } = useProducts({ page, search: search || undefined, category: categoryFilter || undefined });
  const { data: categories } = useCategories();
  const deleteMutation = useDeleteProduct();

  const handleDelete = async (id: string) => {
    if (window.confirm('Deactivate this product?')) {
      await deleteMutation.mutateAsync(id);
    }
  };

  return (
    <div className="flex flex-col gap-5 animate-fade-up">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="section-title text-xl">Inventory</h1>
          <p className="text-white/30 text-sm mt-0.5">Manage your product catalog</p>
        </div>
        <button onClick={() => { setEditProduct(null); setShowForm(true); }} className="btn-primary flex items-center gap-2">
          <Plus size={15} /> Add Product
        </button>
      </div>

      {/* Filters */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30" />
          <input className="input pl-9" placeholder="Search products..." value={search}
            onChange={e => setSearch(e.target.value)} />
        </div>
        <select className="input w-44" value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
          <option value="">All Categories</option>
          {(categories as any[])?.map((c: any) => (
            <option key={c._id} value={c._id}>{c.name}</option>
          ))}
        </select>
      </div>

      {/* Table */}
      {isLoading ? (
        <PageLoader />
      ) : (
        <div className="glass overflow-hidden">
          <table className="w-full">
            <thead>
              <tr className="bg-white/[0.02] border-b border-white/[0.06]">
                {['Product', 'SKU', 'Category', 'Retail', 'Wholesale', 'Stock', 'Status', 'Actions'].map(h => (
                  <th key={h} className="table-header text-left">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data?.data?.length === 0 && (
                <tr><td colSpan={8}><EmptyState icon="📦" title="No products found" /></td></tr>
              )}
              {data?.data?.map((product: Product) => (
                <tr key={product._id} className="table-row">
                  <td className="table-cell">
                    <div className="flex items-center gap-3">
                      {product.thumbnail ? (
                        <img src={product.thumbnail} alt={product.name} className="w-9 h-9 rounded-lg object-cover" />
                      ) : (
                        <div className="w-9 h-9 rounded-lg bg-white/[0.04] flex items-center justify-center text-lg">📦</div>
                      )}
                      <span className="font-medium text-sm">{product.name}</span>
                    </div>
                  </td>
                  <td className="table-cell font-mono text-xs text-black">{product.sku}</td>
                  <td className="table-cell">
                    <span className="tag tag-accent text-[10px]">
                      {(product.category as any)?.name || '—'}
                    </span>
                  </td>
                  <td className="table-cell"><Price amount={product.prices.retail} className="text-sm" /></td>
                  <td className="table-cell"><Price amount={product.prices.wholesale} className="text-sm text-gold" /></td>
                  <td className="table-cell">
                    <span className={`font-mono text-sm ${product.stock === 0 ? 'text-coral' : product.stock <= 10 ? 'text-gold' : 'text-black'}`}>
                      {product.stock === 0 ? 'Out' : product.stock}
                    </span>
                  </td>
                  <td className="table-cell"><StatusBadge status={product.stockStatus} /></td>
                  <td className="table-cell">
                    <div className="flex gap-1">
                      <button onClick={() => { setEditProduct(product); setShowForm(true); }}
                        className="p-2 rounded-lg bg-accent/10 hover:bg-accent/10 text-black/55 hover:text-accent transition-colors">
                        <Edit2 size={13} />
                      </button>
                      <button onClick={() => handleDelete(product._id)}
                        className="p-2 rounded-lg bg-coral/10  hover:bg-coral/10 text-black/55 hover:text-coral transition-colors">
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {data?.pagination && (
            <div className="p-4 border-t border-white/[0.04]">
              <Pagination page={data.pagination.page} pages={data.pagination.pages} onChange={setPage} />
            </div>
          )}
        </div>
      )}

      {/* Product Form Modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)}
        title={editProduct ? 'Edit Product' : 'Add Product'}>
        <ProductForm product={editProduct} onSuccess={() => setShowForm(false)} categories={categories as any[]} />
      </Modal>
    </div>
  );
};

// ─── Product Form ─────────────────────────────────────────────────────────────
const ProductForm = ({ product, onSuccess, categories }: {
  product: Product | null; onSuccess: () => void; categories: any[];
}) => {

  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const [images, setImages] = useState<File[]>([]);
  const [formData, setFormData] = useState({
    name: product?.name || '',
    sku: product?.sku || '',
    category: (product?.category as any)?._id || '',
    description: product?.description || '',
    retailPrice: product?.prices.retail || '',
    wholesalePrice: product?.prices.wholesale || '',
    stock: product?.stock ?? '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const fd = new FormData();
    fd.append('name', formData.name);
    fd.append('sku', formData.sku);
    fd.append('category', formData.category);
    fd.append('description', formData.description);
    fd.append('prices[retail]', String(formData.retailPrice));
    fd.append('prices[wholesale]', String(formData.wholesalePrice));
    fd.append('stock', String(formData.stock));

    images.forEach((img) => fd.append('images', img));

    try {
      if (product) {
        await updateMutation.mutateAsync({
          id: product._id,
          data: fd
        });
      } else {
        await createMutation.mutateAsync(fd);
      }

      onSuccess();
    } catch (error) {
      console.error(error);
    }



  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <div>
        <label className="label">Product Name</label>
        <input className="input" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} required />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className="label">SKU</label>
          <input className="input font-mono" value={formData.sku} onChange={e => setFormData({ ...formData, sku: e.target.value })} required />
        </div>
        <div>
          <label className="label">Category</label>
          <select className="input" value={formData.category} onChange={e => setFormData({ ...formData, category: e.target.value })} required>
            <option value="">Select...</option>
            {categories?.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div>
          <label className="label">Retail Price</label>
          <input className="input" type="number" value={formData.retailPrice} onChange={e => setFormData({ ...formData, retailPrice: e.target.value })} required />
        </div>
        <div>
          <label className="label">Wholesale</label>
          <input className="input" type="number" value={formData.wholesalePrice} onChange={e => setFormData({ ...formData, wholesalePrice: e.target.value })} required />
        </div>
        <div>
          <label className="label">Stock</label>
          <input className="input" type="number" value={formData.stock} onChange={e => setFormData({ ...formData, stock: e.target.value })} />
        </div>
      </div>
      <div>
        <label className="label">Description</label>
        <textarea className="input resize-none" rows={3} value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
      </div>
      <div className="border-2 border-dashed border-white/[0.06] rounded-xl p-6 flex flex-col items-center gap-2 cursor-pointer hover:border-accent/30 hover:bg-accent/5 transition-all">
        <Upload size={20} className="text-white/30" />
        <span className="text-sm text-white/30">Drop images or click to upload</span>
        <input
          type="file"
          multiple
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            if (e.target.files) {
              setImages(Array.from(e.target.files));
            }
          }}
        />
      </div>
      <div className="flex gap-3 pt-2">
        <button type="submit" className="btn-primary flex-1">{product ? 'Update Product' : 'Create Product'}</button>
      </div>
    </form>
  );
};

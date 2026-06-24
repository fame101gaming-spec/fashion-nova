'use client';

import React, { useState } from 'react';
import { ProductForm } from './ProductForm';
import { deleteProduct } from '@/lib/actions/product';
import { toast } from 'sonner';
import { 
  Plus, Package, MoreVertical, Edit2, Trash2, Eye, 
  TrendingUp, TrendingDown, X, ShoppingCart
} from 'lucide-react';

type ProductData = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  price: number;
  stock: number;
  evaluationValue: number;
  status: string;
  remarks: string | null;
  categoryId: string | null;
  images: string[];
  richDescription: string | null;
  isFeatured: boolean;
  createdAt: Date;
  orderCount: number;
};

type CategoryData = {
  id: string;
  name: string;
};

export function ProductPageClient({ products, categories = [] }: { products: ProductData[], categories?: CategoryData[] }) {
  const [showForm, setShowForm] = useState(false);
  const [editProduct, setEditProduct] = useState<ProductData | null>(null);
  const [viewProduct, setViewProduct] = useState<ProductData | null>(null);
  const [menuOpen, setMenuOpen] = useState<string | null>(null);

  const activeProducts = products.filter(p => p.status === 'Active').length;
  const totalStock = products.reduce((sum, p) => sum + p.stock, 0);
  const avgPrice = products.length > 0 ? (products.reduce((sum, p) => sum + p.price, 0) / products.length).toFixed(2) : '0.00';

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this product?')) return;
    try {
      await deleteProduct(id);
      toast.success('Product deleted');
    } catch {
      toast.error('Failed to delete product');
    }
    setMenuOpen(null);
  }

  return (
    <div className="p-6 max-w-[1400px] mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Product Management</h1>
          <p className="text-zinc-500 text-sm mt-1">Manage platform products and evaluation items</p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditProduct(null); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-semibold"
        >
          <Plus size={16} /> Add Product
        </button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MiniStat label="Total Products" value={products.length} icon={Package} />
        <MiniStat label="Active Products" value={activeProducts} icon={Eye} color="emerald" />
        <MiniStat label="Total Stock" value={totalStock} icon={ShoppingCart} color="indigo" />
        <MiniStat label="Avg. Price" value={`$${avgPrice}`} icon={TrendingUp} color="amber" />
      </div>

      {/* Product Grid */}
      {products.length === 0 ? (
        <div className="bg-[#111]/80 border border-white/[0.06] rounded-xl p-16 text-center">
          <Package size={48} className="text-zinc-700 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-zinc-400">No Products Yet</h3>
          <p className="text-sm text-zinc-600 mt-1">Click &quot;Add Product&quot; to create your first product.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {products.map((product) => (
            <div
              key={product.id}
              className="bg-[#111]/80 border border-white/[0.06] rounded-xl overflow-hidden hover:border-white/10 transition-all group"
            >
              {/* Image */}
              <div className="aspect-[16/10] bg-white/[0.02] relative overflow-hidden">
                {product.imageUrl ? (
                  <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Package size={40} className="text-zinc-700" />
                  </div>
                )}
                {/* Status Badge */}
                <span className={`absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-full ${product.status === 'Active' ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'}`}>
                  {product.status}
                </span>
                {/* Eval Badge */}
                <span className={`absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5 ${product.evaluationValue >= 0 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'}`}>
                  {product.evaluationValue >= 0 ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                  {product.evaluationValue >= 0 ? '+' : ''}{product.evaluationValue}
                </span>
                {/* More Menu */}
                <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity" style={{ right: '8px', top: '30px' }}>
                  <button 
                    onClick={() => setMenuOpen(menuOpen === product.id ? null : product.id)}
                    className="w-7 h-7 rounded-full bg-black/60 backdrop-blur flex items-center justify-center hover:bg-black/80 transition-colors"
                  >
                    <MoreVertical size={14} className="text-white" />
                  </button>
                  {menuOpen === product.id && (
                    <div className="absolute right-0 mt-1 bg-[#1e1e1e] border border-white/10 rounded-lg shadow-xl py-1 min-w-[120px] z-50">
                      <button onClick={() => { setViewProduct(product); setMenuOpen(null); }} className="flex items-center gap-2 w-full px-3 py-2 text-xs text-zinc-300 hover:bg-white/10">
                        <Eye size={12} /> View
                      </button>
                      <button onClick={() => { setEditProduct(product); setShowForm(true); setMenuOpen(null); }} className="flex items-center gap-2 w-full px-3 py-2 text-xs text-zinc-300 hover:bg-white/10">
                        <Edit2 size={12} /> Edit
                      </button>
                      <button onClick={() => handleDelete(product.id)} className="flex items-center gap-2 w-full px-3 py-2 text-xs text-red-400 hover:bg-white/10">
                        <Trash2 size={12} /> Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Card Body */}
              <div className="p-4">
                <h3 className="text-sm font-semibold text-white truncate">{product.name}</h3>
                {product.description && (
                  <p className="text-[11px] text-zinc-500 mt-1 line-clamp-2">{product.description}</p>
                )}
                <div className="flex justify-between items-center mt-3 pt-3 border-t border-white/5">
                  <div>
                    <p className="text-lg font-bold text-white">${product.price.toFixed(2)}</p>
                    <p className="text-[10px] text-zinc-600">Stock: {product.stock}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-zinc-400">{product.orderCount} orders</p>
                    {product.remarks && (
                      <p className="text-[10px] text-zinc-600 truncate max-w-[100px]">{product.remarks}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Product Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setShowForm(false)}>
          <div className="bg-[#1a1a1a] border border-white/10 rounded-xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-bold text-white">{editProduct ? 'Edit Product' : 'Add New Product'}</h2>
              <button onClick={() => setShowForm(false)} className="text-zinc-500 hover:text-white transition-colors">
                <X size={18} />
              </button>
            </div>
            <ProductForm
              initialData={editProduct ? {
                id: editProduct.id,
                name: editProduct.name,
                description: editProduct.description ?? '',
                imageUrl: editProduct.imageUrl ?? '',
                price: editProduct.price,
                stock: editProduct.stock,
                evaluationValue: editProduct.evaluationValue,
                status: editProduct.status,
                remarks: editProduct.remarks ?? '',
                categoryId: editProduct.categoryId,
                images: editProduct.images,
                richDescription: editProduct.richDescription,
                isFeatured: editProduct.isFeatured,
              } : undefined}
              categories={categories}
              onComplete={() => setShowForm(false)}
            />
          </div>
        </div>
      )}

      {/* View Product Detail Modal */}
      {viewProduct && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setViewProduct(null)}>
          <div className="bg-[#1a1a1a] border border-white/10 rounded-xl max-w-md w-full overflow-hidden" onClick={e => e.stopPropagation()}>
            {viewProduct.imageUrl && (
              <img src={viewProduct.imageUrl} alt={viewProduct.name} className="w-full aspect-video object-cover" />
            )}
            <div className="p-6 space-y-3">
              <div className="flex justify-between items-start">
                <h2 className="text-xl font-bold text-white">{viewProduct.name}</h2>
                <button onClick={() => setViewProduct(null)} className="text-zinc-500 hover:text-white"><X size={18} /></button>
              </div>
              {viewProduct.description && <p className="text-sm text-zinc-400">{viewProduct.description}</p>}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/5">
                <InfoItem label="Price" value={`$${viewProduct.price.toFixed(2)}`} />
                <InfoItem label="Stock" value={String(viewProduct.stock)} />
                <InfoItem label="Evaluation Value" value={`${viewProduct.evaluationValue >= 0 ? '+' : ''}${viewProduct.evaluationValue}`} />
                <InfoItem label="Status" value={viewProduct.status} />
                <InfoItem label="Total Orders" value={String(viewProduct.orderCount)} />
                <InfoItem label="Created" value={new Date(viewProduct.createdAt).toLocaleDateString()} />
              </div>
              {viewProduct.remarks && (
                <div className="pt-3 border-t border-white/5">
                  <p className="text-xs text-zinc-500">Remarks: {viewProduct.remarks}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function MiniStat({ label, value, icon: Icon, color = 'blue' }: {
  label: string; value: string | number; icon: React.ElementType; color?: string;
}) {
  const colorMap: Record<string, string> = {
    blue: 'text-blue-400 bg-blue-500/10',
    emerald: 'text-emerald-400 bg-emerald-500/10',
    indigo: 'text-indigo-400 bg-indigo-500/10',
    amber: 'text-amber-400 bg-amber-500/10',
  };
  const cls = colorMap[color] || colorMap.blue;

  return (
    <div className="bg-[#111]/80 border border-white/[0.06] rounded-xl p-4 flex items-center gap-3">
      <div className={`p-2 rounded-lg ${cls}`}><Icon size={18} /></div>
      <div>
        <p className="text-lg font-bold text-white">{value}</p>
        <p className="text-[10px] text-zinc-500">{label}</p>
      </div>
    </div>
  );
}

function InfoItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-[10px] text-zinc-600 uppercase">{label}</p>
      <p className="text-sm font-medium text-white">{value}</p>
    </div>
  );
}

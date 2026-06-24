'use client';

import React, { useState } from 'react';
import { toast } from 'sonner';
import { createProduct, updateProduct } from '@/lib/actions/product';
import { ImageUpload } from '@/components/admin/ImageUpload';

interface ProductFormProps {
  initialData?: {
    id?: string;
    name?: string;
    description?: string;
    imageUrl?: string;
    price?: number;
    stock?: number;
    evaluationValue?: number;
    productType?: string;
    premiumDeductPercent?: number;
    status?: string;
    remarks?: string;
    categoryId?: string | null;
    images?: string[];
    richDescription?: string | null;
    isFeatured?: boolean;
  };
  categories?: { id: string; name: string }[];
  onComplete?: () => void;
}

export function ProductForm({ initialData, categories = [], onComplete }: ProductFormProps) {
  const [loading, setLoading] = useState(false);
  const [imageUrl, setImageUrl] = useState(initialData?.imageUrl || '');
  const [productType, setProductType] = useState(initialData?.productType || 'General');

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setLoading(true);
    try {
      const form = e.currentTarget;
      const formData = new FormData(form);
      
      if (initialData?.id) {
        await updateProduct(initialData.id, formData);
        toast.success('Product updated successfully');
      } else {
        await createProduct(formData);
        toast.success('Product created successfully');
        form.reset();
        setImageUrl('');
      }
      onComplete?.();
    } catch (error: unknown) {
      const msg = error instanceof Error ? error.message : 'Failed to save product';
      toast.error(msg);
    }
    setLoading(false);
  }

  const inputClass = 'w-full bg-black/50 border border-white/10 rounded-lg p-2.5 text-white text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500/30 transition-colors';
  const labelClass = 'block text-xs font-medium text-zinc-400 mb-1.5';

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Image Upload */}
      <div>
        <ImageUpload 
          label="Product Image (Main)" 
          value={imageUrl} 
          onChange={setImageUrl} 
        />
        <input type="hidden" name="imageUrl" value={imageUrl} />
      </div>

      {/* Name and Category */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Product Name *</label>
          <input type="text" name="name" required defaultValue={initialData?.name || ''} placeholder="Enter product name" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Category</label>
          <select name="categoryId" defaultValue={initialData?.categoryId || ''} className={inputClass}>
            <option value="">No Category</option>
            {categories.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Description & Rich Description */}
      <div className="grid grid-cols-1 gap-3">
        <div>
          <label className={labelClass}>Short Description</label>
          <textarea 
            name="description" 
            defaultValue={initialData?.description || ''} 
            placeholder="Brief product description..." 
            rows={2} 
            className={inputClass + ' resize-none'} 
          />
        </div>
        <div>
          <label className={labelClass}>Rich Description (E-commerce Details)</label>
          <textarea 
            name="richDescription" 
            defaultValue={initialData?.richDescription || ''} 
            placeholder="Detailed description, HTML or long text for the product page..." 
            rows={4} 
            className={inputClass + ' resize-none'} 
          />
        </div>
      </div>

      {/* Price & Stock */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Price ($) *</label>
          <input type="number" name="price" step="0.01" required defaultValue={initialData?.price || ''} placeholder="0.00" className={inputClass} />
        </div>
        <div>
          <label className={labelClass}>Stock *</label>
          <input type="number" name="stock" required defaultValue={initialData?.stock ?? 0} placeholder="0" className={inputClass} />
        </div>
      </div>

      {/* Product Type & Status */}
      <div className="grid grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>Product Type *</label>
          <select
            name="productType"
            value={productType}
            onChange={(e) => setProductType(e.target.value)}
            className={inputClass}
          >
            <option value="General">General — earns commission only</option>
            <option value="Premium">Premium — auto deduction + commission</option>
          </select>
        </div>
        <div>
          <label className={labelClass}>Status</label>
          <select name="status" defaultValue={initialData?.status || 'Active'} className={inputClass}>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Premium Deduction (only shown for Premium type) */}
      {productType === 'Premium' && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-4">
          <p className="text-xs font-bold text-rose-400 mb-3 uppercase tracking-widest">Premium Product Settings</p>
          <div>
            <label className={labelClass}>
              Auto Deduction % &nbsp;
              <span className="text-zinc-600 font-normal normal-case tracking-normal">
                (e.g. 50 = 50% of price deducted from user balance)
              </span>
            </label>
            <input
              type="number"
              name="premiumDeductPercent"
              step="0.01"
              min="1"
              max="100"
              required
              defaultValue={initialData?.premiumDeductPercent ?? 50}
              placeholder="50"
              className={inputClass}
            />
            <p className="text-[10px] text-rose-400/70 mt-1">
              Example: Price $1,200 with 50% → user balance deducted by $600. Commission is still earned on top.
            </p>
          </div>
          <div className="mt-4">
            <label className={labelClass}>
              Fixed deduction — legacy &quot;minus&quot; mode{' '}
              <span className="text-zinc-600 font-normal normal-case tracking-normal">
                (optional). Enter a <strong className="text-rose-300">negative</strong> number for an exact USD deduction
                (e.g. <code className="text-zinc-400">-1000</code> = deduct $1,000). Leave <strong>0</strong> to use only the % above.
              </span>
            </label>
            <input
              type="number"
              name="evaluationValue"
              step="any"
              defaultValue={
                initialData?.evaluationValue !== undefined && initialData.evaluationValue < 0
                  ? initialData.evaluationValue
                  : 0
              }
              className={inputClass}
            />
            <p className="text-[10px] text-zinc-500 mt-1">
              When this is negative, the % field is ignored for the deduction amount (code uses the absolute value).
            </p>
          </div>
        </div>
      )}

      {productType === 'General' && <input type="hidden" name="evaluationValue" value="0" />}

      {/* Remarks & Featured */}
      <div className="grid grid-cols-2 gap-3 pb-2 items-center">
        <div>
          <label className={labelClass}>Remarks</label>
          <input type="text" name="remarks" defaultValue={initialData?.remarks || ''} placeholder="Optional notes..." className={inputClass} />
        </div>
        <div className="flex items-center gap-2 mt-4">
          <input 
            type="checkbox" 
            id="isFeatured"
            name="isFeatured" 
            value="true"
            defaultChecked={initialData?.isFeatured} 
            className="w-4 h-4 rounded border-white/20 bg-black/50 text-blue-500 focus:ring-blue-500/50" 
          />
          <label htmlFor="isFeatured" className="text-sm font-medium text-white select-none cursor-pointer">
            Feature on Home Page
          </label>
        </div>
      </div>

      {/* Submit */}
      <div className="pt-2">
        <button
          type="submit"
          disabled={loading}
          className="w-full py-2.5 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 text-sm"
        >
          {loading ? 'Saving...' : initialData?.id ? 'Update Product' : 'Create Product'}
        </button>
      </div>
    </form>
  );
}

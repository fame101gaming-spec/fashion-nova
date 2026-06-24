'use client';

import React, { useState } from 'react';
import { createBanner, updateBanner, deleteBanner } from '@/lib/actions/adminStore';
import { Plus, Edit2, Trash2, X, Image as ImageIcon } from 'lucide-react';
import { ImageUpload } from '@/components/admin/ImageUpload';

type Banner = {
  id: string;
  title: string;
  imageUrl: string;
  link: string | null;
  position: number;
  status: string;
  createdAt: Date;
};

export function BannerPageClient({ banners }: { banners: Banner[] }) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState<Banner | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      const formData = new FormData(e.currentTarget);
      if (editingBanner) {
        formData.append('status', (e.currentTarget.elements.namedItem('status') as HTMLSelectElement).value);
        await updateBanner(editingBanner.id, formData);
      } else {
        await createBanner(formData);
      }
      setIsModalOpen(false);
      setEditingBanner(null);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to save banner');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string, title: string) => {
    if (confirm(`Are you sure you want to delete banner "${title}"?`)) {
      try {
        await deleteBanner(id);
      } catch (err: unknown) {
        alert(err instanceof Error ? err.message : 'Failed to delete banner');
      }
    }
  };

  return (
    <div className="p-6 md:p-8 max-w-7xl mx-auto space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Home Banners</h1>
          <p className="text-zinc-400 mt-1">Manage promotional banners on the storefront homepage.</p>
        </div>
        <button
          onClick={() => { setEditingBanner(null); setImageUrl(''); setIsModalOpen(true); }}
          className="flex items-center gap-2 bg-primary text-black px-4 py-2 rounded-md font-medium hover:bg-primary/90 transition-colors"
        >
          <Plus size={18} />
          Add Banner
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {banners.length === 0 ? (
          <div className="bg-[#111] border border-white/10 rounded-xl p-12 text-center text-zinc-500">
            <ImageIcon className="mx-auto h-12 w-12 text-zinc-600 mb-4" />
            <p className="text-lg font-medium text-white mb-1">No banners found</p>
            <p>Get started by generating your first promotional banner.</p>
          </div>
        ) : (
          banners.map((banner) => (
            <div key={banner.id} className="bg-[#111] border border-white/10 rounded-xl overflow-hidden shadow-2xl flex flex-col md:flex-row">
              <div className="w-full md:w-1/3 aspect-[21/9] md:aspect-auto bg-black relative">
                <img 
                  src={banner.imageUrl} 
                  alt={banner.title} 
                  className="w-full h-full object-cover absolute inset-0" 
                />
              </div>
              <div className="p-6 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-xl font-bold text-white">{banner.title}</h3>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      banner.status === 'Active' 
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                        : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                    }`}>
                      {banner.status}
                    </span>
                  </div>
                  {banner.link && (
                    <p className="text-sm text-zinc-400 mb-4">
                      <span className="font-semibold text-zinc-300">Link: </span> {banner.link}
                    </p>
                  )}
                  <p className="text-sm text-zinc-400">
                    <span className="font-semibold text-zinc-300">Position: </span> {banner.position}
                  </p>
                </div>
                
                <div className="flex items-center justify-end gap-3 mt-6">
                  <button
                    onClick={() => { setEditingBanner(banner); setImageUrl(banner.imageUrl); setIsModalOpen(true); }}
                    className="flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white rounded-lg transition-colors text-sm font-medium"
                  >
                    <Edit2 size={14} /> Edit
                  </button>
                  <button
                    onClick={() => handleDelete(banner.id, banner.title)}
                    className="flex items-center gap-2 px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-500 rounded-lg transition-colors text-sm font-medium"
                  >
                    <Trash2 size={14} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#111] border border-white/10 rounded-xl w-full max-w-md shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-white/10 flex items-center justify-between">
              <h2 className="text-lg font-bold text-white">
                {editingBanner ? 'Edit Banner' : 'Add Banner'}
              </h2>
              <button 
                onClick={() => { setIsModalOpen(false); setEditingBanner(null); setImageUrl(''); }}
                className="text-zinc-500 hover:text-white transition-colors"
              >
                <X size={20} />
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-500 text-sm">
                  {error}
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Banner Title *</label>
                <input
                  name="title"
                  type="text"
                  required
                  defaultValue={editingBanner?.title}
                  className="w-full bg-black border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary/50"
                  placeholder="e.g. Summer Sale 50% Off"
                />
              </div>

              <div className="space-y-2">
                <ImageUpload 
                  label="Banner Image * (16:9 recommended)"
                  value={imageUrl}
                  onChange={setImageUrl}
                />
                <input type="hidden" name="imageUrl" value={imageUrl} />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Target Link (Optional)</label>
                <input
                  name="link"
                  type="text"
                  defaultValue={editingBanner?.link || ''}
                  className="w-full bg-black border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary/50"
                  placeholder="/category/summer"
                />
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium text-zinc-300">Sort Position</label>
                <input
                  name="position"
                  type="number"
                  defaultValue={editingBanner?.position || 0}
                  className="w-full bg-black border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary/50"
                />
              </div>

              {editingBanner && (
                <div className="space-y-2">
                  <label className="text-sm font-medium text-zinc-300">Status</label>
                  <select
                    name="status"
                    defaultValue={editingBanner.status}
                    className="w-full bg-black border border-white/10 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-primary/50"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>
              )}

              <div className="pt-4 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => { setIsModalOpen(false); setEditingBanner(null); setImageUrl(''); }}
                  className="px-4 py-2 rounded-lg text-sm font-medium text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isLoading}
                  className="px-4 py-2 rounded-lg text-sm font-medium bg-primary text-black hover:bg-primary/90 transition-colors disabled:opacity-50"
                >
                  {isLoading ? 'Saving...' : 'Save Banner'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

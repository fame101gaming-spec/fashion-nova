import React from 'react';
import { Header } from '@/components/layout/Header';
import { AdminSidebar } from '@/components/admin/AdminSidebar';

export default function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-black">
      <Header role="admin" />
      <div className="flex bg-black">
        <AdminSidebar />
        <main className="flex-1 w-full md:pl-64 transition-all pb-12 box-border">
          {children}
        </main>
      </div>
    </div>
  );
}

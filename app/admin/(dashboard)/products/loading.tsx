import React from 'react';

export default function Loading() {
  return (
    <div className="p-8 animate-pulse">
      <div className="h-10 bg-gray-200 rounded w-1/3 mb-8"></div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1 h-96 bg-gray-50 rounded-lg"></div>
        <div className="lg:col-span-2 h-96 bg-gray-50 rounded-lg"></div>
      </div>
    </div>
  );
}

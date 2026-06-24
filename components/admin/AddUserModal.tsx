'use client';

import React, { useState } from 'react';
import { Plus } from 'lucide-react';
import { Modal } from '../ui/Modal';
import { UserForm } from './UserForm';

export function AddUserModal() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button 
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-blue-700 shadow-lg shadow-blue-600/20 active:scale-95 transition-all"
      >
        <Plus size={18} />
        <span>Add User</span>
      </button>

      <Modal 
        isOpen={isOpen} 
        onClose={() => setIsOpen(false)} 
        title="Add User | Add Practice Account"
        maxWidth="max-w-4xl"
      >
        <UserForm onComplete={() => setIsOpen(false)} />
      </Modal>
    </>
  );
}

'use client';

import React from 'react';
import { Modal } from '../ui/Modal';
import { AddDebitForm } from './AddDebitForm';

interface AddDebitModalProps {
  user: any;
  isOpen: boolean;
  onClose: () => void;
}

export function AddDebitModal({ user, isOpen, onClose }: AddDebitModalProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Add Debit - ${user?.username}`} maxWidth="max-w-xl">
      <AddDebitForm userId={user?.id} onComplete={onClose} />
    </Modal>
  );
}

export const dynamic = 'force-dynamic';
import React from 'react';
import prisma from '@/lib/prisma';
import { UserTableClient } from '@/components/admin/UserTableClient';
import { AddUserModal } from '@/components/admin/AddUserModal';
import { GlobalInviteCodeCard } from '@/components/admin/GlobalInviteCodeCard';
import { adminGetGlobalInviteCode } from '@/lib/actions/adminFeatures';
import { Prisma } from '@prisma/client';

interface UserWithOrders {
  id: string;
  username: string;
  phone: string;
  balance: Prisma.Decimal;
  status: string;
  membershipLevel: string;
  createdAt: Date;
  availableDailyOrders: number;
  credibility: Prisma.Decimal;
  invitationCode: string;
  isTrainingAccount: boolean;
  negativeTriggerIndex: number | null;
  dailyResetAt: Date | null;
  batchNextSlot: number;
  referredById: string | null;
  referredBy: {
    id: string;
    username: string;
  } | null;
}

export default async function UserAdminPage() {
  const { code: platformInviteCode } = await adminGetGlobalInviteCode();

  const rawUsers = await prisma.user.findMany({
    where: { role: 'user' },
    orderBy: { createdAt: 'desc' },
    select: {
      id: true,
      username: true,
      phone: true,
      balance: true,
      status: true,
      membershipLevel: true,
      createdAt: true,
      availableDailyOrders: true,
      credibility: true,
      invitationCode: true,
      isTrainingAccount: true,
      negativeTriggerIndex: true,
      dailyResetAt: true,
      batchNextSlot: true,
      referredById: true,
      referredBy: {
        select: {
          id: true,
          username: true,
        }
      },
    }
  });

  // Plain JSON-serializable objects only (no Prisma.Decimal in nested arrays — breaks RSC → client props).
  const users = (rawUsers as unknown as UserWithOrders[]).map((u) => {
    const limit = u.availableDailyOrders ?? 30;
    const batchProgress =
      (u.batchNextSlot ?? 1) > limit
        ? limit
        : Math.max(0, (u.batchNextSlot ?? 1) - 1);
    const roundComplete = (u.batchNextSlot ?? 1) > limit;
    return {
      id: u.id,
      username: u.username,
      phone: u.phone,
      balance: Number(u.balance),
      status: u.status,
      membershipLevel: u.membershipLevel,
      createdAt: u.createdAt,
      availableDailyOrders: u.availableDailyOrders,
      credibility: Number(u.credibility),
      invitationCode: u.invitationCode,
      isTrainingAccount: u.isTrainingAccount,
      negativeTriggerIndex: u.negativeTriggerIndex,
      dailyResetAt: u.dailyResetAt,
      referredById: u.referredById,
      referredBy: u.referredBy
        ? { id: u.referredBy.id, username: u.referredBy.username }
        : null,
      takingOrderToday: batchProgress,
      batchProgress,
      roundComplete,
      todayCommission: 0,
    };
  });

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-white">Member Management</h1>
        <div className="flex gap-2">
          <AddUserModal />
        </div>
      </div>

      <GlobalInviteCodeCard initialCode={platformInviteCode} />

      <UserTableClient
        users={users}
        hasPublicPlatformInvite={Boolean(platformInviteCode?.trim().length)}
      />
    </div>
  );
}

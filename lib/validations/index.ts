import { z } from 'zod';

export const UserSchema = z.object({
  id: z.string().uuid().optional(),
  username: z.string().min(3, "Username must be at least 3 characters").max(20, "Username must be at most 20 characters"),
  balance: z.number(),
  status: z.enum(["Active", "Inactive"]),
  membershipLevel: z.enum(["New Comer", "Evaluator", "Active"]),
  paymentPassword: z.string().min(6, "Payment password must be at least 6 characters"),
  winningAmount: z.number(),
});

export const ProductSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1, "Product name is required"),
  description: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
  price: z.number().positive("Price must be positive"),
  stock: z.number().int().nonnegative("Stock cannot be negative"),
  evaluationValue: z.number().default(0),
  productType: z.enum(["General", "Premium"]).default("General"),
  premiumDeductPercent: z.number().min(1).max(100).default(50),
  status: z.enum(["Active", "Inactive"]),
  remarks: z.string().optional().nullable(),
  categoryId: z.string().optional().nullable(),
  images: z.array(z.string()).default([]),
  richDescription: z.string().optional().nullable(),
  isFeatured: z.boolean().default(false),
});

export const TransactionSchema = z.object({
  id: z.string().uuid().optional(),
  userId: z.string().uuid(),
  type: z.enum(["Evaluation", "Debit", "Credit", "Reward", "Deduction"]),
  amount: z.number(),
  remark: z.string(),
  timestamp: z.date().optional(),
});

export const AuditLogSchema = z.object({
  id: z.string().uuid().optional(),
  adminId: z.string(),
  action: z.string(),
  targetId: z.string().optional().nullable(),
  details: z.string(),
  timestamp: z.date().optional(),
});

export type UserInput = z.infer<typeof UserSchema>;
export type ProductInput = z.infer<typeof ProductSchema>;
export type TransactionInput = z.infer<typeof TransactionSchema>;
export type AuditLogInput = z.infer<typeof AuditLogSchema>;

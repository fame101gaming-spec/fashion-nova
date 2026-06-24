# Data Model: Product Evaluation Platform (Type Safe)

## Prisma Schema Models

### model User
- `id` (String, @id, @default(uuid()))
- `username` (String, @unique)
- `balance` (Decimal, @default(0))
- `status` (String, @default("Inactive"))
- `membershipLevel` (String, @default("New Comer"))
- `paymentPassword` (String)
- `winningAmount` (Decimal, @default(0))
- `createdAt` (DateTime, @default(now()))
- `transactions` (Transaction[])

### model Product
- `id` (String, @id, @default(uuid()))
- `name` (String)
- `price` (Decimal)
- `stock` (Int)
- `evaluationValue` (Decimal)
- `status` (String, @default("Active"))
- `remarks` (String?)
- `createdAt` (DateTime, @default(now()))

## Zod Validation Schemas (lib/validations/)

### UserSchema
```typescript
import { z } from 'zod';
export const UserSchema = z.object({
  username: z.string().min(3).max(20),
  paymentPassword: z.string().min(6),
  membershipLevel: z.enum(["New Comer", "Evaluator", "Active"]),
});
```

### ProductSchema
```typescript
import { z } from 'zod';
export const ProductSchema = z.object({
  name: z.string().min(1),
  price: z.number().positive(),
  evaluationValue: z.number(), // signed
  status: z.enum(["Active", "Inactive"]),
});
```

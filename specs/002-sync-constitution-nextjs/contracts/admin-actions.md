# Admin Action Contracts

## `updateProduct(id: string, data: ProductUpdateInput)`
- **Role**: Admin Only
- **Constraint**: Must log to `AuditLog`.
- **Logic**: If `evaluationValue` is changed, all subsequent user evaluations must use the new value.

## `activateUser(userId: string)`
- **Role**: Admin Only
- **Constraint**: Must log to `AuditLog`.
- **Logic**: Set `status` to "Active". Mandatory remark required for manual verification.

## `adjustBalance(userId: string, type: 'Credit'|'Debit', amount: number, remark: string)`
- **Role**: Admin Only
- **Constraint**: Must create a `Transaction` and log to `AuditLog`.

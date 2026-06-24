# User Action Contracts

## `evaluateProduct(productId: string)`
- **Role**: Active User Only
- **Logic**:
  1. Fetch `evaluationValue` from the current Product state.
  2. Create a `Transaction` of type 'Evaluation'.
  3. Update User `balance` by adding the signed `evaluationValue`.
- **Success Criteria**: Balance update must be atomic.

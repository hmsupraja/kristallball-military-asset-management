# Assessment Test Plan

## Authentication
- Login with all three demo accounts.
- Verify invalid credentials return 401.
- Verify missing/invalid JWT returns 401.

## RBAC
- Admin can view both bases.
- Base Commander can only view Fort Alpha.
- Logistics Officer can access purchases/transfers.
- Logistics Officer receives 403 for assignment/expenditure endpoints.

## Purchases
- Create a positive-quantity purchase.
- Verify asset quantity increases.
- Verify purchase history contains the record.
- Verify an AuditLog record is created.

## Transfers
- Transfer stock from Fort Alpha to Fort Bravo.
- Verify source quantity decreases and destination quantity increases.
- Verify transfer is one transaction.
- Try transferring more than available and verify 409 with no partial update.
- Verify an AuditLog record is created.

## Assignments / Expenditures
- Record an assignment and verify stock decreases.
- Record an expenditure and verify stock decreases.
- Attempt a quantity greater than available stock and verify 409.

## Dashboard
- Verify Opening, Net Movement, Assigned, Expended and Closing metrics.
- Verify `Closing = Opening + Net Movement - Assigned - Expended`.

# Kristallball Submission Documentation

## Architecture

```text
React + Vite + Tailwind
        |
      Axios
        |
   Express REST API
        |
 JWT + RBAC middleware
        |
      Prisma ORM
        |
    PostgreSQL
```

## Roles

| Capability | Admin | Base Commander | Logistics Officer |
|---|---|---|---|
| Global dashboard | Yes | No | Base scoped |
| View assigned base | Yes | Yes | Yes |
| Purchases | Yes | Yes | Yes |
| Transfers | Yes | Yes | Yes |
| Assignments | Yes | Yes | No |
| Expenditures | Yes | Yes | No |
| Audit logs | Yes | No | No |

## API Endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/auth/login` | Authenticate user and issue JWT |
| GET | `/api/assets/inventory` | Dashboard inventory and movement metrics |
| GET | `/api/purchases` | Purchase history |
| POST | `/api/purchases` | Record purchase |
| GET | `/api/transfers` | Transfer history |
| POST | `/api/transfers` | Atomic cross-base transfer |
| GET | `/api/activity/assignments` | Assignment history |
| POST | `/api/activity/assignments` | Record assignment |
| GET | `/api/activity/expenditures` | Expenditure history |
| POST | `/api/activity/expenditures` | Record expenditure |
| GET | `/api/activity/audit-logs` | Admin audit history |

## Inventory Formula

```text
Net Movement = Purchases + Transfers In - Transfers Out

Closing Balance =
Opening Balance + Net Movement - Assigned - Expended
```

The API derives the dashboard values from transactional records and current asset balances rather than duplicating a manually maintained dashboard total.

## Atomic Transfers

A transfer uses a single database transaction:

1. Validate source/destination and quantity.
2. Lock/read source stock logically through the transactional operation.
3. Reject if source stock is insufficient.
4. Decrement source stock.
5. Increment destination stock.
6. Create transfer record.
7. Create audit record.
8. Commit all changes together.

If any operation fails, the transaction is rolled back so stock cannot be partially moved.

## Auditability

The following mutations create an audit record:

- Purchase
- Transfer
- Assignment
- Expenditure

Each audit record stores the acting user, action, entity, entity ID, details and timestamp.

## Test Accounts

| Role | Username | Password | Base |
|---|---|---|---|
| Admin | `admin_user` | `AdminPass123!` | All Bases (Global) |
| Base Commander | `commander_alpha` | `CommandPass123!` | Fort Alpha (Base #1) |
| Logistics Officer | `logistics_officer` | `LogisticsPass123!` | Base #1 / Global Ops |

## Submission Checklist

- [x] Frontend source
- [x] Backend source
- [x] package.json files
- [x] Prisma schema
- [x] PostgreSQL schema.sql
- [x] RBAC
- [x] JWT authentication
- [x] Purchases
- [x] Transfers
- [x] Assignments
- [x] Expenditures
- [x] Audit logging
- [x] Dashboard
- [x] Net Movement modal
- [x] Test plan
- [ ] Run full local test
- [ ] Record 3–5 minute demo
- [ ] Generate final PDF report
- [ ] Deploy frontend
- [ ] Deploy backend/database
- [ ] Add final live URLs

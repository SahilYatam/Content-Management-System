# Role Request Feature

## Overview

The Role Request feature lets users request a higher application role and lets administrators approve or reject those requests.

The current roles are `member`, `editor`, and `admin`. A user's current role is stored on the `User` document; requests are stored separately in `RoleRequest`.

## Workflow

```text
User submits request
        ↓
Request created with status = pending
        ↓
Admin reviews request
        ├── Approve → update User.role and mark request approved
        └── Reject  → mark request rejected; User.role stays unchanged
```

A request records the reason provided by the user. During review, the system records the reviewing admin, review time, and optional review reason.

## API Endpoints

All endpoints require authentication.

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| `POST` | `/api/role-requests` | Submit a role request | Active user |
| `GET` | `/api/role-requests/me` | View the authenticated user's requests | Active user |
| `GET` | `/api/role-requests?page=1&limit=10` | List pending requests with pagination | Active admin |
| `PATCH` | `/api/role-requests/:id/review` | Approve or reject a request | Active admin |

### Submit a request

Example request body:

```json
{
  "requestedRole": "editor",
  "reason": "I want to contribute and review articles."
}
```

The server obtains `userId` from the authenticated user. The client cannot choose the request owner or set the request status.

### Review a request

Example approval body:

```json
{
  "status": "approved",
  "reviewReason": "Approved based on the user's experience."
}
```

A review can use `approved` or `rejected`. `reviewReason` is optional.

## Business Rules

- Only `editor` and `admin` are requestable roles; users cannot request `member` as a promotion.
- A request can be created only by an existing, active user.
- Users can request only a role higher than their current role.
- The database prevents duplicate pending requests for the same user and requested role.
- Only an active admin can view the admin queue or review requests.
- An admin cannot review their own role request.
- Only a request that is still `pending` can be reviewed. A completed request cannot be reviewed again.
- Approval updates `User.role` to the requested role. Rejection leaves the current role unchanged.
- Suspended users cannot be promoted.

## Data and Statuses

`RoleRequest` contains:

| Field | Purpose |
|---|---|
| `userId` | User who submitted the request |
| `requestedRole` | Requested role (`editor` or `admin`) |
| `reason` | User's explanation for the request |
| `status` | `pending`, `approved`, or `rejected` |
| `reviewedBy` | Admin who reviewed the request; `null` before review |
| `reviewedAt` | Review timestamp; `null` before review |
| `reviewReason` | Optional explanation from the admin |
| `createdAt`, `updatedAt` | Mongoose timestamps |

## Implementation Responsibilities

- **Validation middleware:** checks request bodies with Zod before the controller runs.
- **Controller:** reads the authenticated user and validated input, calls the service, and returns the HTTP response.
- **Service:** enforces role-request rules and coordinates the workflow.
- **Repository:** performs database queries and updates.
- **Audit log:** records `role_requested`, `role_approved`, and `role_rejected` events.

## Consistency and Indexes

Request creation and its audit event are grouped in a MongoDB transaction. During review, the user-role update (on approval), request status update, and audit event are grouped in a transaction so they succeed or roll back together.

The model uses these indexes:

- `userId` — retrieve a user's request history.
- `(status, createdAt)` — list requests by status, newest first.
- `(userId, requestedRole, status)` with a partial unique constraint for `status: "pending"` — prevent duplicate pending requests for the same role.

Transactions require MongoDB to run as a replica set or a sharded cluster.

## Important Distinction

- `User.role` is the user's **current role**.
- `RoleRequest.requestedRole` is the role the user **wants to receive**.
- `reason` explains why the user submitted the request.
- `reviewReason` optionally explains the administrator's decision.

A first administrator must be provisioned through a controlled bootstrap/seed process; otherwise, no admin will be available to review an admin-role request.

# EVENTRA Security Specification

## Phase 0 – Security Requirements and TDD

### 1. Data Invariants

1. **Event Ownership and Integrity**
   - Only authenticated administrators can create, update, or delete events.
   - The organizer ID must be assigned or verified by the backend using the authenticated user's identity.
   - Event categories must match the application's supported category enum.
   - Ticket price must be greater than or equal to zero.
   - Available seats must be a non-negative integer.
   - Event IDs and event codes must satisfy their validation rules.

2. **Atomic Booking and Seat Inventory Synchronization**
   - A booking must reference an existing event.
   - The booking user ID must match the authenticated user's ID.
   - Ticket quantity must be a positive integer and must not exceed the configured booking limit.
   - The booking must be created with a confirmed status.
   - Available seats must be decremented by exactly the requested quantity.
   - Booking creation and seat inventory updates must execute atomically using MongoDB transactions.
   - Booking price must be recorded at the time of booking.

3. **Terminal Booking State and Atomic Cancellation**
   - Only confirmed bookings can be cancelled.
   - A cancelled booking cannot be cancelled again.
   - A cancelled booking cannot be changed back to confirmed through normal user operations.
   - Only the booking owner or an authorized administrator can cancel a booking.
   - Cancellation must restore the corresponding available seats.
   - Booking cancellation and seat restoration must execute in the same MongoDB transaction.
   - Cancellation must not be allowed after the event has started.

4. **User Data and Booking Privacy**
   - Users can retrieve only their own bookings.
   - Administrators can access booking information through authorized endpoints.
   - Password hashes must never be returned in API responses.
   - User information must not be exposed to unauthorized users.
   - Booking queries must enforce ownership at the database query level.

5. **Administrator Authorization**
   - Users cannot assign themselves administrator privileges.
   - Administrator creation and role assignment must use a trusted backend process.
   - Protected administrator endpoints must verify both JWT authentication and administrator authorization.
   - Normal users must receive an authorization error when attempting administrator-only operations.

6. **Input Validation and Resource Protection**
   - Validate MongoDB ObjectId values before database operations.
   - Validate request body fields and reject unexpected properties where appropriate.
   - Enforce maximum string lengths for event names, descriptions, and other user inputs.
   - Reject invalid ticket quantities, prices, dates, and seat counts.
   - Apply rate limiting to sensitive authentication endpoints.
   - Use centralized error handling without exposing internal server details.

### 2. Security Test Cases

The following negative test cases must be rejected by the backend with appropriate HTTP status codes.

| No. | Attack scenario | Expected result |
|---|---|---|
| 1 | Unauthenticated event creation | 401 Unauthorized |
| 2 | Unauthenticated booking creation | 401 Unauthorized |
| 3 | Booking with another user's ID | 403 Forbidden or reject the request |
| 4 | Injecting unauthorized event properties | 400 Bad Request |
| 5 | Booking a nonexistent event | 404 Not Found |
| 6 | Booking without sufficient available seats | 409 Conflict |
| 7 | Normal user attempting to assign admin privileges | 403 Forbidden |
| 8 | Unauthorized modification of protected event fields | 403 Forbidden or reject the request |
| 9 | Reversing a cancelled booking | 400 Bad Request or 409 Conflict |
| 10 | Retrieving another user's bookings | 403 Forbidden |
| 11 | Accessing another user's private information | 403 Forbidden |
| 12 | Invalid MongoDB ObjectId or oversized input | 400 Bad Request |

### 3. Testing Strategy

Security requirements should be validated through automated tests using Jest.

Tests should cover:

- Authentication and authorization middleware.
- User role validation.
- Event ownership and validation.
- Booking ownership.
- Booking quantity validation.
- Insufficient seat availability.
- Atomic booking operations.
- Atomic cancellation operations.
- Duplicate cancellation prevention.
- Invalid database identifiers.
- Unauthorized access to protected endpoints.

### 4. Expected Security Behavior

The backend must reject unauthorized requests, validate all incoming data, protect user information, and maintain consistent event inventory during booking and cancellation.

MongoDB transactions must be used for operations that modify both booking records and event seat availability.
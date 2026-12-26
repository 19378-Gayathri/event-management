# Event Booking API

A Node.js and Express REST API for managing events, participants, ticket types, registrations, and simulated payments. The API stores data in JSON files inside the `data/` directory.

## Setup

```bash
npm install
npm run dev
```

Server runs at `http://localhost:3000`. All routes start with `/api`.

## Main Endpoints

- `POST /api/events`, `GET /api/events`, `GET /api/events/:id`
- `GET /api/events/:id/availability`
- `POST /api/participants`, `GET /api/participants/:id`
- `POST /api/ticket-types`, `GET /api/ticket-types/event/:eventId`
- `POST /api/registrations`, `GET /api/registrations`, `GET /api/registrations/:id`
- `GET /api/registrations/event/:eventId`
- `PATCH /api/registrations/:id/cancel`
- `POST /api/payments`, `GET /api/payments/registration/:registrationId`

## Rules

- Bookings are rejected if they exceed ticket availability or event capacity.
- A registration can be paid once. The payment must equal the registration total.
- A registration can be cancelled once. Cancelling returns its seats to the ticket type.

## Known Limitations

- Cancelling a paid registration does not refund the payment.
- JSON files have no locking, so simultaneous requests are not safe.
- No authentication.

## Postman

Import `postman/Event-Booking-API.postman_collection.json` and run the requests in order.

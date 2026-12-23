
const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Paths to JSON files
const registrationFilePath = path.join(__dirname, '../data/registrations.json');
const eventFilePath = path.join(__dirname, '../data/events.json');
const participantFilePath = path.join(__dirname, '../data/participants.json');
const ticketFilePath = path.join(__dirname, '../data/ticketTypes.json');

// Read registrations
function readRegistrations() {
    const data = fs.readFileSync(registrationFilePath, 'utf8');
    return JSON.parse(data);
}

// Save registrations
function saveRegistrations(registrations) {
    fs.writeFileSync(registrationFilePath, JSON.stringify(registrations, null, 2));
}

// Read events
function readEvents() {
    const data = fs.readFileSync(eventFilePath, 'utf8');
    return JSON.parse(data);
}

// Read participants
function readParticipants() {
    const data = fs.readFileSync(participantFilePath, 'utf8');
    return JSON.parse(data);
}

// Read tickets
function readTickets() {
    const data = fs.readFileSync(ticketFilePath, 'utf8');
    return JSON.parse(data);
}

// Save tickets
function saveTickets(tickets) {
    fs.writeFileSync(ticketFilePath, JSON.stringify(tickets, null, 2));
}

// POST - Create a registration
router.post('/', (req, res) => {
    const { eventId, participantId, ticketTypeId, quantity } = req.body;

    // Validate required fields
    if (!eventId || !participantId || !ticketTypeId || quantity === undefined) {
        return res.status(400).json({
            message: 'All fields are required'
        });
    }

    // Validate quantity
    if (!Number.isInteger(quantity) || quantity <= 0) {
        return res.status(400).json({
            message: 'Quantity must be a positive integer'
        });
    }

    const events = readEvents();
    const participants = readParticipants();
    const tickets = readTickets();
    const registrations = readRegistrations();

    // Check event
    const event = events.find(e => e.eventId === eventId);

    if (!event) {
        return res.status(404).json({
            message: 'Event not found'
        });
    }

    if (event.status !== 'active') {
        return res.status(400).json({
            message: 'This event is not accepting registrations'
        });
    }

    // Check participant
    const participant = participants.find(
        p => p.participantId === participantId
    );

    if (!participant) {
        return res.status(404).json({
            message: 'Participant not found'
        });
    }

    // Check ticket type
    const ticket = tickets.find(
        t => t.ticketTypeId === ticketTypeId
    );

    if (!ticket) {
        return res.status(404).json({
            message: 'Ticket type not found'
        });
    }

    // Check whether ticket belongs to the event
    if (ticket.eventId !== eventId) {
        return res.status(400).json({
            message: 'Ticket type does not belong to this event'
        });
    }

    // Check available ticket quantity
    if (ticket.availableQuantity < quantity) {
        return res.status(400).json({
            message: 'Not enough tickets available'
        });
    }

    // Calculate remaining event capacity
    const bookedQuantity = registrations
        .filter(r => r.eventId === eventId && r.status === 'active')
        .reduce((total, r) => total + r.quantity, 0);

    const remainingCapacity = event.capacity - bookedQuantity;

    if (quantity > remainingCapacity) {
        return res.status(400).json({
            message: 'Event capacity exceeded',
            remainingCapacity
        });
    }

    // Calculate total registration cost
    const totalAmount = ticket.price * quantity;

    // Create registration
    const newRegistration = {
        registrationId: 'REG' + Date.now(),
        eventId,
        participantId,
        ticketTypeId,
        quantity,
        totalAmount,
        status: 'active'
    };

    // Save registration
    registrations.push(newRegistration);
    saveRegistrations(registrations);

    // Reduce available ticket quantity
    ticket.availableQuantity -= quantity;
    saveTickets(tickets);

    res.status(201).json({
        message: 'Registration successful',
        registration: newRegistration
    });
});

// GET - Retrieve all registrations
router.get('/', (req, res) => {
    const registrations = readRegistrations();

    res.status(200).json(registrations);
});

// GET - Retrieve registration by ID
router.get('/:id', (req, res) => {
    const registrations = readRegistrations();

    const registration = registrations.find(
        r => r.registrationId === req.params.id
    );

    if (!registration) {
        return res.status(404).json({
            message: 'Registration not found'
        });
    }

    res.status(200).json(registration);
});

// GET - Retrieve registrations for an event
router.get('/event/:eventId', (req, res) => {
    const registrations = readRegistrations();

    const eventRegistrations = registrations.filter(
        r => r.eventId === req.params.eventId
    );

    res.status(200).json(eventRegistrations);
});

// PATCH - Cancel registration
router.patch('/:id/cancel', (req, res) => {
    const registrations = readRegistrations();
    const tickets = readTickets();

    const registration = registrations.find(
        r => r.registrationId === req.params.id
    );

    if (!registration) {
        return res.status(404).json({
            message: 'Registration not found'
        });
    }

    // Prevent repeated cancellation
    if (registration.status === 'cancelled') {
        return res.status(400).json({
            message: 'Registration is already cancelled'
        });
    }

    // Find the corresponding ticket
    const ticket = tickets.find(
        t => t.ticketTypeId === registration.ticketTypeId
    );

    if (!ticket) {
        return res.status(404).json({
            message: 'Ticket type not found'
        });
    }

    // Restore ticket quantity
    ticket.availableQuantity += registration.quantity;

    // Update registration status
    registration.status = 'cancelled';

    // Save changes
    saveTickets(tickets);
    saveRegistrations(registrations);

    res.status(200).json({
        message: 'Registration cancelled successfully',
        registration
    });
});

module.exports = router;

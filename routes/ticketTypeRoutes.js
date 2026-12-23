
const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Paths to JSON files
const ticketFilePath = path.join(__dirname, '../data/ticketTypes.json');
const eventFilePath = path.join(__dirname, '../data/events.json');

// Read ticket types
function readTickets() {
    const data = fs.readFileSync(ticketFilePath, 'utf8');
    return JSON.parse(data);
}

// Save ticket types
function saveTickets(tickets) {
    fs.writeFileSync(ticketFilePath, JSON.stringify(tickets, null, 2));
}

// Read events
function readEvents() {
    const data = fs.readFileSync(eventFilePath, 'utf8');
    return JSON.parse(data);
}

// POST - Create ticket type
router.post('/', (req, res) => {
    const { eventId, name, price, availableQuantity } = req.body;

    // Validate required fields
    if (!eventId || !name || price === undefined || availableQuantity === undefined) {
        return res.status(400).json({
            message: 'All fields are required'
        });
    }

    // Validate price
    if (typeof price !== 'number' || !Number.isFinite(price) || price < 0) {
        return res.status(400).json({
            message: 'Price must be a valid non-negative number'
        });
    }

    // Validate quantity
    if (!Number.isInteger(availableQuantity) || availableQuantity <= 0) {
        return res.status(400).json({
            message: 'Available quantity must be a positive integer'
        });
    }

    // Check whether event exists
    const events = readEvents();

    const event = events.find(e => e.eventId === eventId);

    if (!event) {
        return res.status(404).json({
            message: 'Event not found'
        });
    }

    // Read existing tickets
    const tickets = readTickets();

    // Create new ticket type
    const newTicket = {
        ticketTypeId: Date.now().toString(),
        eventId,
        name,
        price,
        availableQuantity
    };

    // Save ticket
    tickets.push(newTicket);
    saveTickets(tickets);

    res.status(201).json({
        message: 'Ticket type created successfully',
        ticket: newTicket
    });
});

// GET - Retrieve ticket types for an event
router.get('/event/:eventId', (req, res) => {
    const tickets = readTickets();

    const eventTickets = tickets.filter(
        t => t.eventId === req.params.eventId
    );

    res.status(200).json(eventTickets);
});

module.exports = router;

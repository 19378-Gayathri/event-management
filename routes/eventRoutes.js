
const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Path to events.json
const filePath = path.join(__dirname, '../data/events.json');

// Read events from JSON file
function readEvents() {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
}

// Save events into JSON file
function saveEvents(events) {
    fs.writeFileSync(filePath, JSON.stringify(events, null, 2));
}

// POST - Create a new event
router.post('/', (req, res) => {
    const { title, venue, eventDate, capacity, status } = req.body;

    // Validate required fields
    if (!title || !venue || !eventDate || !capacity || !status) {
        return res.status(400).json({
            message: 'All fields are required'
        });
    }

    if (!Number.isInteger(capacity) || capacity <= 0) {
        return res.status(400).json({
            message: 'Capacity must be a positive integer'
        });
    }

    if (!['active', 'inactive'].includes(status)) {
        return res.status(400).json({
            message: 'Status must be active or inactive'
        });
    }

    // Read existing events
    const events = readEvents();

    // Generate unique event ID
    const newEvent = {
        eventId: Date.now().toString(),
        title,
        venue,
        eventDate,
        capacity,
        status
    };

    // Add event
    events.push(newEvent);

    // Save updated events
    saveEvents(events);

    res.status(201).json({
        message: 'Event created successfully',
        event: newEvent
    });
});

// GET - Retrieve all events
router.get('/', (req, res) => {
    const events = readEvents();

    res.status(200).json(events);
});

// GET - Retrieve event by ID
router.get('/:id', (req, res) => {
    const events = readEvents();

    const event = events.find(
        e => e.eventId === req.params.id
    );

    if (!event) {
        return res.status(404).json({
            message: 'Event not found'
        });
    }

    res.status(200).json(event);
});

// GET - Event availability
router.get('/:id/availability', (req, res) => {
    const eventData = fs.readFileSync(path.join(__dirname, '../data/events.json'), 'utf8');
    const events = JSON.parse(eventData);

    const event = events.find(e => e.eventId === req.params.id);

    if (!event) {
        return res.status(404).json({
            message: 'Event not found'
        });
    }

    const registrationData = fs.readFileSync(path.join(__dirname, '../data/registrations.json'), 'utf8');
    const registrations = JSON.parse(registrationData);

    // Count seats from active registrations only
    const registeredSeats = registrations
        .filter(r => r.eventId === event.eventId && r.status === 'active')
        .reduce((total, r) => total + r.quantity, 0);

    res.status(200).json({
        eventId: event.eventId,
        capacity: event.capacity,
        registeredSeats,
        remainingCapacity: event.capacity - registeredSeats
    });
});

module.exports = router;


const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Path to participants.json
const filePath = path.join(__dirname, '../data/participants.json');

// Read participants from JSON file
function readParticipants() {
    const data = fs.readFileSync(filePath, 'utf8');
    return JSON.parse(data);
}

// Save participants into JSON file
function saveParticipants(participants) {
    fs.writeFileSync(filePath, JSON.stringify(participants, null, 2));
}

// POST - Register a new participant
router.post('/', (req, res) => {
    const { name, email, phone } = req.body;

    // Validate required fields
    if (!name || !email || !phone) {
        return res.status(400).json({
            message: 'All fields are required'
        });
    }

    // Validate name
    if (typeof name !== 'string' || name.trim().length < 2) {
        return res.status(400).json({
            message: 'Name must contain at least 2 characters'
        });
    }

    // Validate email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (typeof email !== 'string' || !emailPattern.test(email.trim())) {
        return res.status(400).json({
            message: 'Enter a valid email address'
        });
    }

    // Validate phone number
    const phonePattern = /^\d{10,15}$/;

    if (typeof phone !== 'string' || !phonePattern.test(phone)) {
        return res.status(400).json({
            message: 'Phone must contain 10 to 15 digits'
        });
    }

    // Read existing participants
    const participants = readParticipants();

    // Prevent duplicate email registration
    const existingParticipant = participants.find(
        p => p.email.toLowerCase() === email.trim().toLowerCase()
    );

    if (existingParticipant) {
        return res.status(409).json({
            message: 'Participant with this email already exists'
        });
    }

    // Create new participant
    const newParticipant = {
        participantId: 'P' + Date.now(),
        name: name.trim(),
        email: email.trim().toLowerCase(),
        phone
    };

    // Add participant
    participants.push(newParticipant);

    // Save to JSON file
    saveParticipants(participants);

    res.status(201).json({
        message: 'Participant registered successfully',
        participant: newParticipant
    });
});

// GET - Retrieve participant by ID
router.get('/:id', (req, res) => {
    const participants = readParticipants();

    const participant = participants.find(
        p => p.participantId === req.params.id
    );

    if (!participant) {
        return res.status(404).json({
            message: 'Participant not found'
        });
    }

    res.status(200).json(participant);
});

module.exports = router;

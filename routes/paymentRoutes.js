const express = require('express');
const fs = require('fs');
const path = require('path');

const router = express.Router();

// Paths to JSON files
const paymentFilePath = path.join(__dirname, '../data/payments.json');
const registrationFilePath = path.join(__dirname, '../data/registrations.json');

// Read payments
function readPayments() {
    const data = fs.readFileSync(paymentFilePath, 'utf8');
    return JSON.parse(data);
}

// Save payments
function savePayments(payments) {
    fs.writeFileSync(paymentFilePath, JSON.stringify(payments, null, 2));
}

// Read registrations
function readRegistrations() {
    const data = fs.readFileSync(registrationFilePath, 'utf8');
    return JSON.parse(data);
}

// Save registrations
function saveRegistrations(registrations) {
    fs.writeFileSync(registrationFilePath, JSON.stringify(registrations, null, 2));
}

// POST - Record a simulated payment
router.post('/', (req, res) => {
    const { registrationId, amount, method } = req.body;

    // Validate required fields
    if (!registrationId || amount === undefined || !method) {
        return res.status(400).json({
            message: 'All fields are required'
        });
    }

    // Validate payment method
    const allowedMethods = ['card', 'upi', 'netbanking', 'cash'];

    if (!allowedMethods.includes(method)) {
        return res.status(400).json({
            message: 'Method must be one of: card, upi, netbanking, cash'
        });
    }

    const registrations = readRegistrations();

    // Find registration
    const registration = registrations.find(
        r => r.registrationId === registrationId
    );

    if (!registration) {
        return res.status(404).json({
            message: 'Registration not found'
        });
    }

    // Cancelled registrations cannot be paid
    if (registration.status !== 'active') {
        return res.status(400).json({
            message: 'Registration is cancelled, payment not allowed'
        });
    }

    // Prevent paying twice
    if (registration.paymentStatus === 'paid') {
        return res.status(400).json({
            message: 'Registration is already paid'
        });
    }

    // Amount must match the registration total
    if (Number(amount) !== registration.totalAmount) {
        return res.status(400).json({
            message: 'Payment amount must match the registration total',
            totalAmount: registration.totalAmount
        });
    }

    const payments = readPayments();

    // Create payment
    const newPayment = {
        paymentId: 'PAY' + Date.now(),
        registrationId,
        amount: registration.totalAmount,
        method,
        status: 'completed'
    };

    // Save payment
    payments.push(newPayment);
    savePayments(payments);

    // Mark registration as paid
    registration.paymentStatus = 'paid';
    saveRegistrations(registrations);

    res.status(201).json({
        message: 'Payment successful',
        payment: newPayment
    });
});

// GET - Payments for a registration
router.get('/registration/:registrationId', (req, res) => {
    const payments = readPayments();

    const registrationPayments = payments.filter(
        p => p.registrationId === req.params.registrationId
    );

    res.status(200).json(registrationPayments);
});

module.exports = router;
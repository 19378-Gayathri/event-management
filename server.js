
const express = require('express');

const app = express();

// Middleware
app.use(express.json());

// Import routes
const eventRoutes = require('./routes/eventRoutes');
const participantRoutes = require('./routes/participantRoutes');

// Connect routes
app.use('/api/events', eventRoutes);
app.use('/api/participants', participantRoutes);

// Home route
app.get('/', (req, res) => {
    res.send('Event Registration and Ticket Booking API is running!');
});

// Start server
const PORT = 3000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./server/config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

// Route files
const auth = require('./server/routes/auth');
const ai = require('./server/routes/ai');

const app = express();

// Middleware
app.use(express.json()); // Body parser
app.use(cors()); // Enable CORS

// Mount routers
app.use('/api/auth', auth);
app.use('/api/ai', ai);

// Basic route
app.get('/', (req, res) => {
    res.send('OmniCreator AI API is running...');
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

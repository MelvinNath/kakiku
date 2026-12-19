// Import required packages
const express = require('express');
const { Pool } = require('pg');
const cors = require('cors');
const cron = require('node-cron');

const app = express();
const port = process.env.PORT || 3000;

// CORS & JSON middleware
app.use(express.json());
app.use(cors());
app.use(cors({
    origin: ['http://localhost', 'http://localhost:80', 'http://127.0.0.1'],
    credentials: true
}));

// --- DATABASE CONNECTION (PostgreSQL) ---
const pool = new Pool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || 'K4k1kuAdmin',
    database: process.env.DB_NAME || 'kakiku_leaderboard',
    port: process.env.DB_PORT || 5432
});

// Test database connection
pool.connect((err, client, release) => {
    if (err) {
        console.error('Error connecting to PostgreSQL database:', err);
        return;
    }
    console.log('Successfully connected to PostgreSQL database.');
    release();
});

// --- DAILY LEADERBOARD RESET FUNCTION ---
async function resetLeaderboard() {
    try {
        console.log('🔄 Starting daily leaderboard reset...');
        await pool.query('TRUNCATE TABLE players RESTART IDENTITY');
        console.log('✅ Leaderboard reset completed at:', new Date().toISOString());
    } catch (error) {
        console.error('Error resetting leaderboard:', error);
    }
}

// --- SCHEDULE DAILY RESET (12:00 AM every day) ---
cron.schedule('0 0 * * *', resetLeaderboard, {
    timezone: "Asia/Jakarta"
});

console.log('⏰ Daily leaderboard reset scheduled for 12:00 AM');

// --- MANUAL RESET ENDPOINT (Optional) ---
app.post('/api/admin/reset-leaderboard', async (req, res) => {
    const { secret } = req.body;
    
    if (secret !== process.env.RESET_SECRET) {
        return res.status(401).json({ message: 'Unauthorized' });
    }
    
    try {
        await resetLeaderboard();
        res.json({ message: 'Leaderboard reset successfully!' });
    } catch (error) {
        console.error('Error in manual reset:', error);
        res.status(500).json({ message: 'Reset failed' });
    }
});

// --- API ENDPOINTS ---

// Registration endpoint
app.post('/api/register', async (req, res) => {
    const { name, school, phone1, phone2, email } = req.body;
    
    if (!name || !school || !phone1 || !email) {
        return res.status(400).json({ message: 'Missing required registration data.' });
    }

    try {
        const query = `
            INSERT INTO registrations (full_name, school_name, phone1, phone2, email) 
            VALUES ($1, $2, $3, $4, $5) RETURNING *;
        `;
        
        const values = [name, school, phone1, phone2, email];
        const result = await pool.query(query, values);
        
        console.log('Successfully saved registration for:', name);
        res.status(201).json({ 
            message: 'Registration saved successfully!',
            registration: result.rows[0]
        });
    } catch (err) {
        console.error('Error saving registration:', err);
        return res.status(500).json({ message: 'Failed to save registration.' });
    }
});

// Score saving endpoint
app.post('/api/save-score', async (req, res) => {
    const { nickname, profileImage, totalTime, totalHints } = req.body;
    
    if (!nickname || totalTime === undefined || totalHints === undefined) {
        return res.status(400).json({ message: 'Missing required score data.' });
    }

    try {
        const query = `
            INSERT INTO players (nickname, profile_image_url, total_time_seconds, total_hints_used) 
            VALUES ($1, $2, $3, $4) RETURNING *;
        `;
        
        const values = [nickname, profileImage, totalTime, totalHints];
        const result = await pool.query(query, values);
        
        console.log('Successfully saved score for:', nickname);
        res.status(201).json({ 
            message: 'Score saved successfully!',
            player: result.rows[0]
        });
    } catch (err) {
        console.error('Error saving score:', err);
        return res.status(500).json({ message: 'Failed to save score.' });
    }
});

// Leaderboard endpoint
app.get('/api/leaderboard', async (req, res) => {
    try {
        const query = `
            SELECT nickname, profile_image_url AS "profileImage", 
                   total_time_seconds AS "totalTime", 
                   total_hints_used AS "totalHints" 
            FROM players 
            ORDER BY total_time_seconds ASC 
            LIMIT 10
        `;

        const result = await pool.query(query);
        res.json(result.rows);
    } catch (err) {
        console.error('Error fetching leaderboard:', err);
        res.status(500).json({ message: 'Server error' });
    }
});

// Start the server
app.listen(port, '0.0.0.0', () => {
    console.log(`Server running on port ${port}`);
    console.log(`Daily reset scheduled for midnight`);
});
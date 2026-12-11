const express = require('express')
const helmet = require('helmet')
const cors = require('cors')

//getting routes config
const userRoutes = require('./routes/userRoutes')
const foodRoutes = require('./routes/foodRoutes')
const trackRoutes = require('./routes/trackRoutes')

// creating a server
const app = express()

// CORS — allow deployed frontend URL (set FRONTEND_URL in Render env vars)
// Falls back to localhost for local development
const allowedOrigins = [
    process.env.FRONTEND_URL,
    'http://localhost:5173',
    'http://localhost:4173',
].filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {
        // allow requests with no origin (mobile apps, curl, Postman)
        if (!origin) return callback(null, true);
        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }
        return callback(new Error('Not allowed by CORS'));
    },
    credentials: true,
}))

//applying middlewares and security to all routes
app.use(express.json())
app.use(helmet())

//routes
app.use("/api/users", userRoutes)
app.use("/api/foods", foodRoutes)
app.use("/api/track", trackRoutes)

module.exports = app;

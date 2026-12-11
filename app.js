
const express = require('express')
const helmet = require('helmet')
const cors = require('cors')
const path = require('path')
const fs = require('fs')

//getting routes config
const userRoutes = require('./routes/userRoutes')
const foodRoutes = require('./routes/foodRoutes')
const trackRoutes = require('./routes/trackRoutes')

// creating a server
const app = express()

// CORS
const allowedOrigins = [
    process.env.FRONTEND_URL,
    'https://neutrify-1.onrender.com',
    'http://localhost:5173',
    'http://localhost:4173',
].filter(Boolean);

app.use(cors({
    origin: function (origin, callback) {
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
app.use(helmet({
    contentSecurityPolicy: false
}))

//routes
app.use("/api/users", userRoutes)
app.use("/api/foods", foodRoutes)
app.use("/api/track", trackRoutes)

//serving frontend
const frontendPath = path.join(__dirname, 'frontend/vite-project/dist')

console.log("Frontend path:", frontendPath)
console.log(
    "Index file exists:",
    fs.existsSync(path.join(frontendPath, 'index.html'))
)

app.use(express.static(frontendPath))

//frontend fallback - Express 5
app.get('/{*splat}', (req, res, next) => {
    res.sendFile(
        path.join(frontendPath, 'index.html'),
        (err) => {
            if (err) next(err)
        }
    )
})

module.exports = app;

const app = require('./app')
const connectDb = require('./config/db')
require('dotenv').config();

const PORT = process.env.PORT || 3000;

const startServer = () => {
    connectDb();
    app.listen(PORT, '0.0.0.0', () => {
        console.log(`Server running on port ${PORT}`)
    })
}

startServer()

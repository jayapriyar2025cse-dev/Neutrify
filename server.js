
require('dotenv').config();

const app = require('./app')
const connectDb = require('./config/db')

const PORT = process.env.PORT || 3000;

const startServer = async () => {
    try {
        await connectDb();

        app.listen(PORT, '0.0.0.0', () => {
            console.log(`Server running on port ${PORT}`)
        })
    }
    catch(err) {
        console.log("Server failed to start", err)
        process.exit(1);
    }
}

startServer()

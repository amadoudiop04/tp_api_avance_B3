require('dotenv').config();
const express = require('express');
const { DatabaseModel } = require('./models/database.models');


const app = express();
const port = process.env.PORT || 3000;
const hostname = process.env.HOSTNAME || 'localhost';

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
    

const productsRouter = require('./routes/products.routes');
const usersRouter = require('./routes/user.routes');

app.use('/api', productsRouter);
app.use('/api', usersRouter);

async function startServer() {
    let dbConnected = false;
    try {
        await DatabaseModel.initialize();

        const isHealthy = await DatabaseModel.healthCheck();
        if (isHealthy) {
            console.log('Database operational ✓');
            dbConnected = true;
        } else {
            console.warn('Problem with the database ⚠️');
        }
    } catch (error) {
        console.warn('⚠️  Unable to connect to the database. Server starting in database-less mode.');
        console.warn('Error:', error.message);
    }

    app.get('/api/ping', (req, res) => {
        res.status(200).json({
            success: true,
            message: 'API is working',
            timestamp: new Date().toISOString()
        });
    });


    app.listen(port, hostname, () => {
        console.log(` Server running at http://${hostname}:${port}/`);
        console.log(`API ping available at http://${hostname}:${port}/api/ping`);
        if (dbConnected) {
            console.log(` Test DB available at http://${hostname}:${port}/api/test-db`);
        }
        if (!dbConnected) {
            console.log(` Database not connected - some features may be limited`);
        }
    });
}

startServer().catch((error) => {
    console.error('Error starting server:', error);
    process.exit(1);
});



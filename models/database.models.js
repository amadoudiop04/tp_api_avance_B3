const mysql = require('mysql2/promise');

class DatabaseModel {
    static connection = null;
    static async initialize() {
        try {
            const testConfig = {
                host: process.env.DB_HOST || 'localhost',
                port: parseInt(process.env.DB_PORT) || 3306,
                user: process.env.DB_USER || 'root',
                password: process.env.DB_PASSWORD || '',
            };

            console.log(`Attempting to connect to MySQL: ${testConfig.host}:${testConfig.port}`);
            console.log(`User: ${testConfig.user}`);

            const testConnection = await mysql.createConnection(testConfig);
            console.log('✓ MySQL base connection successful');

            const dbConfig = {
                ...testConfig,
                database: process.env.DB_DATABASE,
                waitForConnections: true,
                connectionLimit: 10,
                queueLimit: 0
            };

            if (!this.connection) {
                this.connection = await mysql.createConnection(dbConfig);
                console.log(`✓ MySQL database connected successfully: ${process.env.DB_DATABASE}`);
            }
        } catch (error) {
            console.error('Error connecting to the database:', error);
            throw error;
        }
    }

    static async close() {
        try {
            if (this.connection) {
                await this.connection.end();
                this.connection = null;
                console.log('MySQL database connection closed');
            }
        } catch (error) {
            console.error('Error closing the connection:', error);
            throw error;
        }
    }

    static async executeQuery(query, params = []) {
        try {
            if (!this.connection) {
                throw new Error('The database is not connected. Call initialize() first.');
            }

            const [rows, fields] = await this.connection.execute(query, params);

            const result = { rows, fields };

            if (rows && typeof rows.insertId !== 'undefined') {
                result.insertId = rows.insertId;
            }


            if (rows && typeof rows.affectedRows !== 'undefined') {
                result.affectedRows = rows.affectedRows;
            }

            return result;
        } catch (error) {
            console.error('Error executing query:', error);
            throw error;
        }
    }

    static async healthCheck() {
        try {
            const result = await this.executeQuery('SELECT 1 as status');
            return result.rows[0].status === 1;
        } catch (error) {
            console.error('Error during database health check:', error);
            return false;
        }
    }

    static async getDatabaseInfo() {
        try {
            const result = await this.executeQuery(`
                SELECT 
                    DATABASE() as database_name,
                    VERSION() as version,
                    NOW() as current_time
            `);
            return result.rows[0];
        } catch (error) {
            console.error('Error retrieving database info:', error);
            throw error;
        }
    }
}

module.exports = { DatabaseModel };

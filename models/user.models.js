const { DatabaseModel } = require('./database.models');
const bcrypt = require('bcryptjs');

class UserModel {
    static async connectUser(email, plainPassword) {
        try {
            const query = 'SELECT * FROM users WHERE email = ? LIMIT 1';
            const result = await DatabaseModel.executeQuery(query, [email]);
            if (!result.rows || result.rows.length === 0) return null;

            const user = result.rows[0];

            const storedHash =
                user.password_hash ||
                user.password ||
                user.passwd ||
                user.pwd ||
                null;

            if (!storedHash) {
                console.error('No password column found for user record:', Object.keys(user));
                return null;
            }

            const match = await bcrypt.compare(plainPassword, storedHash);
            if (!match) return null;

            const { password, password_hash, passwd, pwd, ...safe } = user;
            return safe;
        } catch (error) {
            console.error('Error connecting user:', error);
            throw error;
        }
    }

    static async getById(userId) {
        try {
            const query = 'SELECT * FROM users WHERE id = ? LIMIT 1';
            const result = await DatabaseModel.executeQuery(query, [userId]);
            if (!result.rows || result.rows.length === 0) return null;
            const user = result.rows[0];
            const { password, password_hash, passwd, pwd, ...safe } = user;
            return safe;
        } catch (error) {
            console.error('Error getting user by id:', error);
            throw error;
        }
    }
}

module.exports = { UserModel };
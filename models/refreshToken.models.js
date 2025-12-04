const { DatabaseModel } = require('./database.models');

class RefreshTokenModel {
    static async save(token, userId, expiresAt) {
        try {
            const query = 'INSERT INTO refresh_tokens (token, user_id, expires_at) VALUES (?, ?, ?)';
            await DatabaseModel.executeQuery(query, [token, userId, expiresAt]);
            return true;
        } catch (err) {
            console.error('Error saving refresh token:', err);
            throw err;
        }
    }

    static async find(token) {
        try {
            const query = 'SELECT * FROM refresh_tokens WHERE token = ? LIMIT 1';
            const result = await DatabaseModel.executeQuery(query, [token]);
            const row = result.rows && result.rows.length ? result.rows[0] : null;
            if (!row) return null;

            // If expires_at exists, check expiry
            if (row.expires_at) {
                const expires = new Date(row.expires_at);
                if (isNaN(expires.getTime()) === false && expires < new Date()) {
                    // revoke expired token
                    await this.revoke(token).catch(() => { });
                    return null;
                }
            }
            return row;
        } catch (err) {
            console.error('Error finding refresh token:', err);
            throw err;
        }
    }

    static async revoke(token) {
        try {
            const query = 'DELETE FROM refresh_tokens WHERE token = ?';
            await DatabaseModel.executeQuery(query, [token]);
            return true;
        } catch (err) {
            console.error('Error revoking refresh token:', err);
            throw err;
        }
    }

    static async revokeByUserId(userId) {
        try {
            const query = 'DELETE FROM refresh_tokens WHERE user_id = ?';
            await DatabaseModel.executeQuery(query, [userId]);
            return true;
        } catch (err) {
            console.error('Error revoking refresh tokens by user:', err);
            throw err;
        }
    }
}

module.exports = { RefreshTokenModel };
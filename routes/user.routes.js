const { Router } = require('express');
const { UserModel } = require('../models/user.models');
const { RefreshTokenModel } = require('../models/refreshToken.models');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../services/token.service');
const { authenticate } = require('../middleware/auth.middleware');
const bcrypt = require('bcryptjs');
const { DatabaseModel } = require('../models/database.models');

const router = Router();

// Registration: receive plain password, store bcrypt hash in password_hash
router.post('/register', async (req, res) => {
    try {
        const { email, password, username } = req.body || {};
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }

        const checkQuery = 'SELECT id FROM users WHERE email = ? LIMIT 1';
        const check = await DatabaseModel.executeQuery(checkQuery, [email]);
        if (check.rows && check.rows.length > 0) {
            return res.status(409).json({ error: 'Email already in use' });
        }

        const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS, 10) || 10;
        const hash = await bcrypt.hash(password, saltRounds);

        const insertQuery = 'INSERT INTO users (email, username, password_hash) VALUES (?,?,?)';
        const result = await DatabaseModel.executeQuery(insertQuery, [email, username || null, hash]);

        const userId = result.insertId || (result.rows && result.rows.insertId) || null;
        const created = userId
            ? await DatabaseModel.executeQuery('SELECT id, email, username FROM users WHERE id = ? LIMIT 1', [userId])
            : null;

        const newUser = created && created.rows && created.rows[0] ? created.rows[0] : { email, username };

        res.status(201).json({ user: newUser });
    } catch (err) {
        console.error('Error registering user:', err);
        if (err && err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ error: 'Email already in use' });
        }
        res.status(500).json({ error: 'Failed to create user' });
    }
});

router.post('/login', async (req, res) => {
    console.log('Login request body:', req.body);
    try {
        const { email, password } = req.body || {};
        if (!email || !password) {
            return res.status(400).json({ error: 'Email and password are required' });
        }
        const user = await UserModel.connectUser(email, password);
        if (!user) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }

        const payload = { id: user.id, email: user.email };
        const accessToken = generateAccessToken(payload);
        const refreshToken = generateRefreshToken(payload);

        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await RefreshTokenModel.save(refreshToken, user.id, expiresAt);

        res.json({ accessToken, refreshToken, user });
    } catch (error) {
        console.error('Error during login:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

router.get('/profile', authenticate, async (req, res) => {
    try {
        const userId = req.user && req.user.id;
        if (!userId) return res.status(401).json({ error: 'Unauthorized' });
        const user = await UserModel.getById(userId);
        if (!user) return res.status(404).json({ error: 'User not found' });
        res.json({ user });
    } catch (err) {
        console.error('Error fetching profile:', err);
        res.status(500).json({ error: 'Failed to get profile' });
    }
});

// refresh endpoint
router.post('/token', async (req, res) => {
    try {
        const { refreshToken } = req.body || {};
        if (!refreshToken) return res.status(400).json({ error: 'refreshToken required' });

        const stored = await RefreshTokenModel.find(refreshToken);
        if (!stored) return res.status(401).json({ error: 'Invalid refresh token' });

        let payload;
        try {
            payload = verifyRefreshToken(refreshToken);
        } catch (err) {
            await RefreshTokenModel.revoke(refreshToken).catch(() => { });
            return res.status(401).json({ error: 'Invalid or expired refresh token' });
        }

        const newAccessToken = generateAccessToken({ id: payload.id, email: payload.email });
        const newRefreshToken = generateRefreshToken({ id: payload.id, email: payload.email });

        await RefreshTokenModel.revoke(refreshToken);
        const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
        await RefreshTokenModel.save(newRefreshToken, payload.id, expiresAt);

        res.json({ accessToken: newAccessToken, refreshToken: newRefreshToken });
    } catch (err) {
        console.error('Error refreshing token:', err);
        res.status(500).json({ error: 'Failed to refresh token' });
    }
});

// logout / revoke
router.post('/logout', async (req, res) => {
    try {
        const { refreshToken } = req.body || {};
        if (!refreshToken) return res.status(400).json({ error: 'refreshToken required' });
        await RefreshTokenModel.revoke(refreshToken);
        res.json({ ok: true });
    } catch (err) {
        console.error('Error during logout:', err);
        res.status(500).json({ error: 'Failed to logout' });
    }
});

module.exports = router;
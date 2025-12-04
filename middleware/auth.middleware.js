const { verifyAccessToken } = require('../services/token.service');

async function authenticate(req, res, next) {
    try {
        const auth = req.headers.authorization || '';
        const parts = auth.split(' ');
        if (parts.length !== 2 || parts[0] !== 'Bearer') {
            return res.status(401).json({ error: 'Missing or invalid Authorization header' });
        }
        const token = parts[1];
        const payload = verifyAccessToken(token);
        req.user = payload;
        next();
    } catch (err) {
        return res.status(401).json({ error: 'Invalid or expired access token' });
    }
}

module.exports = { authenticate };
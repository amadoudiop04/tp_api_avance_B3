const jwt = require('jsonwebtoken');

const ACCESS_SECRET = process.env.ACCESS_TOKEN_SECRET || 'changeme_access_secret';
const REFRESH_SECRET = process.env.REFRESH_TOKEN_SECRET || 'changeme_refresh_secret';
const ACCESS_EXP = process.env.ACCESS_TOKEN_EXP || '5m';
const REFRESH_EXP = process.env.REFRESH_TOKEN_EXP || '7d';

function generateAccessToken(payload) {
    return jwt.sign(payload, ACCESS_SECRET, { expiresIn: ACCESS_EXP });
}
function generateRefreshToken(payload) {
    return jwt.sign(payload, REFRESH_SECRET, { expiresIn: REFRESH_EXP });
}
function verifyAccessToken(token) {
    return jwt.verify(token, ACCESS_SECRET);
}
function verifyRefreshToken(token) {
    return jwt.verify(token, REFRESH_SECRET);
}

module.exports = {
    generateAccessToken,
    generateRefreshToken,
    verifyAccessToken,
    verifyRefreshToken
};
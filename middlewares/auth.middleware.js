const jwt = require('jsonwebtoken');
const createError = require('http-errors');
const config = require('../config');

function requireAuth(req, res, next) {
    const authHeader = req.headers.authorization || req.headers.Authorization;
    if (!authHeader) return next(createError(401, 'Authorization header missing.'));

    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') return next(createError(401, 'Invalid Authorization header.'));

    const token = parts[1];
    try {
        const payload = jwt.verify(token, config.jwtSecret);
        req.user = { id: payload.sub, email: payload.email };
        next();
    } catch (err) {
        return next(createError(401, 'Invalid or expired token.'));
    }
}

module.exports = { requireAuth };

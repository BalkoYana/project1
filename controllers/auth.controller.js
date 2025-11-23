const createError = require('http-errors');
const jwt = require('jsonwebtoken');
const authService = require('../services/auth.service');
const config = require('../config');

async function register(req, res, next) {
    try {
        const { email, password, name } = req.body;
        if (!email || !password) return next(createError(400, 'Email and password required.'));

        const existing = await authService.findByEmail(email);
        if (existing) return next(createError(409, 'User with this email already exists.'));

        const user = await authService.createUser({ email, password, name });
        res.status(201).json({ status: 201, data: { id: user._id, email: user.email, name: user.name } });
    } catch (err) {
        next(createError.InternalServerError(err.message));
    }
}

async function login(req, res, next) {
    try {
        const { email, password } = req.body;
        if (!email || !password) return next(createError(400, 'Email and password required.'));

        const user = await authService.findByEmail(email);
        if (!user) return next(createError(401, 'Invalid email or password.'));

        const ok = await authService.verifyPassword(user, password);
        if (!ok) return next(createError(401, 'Invalid email or password.'));

        const payload = { sub: user._id, email: user.email };
        const token = jwt.sign(payload, config.jwtSecret, { expiresIn: '6h' });

        res.status(200).json({ status: 200, data: { token, user: { id: user._id, email: user.email, name: user.name } } });
    } catch (err) {
        next(createError.InternalServerError(err.message));
    }
}

module.exports = { register, login };

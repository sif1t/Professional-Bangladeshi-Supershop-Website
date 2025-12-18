const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protect routes - verify JWT token
exports.protect = async (req, res, next) => {
    let token;

    // Check for token in cookies
    if (req.cookies.token) {
        token = req.cookies.token;
    }

    // Check for token in Authorization header
    if (!token && req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    // Make sure token exists
    if (!token) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route',
        });
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Get user from token
        req.user = await User.findById(decoded.id).select('-password');

        if (!req.user) {
            return res.status(401).json({
                success: false,
                message: 'User not found',
            });
        }

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: 'Not authorized to access this route',
        });
    }
};

// Admin middleware - allows both admin and super-admin
exports.admin = (req, res, next) => {
    if (req.user && (req.user.role === 'admin' || req.user.role === 'super-admin')) {
        next();
    } else {
        return res.status(403).json({
            success: false,
            message: 'Not authorized as admin',
        });
    }
};

// Super Admin middleware - only super-admin
exports.superAdmin = (req, res, next) => {
    console.log('SuperAdmin middleware - User:', req.user?.email, 'Role:', req.user?.role);
    
    if (req.user && req.user.role === 'super-admin') {
        next();
    } else {
        console.log('Access denied - not super-admin');
        return res.status(403).json({
            success: false,
            message: 'Not authorized. Super admin access required',
        });
    }
};

const mongoose = require('mongoose');

const actionLogSchema = new mongoose.Schema({
    adminId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    adminName: {
        type: String,
        required: true,
    },
    adminEmail: {
        type: String,
        required: true,
    },
    action: {
        type: String,
        enum: ['activate', 'deactivate', 'delete', 'update'],
        required: true,
    },
    resourceType: {
        type: String,
        enum: ['product', 'category', 'order', 'user'],
        required: true,
    },
    resourceId: {
        type: mongoose.Schema.Types.ObjectId,
        required: true,
    },
    resourceName: {
        type: String,
        required: true,
    },
    message: {
        type: String,
        required: true,
    },
    previousState: {
        type: mongoose.Schema.Types.Mixed,
    },
    newState: {
        type: mongoose.Schema.Types.Mixed,
    },
    isRead: {
        type: Boolean,
        default: false,
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

// Index for faster queries
actionLogSchema.index({ adminId: 1, createdAt: -1 });
actionLogSchema.index({ resourceType: 1, resourceId: 1 });
actionLogSchema.index({ isRead: 1 });

module.exports = mongoose.model('ActionLog', actionLogSchema);

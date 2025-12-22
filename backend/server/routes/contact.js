const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const { auth, authorize } = require('../middleware/auth');

// @route   POST /api/contact/message
// @desc    Submit a contact message
// @access  Public
router.post('/message', async (req, res) => {
    try {
        const { name, email, phone, subject, message } = req.body;

        // Validation
        if (!name || !email || !phone || !message) {
            return res.status(400).json({
                success: false,
                message: 'অনুগ্রহ করে সব ক্ষেত্র পূরণ করুন'
            });
        }

        // Email validation
        const emailRegex = /^\S+@\S+\.\S+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: 'অনুগ্রহ করে একটি বৈধ ইমেইল ঠিকানা প্রদান করুন'
            });
        }

        // Phone validation (Bangladesh format)
        const phoneRegex = /^(\+?880|0)?1[3-9]\d{8}$/;
        if (!phoneRegex.test(phone.replace(/[\s-]/g, ''))) {
            return res.status(400).json({
                success: false,
                message: 'অনুগ্রহ করে একটি বৈধ বাংলাদেশী ফোন নম্বর প্রদান করুন'
            });
        }

        // Get IP address and user agent
        const ipAddress = req.ip || req.connection.remoteAddress;
        const userAgent = req.get('user-agent');

        // Create new message
        const newMessage = new Message({
            name,
            email,
            phone,
            subject: subject || 'General Inquiry',
            message,
            ipAddress,
            userAgent
        });

        await newMessage.save();

        res.status(201).json({
            success: true,
            message: 'আপনার বার্তা সফলভাবে পাঠানো হয়েছে। আমরা শীঘ্রই আপনার সাথে যোগাযোগ করব।',
            data: {
                id: newMessage._id,
                createdAt: newMessage.createdAt
            }
        });

    } catch (error) {
        console.error('Contact message error:', error);
        res.status(500).json({
            success: false,
            message: 'বার্তা পাঠাতে সমস্যা হয়েছে। অনুগ্রহ করে আবার চেষ্টা করুন।',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// @route   GET /api/contact/messages
// @desc    Get all contact messages (Admin only)
// @access  Private/Admin
router.get('/messages', auth, authorize('admin', 'super-admin'), async (req, res) => {
    try {
        const { status, page = 1, limit = 20, search } = req.query;

        const query = {};

        // Filter by status
        if (status) {
            query.status = status;
        }

        // Search by name, email, or phone
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { phone: { $regex: search, $options: 'i' } },
                { message: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const messages = await Message.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit))
            .populate('repliedBy', 'firstName lastName email');

        const total = await Message.countDocuments(query);

        // Get stats
        const stats = await Message.aggregate([
            {
                $group: {
                    _id: '$status',
                    count: { $sum: 1 }
                }
            }
        ]);

        res.json({
            success: true,
            data: {
                messages,
                pagination: {
                    total,
                    page: parseInt(page),
                    pages: Math.ceil(total / parseInt(limit)),
                    limit: parseInt(limit)
                },
                stats: stats.reduce((acc, stat) => {
                    acc[stat._id] = stat.count;
                    return acc;
                }, {})
            }
        });

    } catch (error) {
        console.error('Get messages error:', error);
        res.status(500).json({
            success: false,
            message: 'বার্তাগুলি লোড করতে সমস্যা হয়েছে',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// @route   GET /api/contact/messages/:id
// @desc    Get a single message (Admin only)
// @access  Private/Admin
router.get('/messages/:id', auth, authorize('admin', 'super-admin'), async (req, res) => {
    try {
        const message = await Message.findById(req.params.id)
            .populate('repliedBy', 'firstName lastName email');

        if (!message) {
            return res.status(404).json({
                success: false,
                message: 'বার্তা খুঁজে পাওয়া যায়নি'
            });
        }

        // Mark as read if unread
        if (message.status === 'unread') {
            message.status = 'read';
            await message.save();
        }

        res.json({
            success: true,
            data: message
        });

    } catch (error) {
        console.error('Get message error:', error);
        res.status(500).json({
            success: false,
            message: 'বার্তা লোড করতে সমস্যা হয়েছে',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// @route   PUT /api/contact/messages/:id/reply
// @desc    Reply to a message (Admin only)
// @access  Private/Admin
router.put('/messages/:id/reply', auth, authorize('admin', 'super-admin'), async (req, res) => {
    try {
        const { reply } = req.body;

        if (!reply || reply.trim().length === 0) {
            return res.status(400).json({
                success: false,
                message: 'অনুগ্রহ করে একটি উত্তর লিখুন'
            });
        }

        const message = await Message.findById(req.params.id);

        if (!message) {
            return res.status(404).json({
                success: false,
                message: 'বার্তা খুঁজে পাওয়া যায়নি'
            });
        }

        message.reply = reply;
        message.isReplied = true;
        message.repliedAt = new Date();
        message.repliedBy = req.user._id;
        message.status = 'replied';

        await message.save();

        // TODO: Send email notification to user
        // You can implement email sending here using nodemailer

        res.json({
            success: true,
            message: 'উত্তর সফলভাবে পাঠানো হয়েছে',
            data: message
        });

    } catch (error) {
        console.error('Reply message error:', error);
        res.status(500).json({
            success: false,
            message: 'উত্তর পাঠাতে সমস্যা হয়েছে',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// @route   PUT /api/contact/messages/:id/status
// @desc    Update message status (Admin only)
// @access  Private/Admin
router.put('/messages/:id/status', auth, authorize('admin', 'super-admin'), async (req, res) => {
    try {
        const { status } = req.body;

        if (!['unread', 'read', 'replied', 'archived'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'অবৈধ স্ট্যাটাস'
            });
        }

        const message = await Message.findByIdAndUpdate(
            req.params.id,
            { status },
            { new: true }
        );

        if (!message) {
            return res.status(404).json({
                success: false,
                message: 'বার্তা খুঁজে পাওয়া যায়নি'
            });
        }

        res.json({
            success: true,
            message: 'স্ট্যাটাস সফলভাবে আপডেট করা হয়েছে',
            data: message
        });

    } catch (error) {
        console.error('Update status error:', error);
        res.status(500).json({
            success: false,
            message: 'স্ট্যাটাস আপডেট করতে সমস্যা হয়েছে',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

// @route   DELETE /api/contact/messages/:id
// @desc    Delete a message (Admin only)
// @access  Private/Admin
router.delete('/messages/:id', auth, authorize('super-admin'), async (req, res) => {
    try {
        const message = await Message.findByIdAndDelete(req.params.id);

        if (!message) {
            return res.status(404).json({
                success: false,
                message: 'বার্তা খুঁজে পাওয়া যায়নি'
            });
        }

        res.json({
            success: true,
            message: 'বার্তা সফলভাবে মুছে ফেলা হয়েছে'
        });

    } catch (error) {
        console.error('Delete message error:', error);
        res.status(500).json({
            success: false,
            message: 'বার্তা মুছতে সমস্যা হয়েছে',
            error: process.env.NODE_ENV === 'development' ? error.message : undefined
        });
    }
});

module.exports = router;

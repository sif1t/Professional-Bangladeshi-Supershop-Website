const mongoose = require('mongoose');
const User = require('./models/User');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const makeSuperAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/bd-supershop');
        console.log('✅ MongoDB Connected');

        // Get email or mobile from command line argument
        const identifier = process.argv[2];

        if (!identifier) {
            console.log('\n❌ Please provide email or mobile number');
            console.log('Usage: node make-super-admin.js <email or mobile>');
            console.log('Example: node make-super-admin.js user@gmail.com');
            console.log('Example: node make-super-admin.js 01712345678\n');
            process.exit(1);
        }

        // Check if identifier is email or mobile
        const isEmail = identifier.includes('@');
        const query = isEmail ? { email: identifier } : { mobile: identifier };

        // Find user
        const user = await User.findOne(query);

        if (!user) {
            console.log(`\n❌ User not found with ${isEmail ? 'email' : 'mobile'}: ${identifier}\n`);
            process.exit(1);
        }

        // Check if already super-admin
        if (user.role === 'super-admin') {
            console.log(`\n✅ User ${user.name} (${user.email}) is already a Super Admin\n`);
            process.exit(0);
        }

        // Update to super-admin
        user.role = 'super-admin';
        await user.save();

        console.log('\n✅ Successfully promoted to Super Admin!');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log(`👤 Name: ${user.name}`);
        console.log(`📧 Email: ${user.email}`);
        console.log(`📱 Mobile: ${user.mobile}`);
        console.log(`👑 Role: ${user.role}`);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');

        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
};

makeSuperAdmin();

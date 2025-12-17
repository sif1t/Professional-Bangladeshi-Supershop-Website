const mongoose = require('mongoose');
const User = require('./models/User');
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const listUsers = async () => {
    try {
        await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/bd-supershop');
        console.log('\n✅ MongoDB Connected');

        const users = await User.find()
            .select('name email mobile role')
            .sort({ createdAt: -1 })
            .limit(10);

        const totalUsers = await User.countDocuments();

        console.log('\n=== REGISTERED USERS ===');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        
        if (users.length === 0) {
            console.log('❌ No users found. Please register at least one user first.');
            console.log('\nTo register: https://bd-supershop.vercel.app/register');
        } else {
            users.forEach((user, index) => {
                console.log(`\n${index + 1}. ${user.name}`);
                console.log(`   📧 Email: ${user.email}`);
                console.log(`   📱 Mobile: ${user.mobile}`);
                console.log(`   👤 Role: ${user.role}`);
            });
            
            console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
            console.log(`Total users in database: ${totalUsers}`);
            console.log('\nTo make someone super admin, run:');
            console.log('node make-super-admin.js <email-or-mobile>');
        }
        
        console.log('');
        process.exit(0);
    } catch (error) {
        console.error('❌ Error:', error.message);
        process.exit(1);
    }
};

listUsers();

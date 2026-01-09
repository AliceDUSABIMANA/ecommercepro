const mongoose = require('mongoose');
const User = require('./models/User');
const dotenv = require('dotenv');

dotenv.config();

const seedAdmin = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB');

        const adminEmail = 'alicedusabimana50@gmail.com';
        const adminPassword = '123456';

        let admin = await User.findOne({ email: adminEmail });

        if (admin) {
            console.log('Admin user already exists. Updating password and role...');
            admin.password = adminPassword;
            admin.role = 'admin';
            admin.isVerified = true;
            await admin.save();
        } else {
            admin = new User({
                name: 'Main Admin',
                email: adminEmail,
                password: adminPassword,
                role: 'admin',
                isVerified: true
            });
            await admin.save();
            console.log('Admin user created successfully');
        }

        mongoose.connection.close();
        console.log('Seed completed');
        process.exit();
    } catch (err) {
        console.error('Error seeding admin:', err);
        process.exit(1);
    }
};

seedAdmin();

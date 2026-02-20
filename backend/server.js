require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sequelize = require('./src/config/database');

// Models
const User = require('./src/models/User');
const Store = require('./src/models/Store');
const Rating = require('./src/models/Rating');

// Associations
User.hasMany(Store, { foreignKey: 'owner_id', as: 'stores' });
Store.belongsTo(User, { foreignKey: 'owner_id', as: 'owner' });
Rating.belongsTo(User, { foreignKey: 'user_id', as: 'rater' });
Rating.belongsTo(Store, { foreignKey: 'store_id', as: 'store' });
User.hasMany(Rating, { foreignKey: 'user_id', as: 'ratings' });
Store.hasMany(Rating, { foreignKey: 'store_id', as: 'ratings' });

// Routes
const authRoutes = require('./src/routes/auth');
const adminRoutes = require('./src/routes/admin');
const storeRoutes = require('./src/routes/stores');
const ratingRoutes = require('./src/routes/ratings');
const ownerRoutes = require('./src/routes/owner');

const app = express();

app.use(cors({ origin: 'http://localhost:5173', credentials: true }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/ratings', ratingRoutes);
app.use('/api/owner', ownerRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 5000;

const start = async () => {
    try {
        await sequelize.authenticate();
        console.log('✅ Database connected');

        // Sync tables
        await sequelize.sync({ alter: true });
        console.log('✅ Tables synced');

        // Seed admin user if none exists
        const adminExists = await User.findOne({ where: { role: 'admin' } });
        if (!adminExists) {
            await User.create({
                name: 'System Administrator User',
                email: 'admin@storerating.com',
                password: 'Admin@1234',
                address: 'System Admin Address, HQ Building, Main Street',
                role: 'admin',
            });
            console.log('✅ Default admin created: admin@storerating.com / Admin@1234');
        }

        app.listen(PORT, () => {
            console.log(`🚀 Server running on http://localhost:${PORT}`);
        });
    } catch (err) {
        console.error('❌ Failed to start server:', err);
        process.exit(1);
    }
};

start();

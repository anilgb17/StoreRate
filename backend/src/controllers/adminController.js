const { Op, fn, col, literal } = require('sequelize');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Store = require('../models/Store');
const Rating = require('../models/Rating');

// GET /api/admin/stats
const getStats = async (req, res) => {
    try {
        const [totalUsers, totalStores, totalRatings] = await Promise.all([
            User.count(),
            Store.count(),
            Rating.count(),
        ]);
        return res.json({ totalUsers, totalStores, totalRatings });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
};


// GET /api/admin/users  (with filters and sort)
const getUsers = async (req, res) => {
    try {
        const { name, email, address, role, sortBy = 'name', order = 'ASC' } = req.query;
        const where = {};
        if (name) where.name = { [Op.like]: `%${name}%` };
        if (email) where.email = { [Op.like]: `%${email}%` };
        if (address) where.address = { [Op.like]: `%${address}%` };
        if (role) where.role = role;

        const allowedSort = ['name', 'email', 'address', 'role'];
        const sortField = allowedSort.includes(sortBy) ? sortBy : 'name';
        const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        const users = await User.findAll({
            where,
            attributes: { exclude: ['password'] },
            order: [[sortField, sortOrder]],
        });

        // Attach rating for store owners
        const enriched = await Promise.all(
            users.map(async (u) => {
                const data = u.toJSON();
                if (u.role === 'store_owner') {
                    const store = await Store.findOne({ where: { owner_id: u.id } });
                    if (store) {
                        const avg = await Rating.findOne({
                            where: { store_id: store.id },
                            attributes: [[fn('AVG', col('rating')), 'avgRating']],
                            raw: true,
                        });
                        data.rating = avg?.avgRating ? parseFloat(avg.avgRating).toFixed(1) : null;
                    }
                }
                return data;
            })
        );

        return res.json(enriched);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
};

// GET /api/admin/users/:id
const getUserById = async (req, res) => {
    try {
        const user = await User.findByPk(req.params.id, {
            attributes: { exclude: ['password'] },
        });
        if (!user) return res.status(404).json({ message: 'User not found' });

        const data = user.toJSON();
        if (user.role === 'store_owner') {
            const store = await Store.findOne({ where: { owner_id: user.id } });
            if (store) {
                const avg = await Rating.findOne({
                    where: { store_id: store.id },
                    attributes: [[fn('AVG', col('rating')), 'avgRating']],
                    raw: true,
                });
                data.rating = avg?.avgRating ? parseFloat(avg.avgRating).toFixed(1) : null;
                data.storeName = store.name;
            }
        }

        return res.json(data);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
};

// POST /api/admin/users — admin creates user (any role)
const addUserValidation = [
    body('name').trim().isLength({ min: 20, max: 60 }).withMessage('Name must be 20-60 characters'),
    body('email').trim().isEmail().withMessage('Valid email required'),
    body('password')
        .isLength({ min: 8, max: 16 })
        .withMessage('Password must be 8-16 characters')
        .matches(/[A-Z]/)
        .withMessage('Password must contain at least one uppercase letter')
        .matches(/[!@#$%^&*(),.?":{}|<>]/)
        .withMessage('Password must contain at least one special character'),
    body('address').optional().isLength({ max: 400 }).withMessage('Address max 400 chars'),
    body('role').isIn(['admin', 'user', 'store_owner']).withMessage('Invalid role'),
];

const addUser = async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    try {
        const { name, email, password, address, role } = req.body;
        const existing = await User.findOne({ where: { email } });
        if (existing) return res.status(400).json({ message: 'Email already in use' });

        const user = await User.create({ name, email, password, address, role });
        return res.status(201).json({
            id: user.id,
            name: user.name,
            email: user.email,
            role: user.role,
            address: user.address,
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
};

// GET /api/admin/stores (with filters and sort)
const getAdminStores = async (req, res) => {
    try {
        const { name, email, address, sortBy = 'name', order = 'ASC' } = req.query;
        const where = {};
        if (name) where.name = { [Op.like]: `%${name}%` };
        if (email) where.email = { [Op.like]: `%${email}%` };
        if (address) where.address = { [Op.like]: `%${address}%` };

        const allowedSort = ['name', 'email', 'address'];
        const sortField = allowedSort.includes(sortBy) ? sortBy : 'name';
        const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        const stores = await Store.findAll({
            where,
            order: [[sortField, sortOrder]],
        });

        const enriched = await Promise.all(
            stores.map(async (s) => {
                const data = s.toJSON();
                const avg = await Rating.findOne({
                    where: { store_id: s.id },
                    attributes: [[fn('AVG', col('rating')), 'avgRating']],
                    raw: true,
                });
                data.avgRating = avg?.avgRating ? parseFloat(avg.avgRating).toFixed(1) : null;
                return data;
            })
        );

        return res.json(enriched);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
};

// POST /api/admin/stores
const addStore = async (req, res) => {
    try {
        const { name, email, address, owner_id } = req.body;

        if (!name || !email) {
            return res.status(400).json({ message: 'Store name and email are required' });
        }

        // Parse owner_id if provided
        let parsedOwnerId = null;
        if (owner_id !== undefined && owner_id !== null && owner_id !== '') {
            parsedOwnerId = parseInt(owner_id, 10);
            if (isNaN(parsedOwnerId)) {
                return res.status(400).json({ message: 'Owner ID must be a valid number' });
            }
            // Validate owner exists and is a store_owner
            const owner = await User.findOne({ where: { id: parsedOwnerId, role: 'store_owner' } });
            if (!owner) {
                return res.status(400).json({ message: `No store_owner user found with ID ${parsedOwnerId}` });
            }
        }

        const store = await Store.create({ name, email, address, owner_id: parsedOwnerId });
        return res.status(201).json(store);
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error: ' + err.message });
    }
};


module.exports = {
    getStats,
    getUsers,
    getUserById,
    addUser,
    addUserValidation,
    getAdminStores,
    addStore,
};

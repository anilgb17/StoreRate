const { fn, col } = require('sequelize');
const Store = require('../models/Store');
const Rating = require('../models/Rating');
const User = require('../models/User');

// GET /api/owner/dashboard
const getDashboard = async (req, res) => {
    try {
        const store = await Store.findOne({ where: { owner_id: req.user.id } });
        if (!store) {
            return res.status(404).json({ message: 'No store found for this owner' });
        }

        const ratings = await Rating.findAll({
            where: { store_id: store.id },
            include: [
                {
                    model: User,
                    as: 'rater',
                    attributes: ['id', 'name', 'email'],
                },
            ],
        });

        const avgResult = await Rating.findOne({
            where: { store_id: store.id },
            attributes: [[fn('AVG', col('rating')), 'avgRating']],
            raw: true,
        });

        return res.json({
            store: {
                id: store.id,
                name: store.name,
                email: store.email,
                address: store.address,
            },
            avgRating: avgResult?.avgRating ? parseFloat(avgResult.avgRating).toFixed(1) : null,
            ratings: ratings.map((r) => ({
                id: r.id,
                rating: r.rating,
                user: r.rater,
            })),
        });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getDashboard };

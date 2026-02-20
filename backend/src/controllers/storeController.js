const { Op, fn, col } = require('sequelize');
const Store = require('../models/Store');
const Rating = require('../models/Rating');

// GET /api/stores
const getStores = async (req, res) => {
    try {
        const { name, address, sortBy = 'name', order = 'ASC' } = req.query;
        const where = {};
        if (name) where.name = { [Op.like]: `%${name}%` };
        if (address) where.address = { [Op.like]: `%${address}%` };

        const allowedSort = ['name', 'address'];
        const sortField = allowedSort.includes(sortBy) ? sortBy : 'name';
        const sortOrder = order.toUpperCase() === 'DESC' ? 'DESC' : 'ASC';

        const stores = await Store.findAll({ where, order: [[sortField, sortOrder]] });

        const enriched = await Promise.all(
            stores.map(async (s) => {
                const data = s.toJSON();

                const avg = await Rating.findOne({
                    where: { store_id: s.id },
                    attributes: [[fn('AVG', col('rating')), 'avgRating']],
                    raw: true,
                });
                data.avgRating = avg?.avgRating ? parseFloat(avg.avgRating).toFixed(1) : null;

                if (req.user) {
                    const userRating = await Rating.findOne({
                        where: { store_id: s.id, user_id: req.user.id },
                        attributes: ['id', 'rating'],
                    });
                    data.userRating = userRating ? userRating.rating : null;
                    data.userRatingId = userRating ? userRating.id : null;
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

// POST /api/ratings
const submitRating = async (req, res) => {
    try {
        const { store_id, rating } = req.body;
        if (!store_id || !rating || rating < 1 || rating > 5) {
            return res.status(400).json({ message: 'store_id and rating (1-5) are required' });
        }

        const store = await Store.findByPk(store_id);
        if (!store) return res.status(404).json({ message: 'Store not found' });

        const [ratingRecord, created] = await Rating.findOrCreate({
            where: { user_id: req.user.id, store_id },
            defaults: { user_id: req.user.id, store_id, rating },
        });

        if (!created) {
            ratingRecord.rating = rating;
            await ratingRecord.save();
        }

        return res.status(201).json({ message: 'Rating submitted', rating: ratingRecord });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ message: 'Server error' });
    }
};

module.exports = { getStores, submitRating };

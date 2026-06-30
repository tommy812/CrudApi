const Restaurant = require('../models/restaurant.model');

const getRestaurants = async (req, res) => {
    try {
        let query = {};
        if (req.user.authRole === 'manager') {
            query = { _id: { $in: req.user.restaurants } };
        }
        const restaurants = await Restaurant.find(query);
        res.status(200).json(restaurants);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const getRestaurant = async (req, res) => {
    try {
        const restaurant = await Restaurant.findById(req.params.id);
        if (!restaurant) return res.status(404).json({ message: 'Restaurant not found.' });
        res.status(200).json(restaurant);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const createRestaurant = async (req, res) => {
    try {
        const restaurant = await Restaurant.create(req.body);
        res.status(201).json(restaurant);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const updateRestaurant = async (req, res) => {
    try {
        const restaurant = await Restaurant.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!restaurant) return res.status(404).json({ message: 'Restaurant not found.' });
        res.status(200).json(restaurant);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

const deleteRestaurant = async (req, res) => {
    try {
        const restaurant = await Restaurant.findByIdAndUpdate(
            req.params.id,
            { status: 'inactive' },
            { new: true }
        );
        if (!restaurant) return res.status(404).json({ message: 'Restaurant not found.' });
        res.status(200).json({ message: 'Restaurant deactivated.' });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

module.exports = { getRestaurants, getRestaurant, createRestaurant, updateRestaurant, deleteRestaurant };

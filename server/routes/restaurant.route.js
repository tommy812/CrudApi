const express = require('express');
const router = express.Router();
const {
    getRestaurants, getRestaurant, createRestaurant, updateRestaurant, deleteRestaurant,
} = require('../controllers/restaurant.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

router.use(protect);

router.get('/',    getRestaurants);
router.get('/:id', getRestaurant);
router.post('/',   restrictTo('superadmin'), createRestaurant);
router.put('/:id', restrictTo('superadmin', 'manager'), updateRestaurant);
router.delete('/:id', restrictTo('superadmin'), deleteRestaurant);

module.exports = router;

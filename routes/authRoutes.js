const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const dashboardController = require('../controllers/dashboardController');

// router.get('/dashboard', (req, res) => res.render('dashboard'));
router.get('/dashboard', dashboardController.dashboard);

// Sign up
router.post('/signup', authController.signup);

// Login
router.post('/login', authController.login);

// Forgot password
router.post('/forgot-password', authController.forgotPassword);
module.exports = router;
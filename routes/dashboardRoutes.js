const express = require('express');
const router = express.Router();

const dashboardController = require('../controllers/dashboardController');
// Dashboard
// router.get('/dashboard', (req, res) => res.render('dashboard'));
router.get('/dashboard', dashboardController.dashboard);

// Save health information
router.post('/health-data', dashboardController.saveHealthData);

// Logout
router.get('/logout', dashboardController.logout);
module.exports = router;


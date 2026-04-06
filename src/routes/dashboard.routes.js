const router = require('express').Router();
const auth = require('../middleware/auth');
const dashboardController = require('../controllers/dashboard.controller');
const validateRequest = require('../middleware/validate');
const { summaryValidators } = require('../validators/transaction.validators');

router.use(auth);

router.get('/summary', summaryValidators, validateRequest, dashboardController.summary);

module.exports = router;

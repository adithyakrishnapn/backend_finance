const router = require('express').Router();
const authController = require('../controllers/auth.controller');
const validateRequest = require('../middleware/validate');
const { registerValidators, loginValidators } = require('../validators/auth.validators');
const auth = require('../middleware/auth');

router.post('/register', registerValidators, validateRequest, authController.register);
router.post('/login', loginValidators, validateRequest, authController.login);
router.get('/me', auth, authController.me);

module.exports = router;

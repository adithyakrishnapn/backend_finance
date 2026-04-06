const router = require('express').Router();
const auth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');
const validateRequest = require('../middleware/validate');
const userController = require('../controllers/user.controller');
const {
  createUserValidators,
  updateUserValidators,
  userIdValidator,
  userListValidators,
} = require('../validators/user.validators');

router.use(auth, requireRole('admin'));

router.get('/', userListValidators, validateRequest, userController.listUsers);
router.post('/', createUserValidators, validateRequest, userController.createUser);
router.get('/:id', userIdValidator, validateRequest, userController.getUser);
router.patch('/:id', userIdValidator, updateUserValidators, validateRequest, userController.updateUser);
router.delete('/:id', userIdValidator, validateRequest, userController.deleteUser);

module.exports = router;

const router = require('express').Router();
const auth = require('../middleware/auth');
const requireRole = require('../middleware/requireRole');
const validateRequest = require('../middleware/validate');
const transactionController = require('../controllers/transaction.controller');
const {
  transactionIdValidator,
  createTransactionValidators,
  updateTransactionValidators,
  transactionListValidators,
} = require('../validators/transaction.validators');

router.use(auth);

router.get('/', requireRole('analyst', 'admin'), transactionListValidators, validateRequest, transactionController.listTransactions);
router.get('/:id', requireRole('analyst', 'admin'), transactionIdValidator, validateRequest, transactionController.getTransaction);
router.post('/', requireRole('admin'), createTransactionValidators, validateRequest, transactionController.createTransaction);
router.patch('/:id', requireRole('admin'), transactionIdValidator, updateTransactionValidators, validateRequest, transactionController.updateTransaction);
router.delete('/:id', requireRole('admin'), transactionIdValidator, validateRequest, transactionController.deleteTransaction);

module.exports = router;

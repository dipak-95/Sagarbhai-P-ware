const express = require('express');
const { getUsers, toggleBlockUser, deleteUser } = require('../controllers/userController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.use(authorize('admin'));

router.get('/', getUsers);
router.put('/:id/block', toggleBlockUser);
router.delete('/:id', deleteUser);

module.exports = router;

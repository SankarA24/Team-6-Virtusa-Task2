const express = require('express');
const {
  getTasks,
  getStats,
  getTask,
  createTask,
  updateTask,
  deleteTask,
} = require('../controllers/taskController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect); // every task route needs a valid token

router.get('/stats', getStats); // must be declared before '/:id'
router.route('/').get(getTasks).post(authorize('admin', 'manager'), createTask);
router.route('/:id').get(getTask).put(updateTask).delete(deleteTask);
// updateTask / deleteTask perform their own fine-grained ownership checks

module.exports = router;

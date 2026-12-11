const User = require('../models/User');
const Task = require('../models/Task');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/users   (admin, manager - managers need it to assign tasks)
exports.getUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('name email role createdAt').sort('name');
  res.json({ users });
});

// PUT /api/users/:id/role   (admin)
exports.updateUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;

  if (!User.ROLES.includes(role)) {
    return res.status(400).json({ message: `Role must be one of: ${User.ROLES.join(', ')}` });
  }
  if (req.params.id === req.user.id) {
    return res.status(400).json({ message: 'You cannot change your own role' });
  }

  const user = await User.findByIdAndUpdate(
    req.params.id,
    { role },
    { new: true, runValidators: true }
  );
  if (!user) return res.status(404).json({ message: 'User not found' });

  res.json({ user });
});

// DELETE /api/users/:id   (admin)
exports.deleteUser = asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id) {
    return res.status(400).json({ message: 'You cannot delete your own account' });
  }

  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  // Un-assign any tasks that belonged to the deleted user
  await Task.updateMany({ assignedTo: user._id }, { assignedTo: null });

  res.json({ message: 'User deleted', id: user._id });
});

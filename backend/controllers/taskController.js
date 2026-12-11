const Task = require('../models/Task');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

const populateOpts = [
  { path: 'assignedTo', select: 'name email' },
  { path: 'createdBy', select: 'name' },
];

// Admin can manage every task; a manager only the tasks they created.
const canManage = (user, task) =>
  user.role === 'admin' ||
  (user.role === 'manager' && task.createdBy && task.createdBy.toString() === user._id.toString());

const isAssignee = (user, task) =>
  task.assignedTo && task.assignedTo.toString() === user._id.toString();

// GET /api/tasks   admin/manager: all tasks, user: only assigned tasks
exports.getTasks = asyncHandler(async (req, res) => {
  const filter = {};
  if (req.user.role === 'user') filter.assignedTo = req.user._id;
  if (req.query.status) filter.status = req.query.status;
  if (req.query.priority) filter.priority = req.query.priority;

  const tasks = await Task.find(filter).populate(populateOpts).sort('-createdAt');
  res.json({ count: tasks.length, tasks });
});

// GET /api/tasks/stats
exports.getStats = asyncHandler(async (req, res) => {
  const base = req.user.role === 'user' ? { assignedTo: req.user._id } : {};

  const [total, todo, inProgress, done, overdue] = await Promise.all([
    Task.countDocuments(base),
    Task.countDocuments({ ...base, status: 'todo' }),
    Task.countDocuments({ ...base, status: 'in-progress' }),
    Task.countDocuments({ ...base, status: 'done' }),
    Task.countDocuments({ ...base, status: { $ne: 'done' }, dueDate: { $lt: new Date() } }),
  ]);

  res.json({ stats: { total, todo, inProgress, done, overdue } });
});

// GET /api/tasks/:id
exports.getTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id).populate(populateOpts);
  if (!task) return res.status(404).json({ message: 'Task not found' });

  if (req.user.role === 'user' && !(task.assignedTo && task.assignedTo._id.equals(req.user._id))) {
    return res.status(403).json({ message: 'You can only view tasks assigned to you' });
  }
  res.json({ task });
});

// POST /api/tasks   (admin, manager)
exports.createTask = asyncHandler(async (req, res) => {
  const { title, description, status, priority, dueDate, assignedTo } = req.body;

  if (!title || !title.trim()) {
    return res.status(400).json({ message: 'Title is required' });
  }

  if (assignedTo) {
    const assignee = await User.findById(assignedTo);
    if (!assignee) return res.status(400).json({ message: 'Assigned user not found' });
  }

  const task = await Task.create({
    title,
    description,
    status,
    priority,
    dueDate: dueDate || null,
    assignedTo: assignedTo || null,
    createdBy: req.user._id,
  });

  await task.populate(populateOpts);
  res.status(201).json({ task });
});

// PUT /api/tasks/:id
//  - admin / task-creating manager: may edit every field
//  - assignee: may change ONLY the status
exports.updateTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });

  if (canManage(req.user, task)) {
    const fields = ['title', 'description', 'status', 'priority', 'dueDate', 'assignedTo'];
    for (const field of fields) {
      if (req.body[field] === undefined) continue;
      const value = req.body[field];
      task[field] = (field === 'dueDate' || field === 'assignedTo') && value === '' ? null : value;
    }

    if (task.assignedTo) {
      const assignee = await User.findById(task.assignedTo);
      if (!assignee) return res.status(400).json({ message: 'Assigned user not found' });
    }
  } else if (isAssignee(req.user, task)) {
    const keys = Object.keys(req.body);
    if (keys.length === 0 || keys.some((k) => k !== 'status')) {
      return res
        .status(403)
        .json({ message: 'You can only update the status of tasks assigned to you' });
    }
    task.status = req.body.status;
  } else {
    return res.status(403).json({ message: 'You are not allowed to modify this task' });
  }

  await task.save();
  await task.populate(populateOpts);
  res.json({ task });
});

// DELETE /api/tasks/:id   (admin, or the manager who created it)
exports.deleteTask = asyncHandler(async (req, res) => {
  const task = await Task.findById(req.params.id);
  if (!task) return res.status(404).json({ message: 'Task not found' });

  if (!canManage(req.user, task)) {
    return res.status(403).json({ message: 'You are not allowed to delete this task' });
  }

  await task.deleteOne();
  res.json({ message: 'Task deleted', id: task._id });
});

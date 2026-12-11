// Run with: npm run seed   (wipes users + tasks and inserts demo data)
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const User = require('./models/User');
const Task = require('./models/Task');

const daysFromNow = (n) => new Date(Date.now() + n * 24 * 60 * 60 * 1000);

async function seed() {
  await connectDB();

  await Task.deleteMany();
  await User.deleteMany();

  const [admin, manager, alice, bob] = await User.create([
    { name: 'Alice Admin', email: 'admin@example.com', password: 'Admin@123', role: 'admin' },
    { name: 'Mark Manager', email: 'manager@example.com', password: 'Manager@123', role: 'manager' },
    { name: 'Uma User', email: 'user@example.com', password: 'User@123', role: 'user' },
    { name: 'Ben User', email: 'ben@example.com', password: 'User@123', role: 'user' },
  ]);

  await Task.create([
    {
      title: 'Design login page',
      description: 'Create wireframes and the final UI for the login screen.',
      status: 'done',
      priority: 'high',
      dueDate: daysFromNow(-2),
      assignedTo: alice._id,
      createdBy: manager._id,
    },
    {
      title: 'Set up CI pipeline',
      description: 'Run lint and tests on every pull request.',
      status: 'in-progress',
      priority: 'medium',
      dueDate: daysFromNow(3),
      assignedTo: bob._id,
      createdBy: manager._id,
    },
    {
      title: 'Write API documentation',
      description: 'Document all REST endpoints with example requests.',
      status: 'todo',
      priority: 'low',
      dueDate: daysFromNow(7),
      assignedTo: alice._id,
      createdBy: manager._id,
    },
    {
      title: 'Fix overdue invoice report',
      description: 'The monthly report shows wrong totals.',
      status: 'todo',
      priority: 'high',
      dueDate: daysFromNow(-1),
      assignedTo: bob._id,
      createdBy: admin._id,
    },
    {
      title: 'Plan team offsite',
      description: 'Pick a venue and send the invites.',
      status: 'todo',
      priority: 'medium',
      dueDate: daysFromNow(14),
      assignedTo: null,
      createdBy: admin._id,
    },
  ]);

  console.log('Seed complete. Demo logins:');
  console.log('  admin@example.com   / Admin@123');
  console.log('  manager@example.com / Manager@123');
  console.log('  user@example.com    / User@123');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

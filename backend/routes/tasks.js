const express = require('express');
const { body, validationResult } = require('express-validator');
const Task = require('../models/Task');
const Project = require('../models/Project');
const Client = require('../models/Client');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/tasks
// @desc    Get all tasks for the authenticated user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ createdBy: req.user.id })
      .populate('project', 'title')
      .populate('client', 'name company')
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/tasks/project/:projectId
// @desc    Get all tasks for a specific project
// @access  Private
router.get('/project/:projectId', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ 
      project: req.params.projectId, 
      createdBy: req.user.id 
    })
      .populate('client', 'name company')
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 });
    res.json(tasks);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/tasks/:id
// @desc    Get task by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, createdBy: req.user.id })
      .populate('project', 'title description')
      .populate('client', 'name company email phone')
      .populate('assignedTo', 'name email');
    
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/tasks
// @desc    Create a new task
// @access  Private
router.post('/', [
  auth,
  body('title', 'Title is required').not().isEmpty(),
  body('project', 'Project is required').not().isEmpty(),
  body('client', 'Client is required').not().isEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const {
    title,
    description,
    project,
    client,
    status,
    priority,
    assignedTo,
    dueDate,
    estimatedHours
  } = req.body;

  try {
    // Verify project exists and belongs to user
    const projectExists = await Project.findOne({ _id: project, createdBy: req.user.id });
    if (!projectExists) {
      return res.status(400).json({ message: 'Project not found' });
    }

    // Verify client exists and belongs to user
    const clientExists = await Client.findOne({ _id: client, createdBy: req.user.id });
    if (!clientExists) {
      return res.status(400).json({ message: 'Client not found' });
    }

    const newTask = new Task({
      title,
      description,
      project,
      client,
      status,
      priority,
      assignedTo,
      dueDate,
      estimatedHours,
      createdBy: req.user.id
    });

    const task = await newTask.save();
    await task.populate('project', 'title');
    await task.populate('client', 'name company');
    res.json(task);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/tasks/:id
// @desc    Update a task
// @access  Private
router.put('/:id', [
  auth,
  body('title', 'Title is required').not().isEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ errors: errors.array() });
  }

  const {
    title,
    description,
    project,
    client,
    status,
    priority,
    assignedTo,
    dueDate,
    estimatedHours,
    actualHours
  } = req.body;

  try {
    let task = await Task.findOne({ _id: req.params.id, createdBy: req.user.id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    task.title = title;
    task.description = description;
    task.project = project;
    task.client = client;
    task.status = status;
    task.priority = priority;
    task.assignedTo = assignedTo;
    task.dueDate = dueDate;
    task.estimatedHours = estimatedHours;
    task.actualHours = actualHours;

    // Set completedAt if status is completed
    if (status === 'completed' && !task.completedAt) {
      task.completedAt = new Date();
    } else if (status !== 'completed') {
      task.completedAt = null;
    }

    await task.save();
    await task.populate('project', 'title');
    await task.populate('client', 'name company');
    res.json(task);
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete a task
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const task = await Task.findOne({ _id: req.params.id, createdBy: req.user.id });
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    await task.deleteOne();
    res.json({ message: 'Task removed' });
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Task not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

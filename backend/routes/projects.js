const express = require('express');
const { body, validationResult } = require('express-validator');
const Project = require('../models/Project');
const Client = require('../models/Client');
const auth = require('../middleware/auth');

const router = express.Router();

// @route   GET /api/projects
// @desc    Get all projects for the authenticated user
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const projects = await Project.find({ createdBy: req.user.id })
      .populate('client', 'name company')
      .populate('assignedTo', 'name')
      .sort({ createdAt: -1 });
    res.json(projects);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   GET /api/projects/:id
// @desc    Get project by ID
// @access  Private
router.get('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, createdBy: req.user.id })
      .populate('client', 'name company email phone')
      .populate('assignedTo', 'name email');
    
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.json(project);
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   POST /api/projects
// @desc    Create a new project
// @access  Private
router.post('/', [
  auth,
  body('title', 'Title is required').not().isEmpty(),
  body('client', 'Client is required').not().isEmpty()
], async (req, res) => {
  console.log('Received project data:', req.body);
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    console.log('Validation errors:', errors.array());
    return res.status(400).json({ errors: errors.array() });
  }

  const {
    title,
    description,
    client,
    status,
    startDate,
    endDate,
    budget,
    priority,
    assignedTo
  } = req.body;

  try {
    // Verify client exists and belongs to user
    console.log('Looking for client:', client, 'for user:', req.user.id);
    const clientExists = await Client.findOne({ _id: client, createdBy: req.user.id });
    console.log('Client found:', clientExists);
    if (!clientExists) {
      return res.status(400).json({ message: 'Client not found' });
    }

    const newProject = new Project({
      title,
      description,
      client,
      status,
      startDate,
      endDate,
      budget,
      priority,
      assignedTo: assignedTo || null,
      createdBy: req.user.id
    });

    const project = await newProject.save();
    await project.populate('client', 'name company');
    res.json(project);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   PUT /api/projects/:id
// @desc    Update a project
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
    client,
    status,
    startDate,
    endDate,
    budget,
    priority,
    assignedTo
  } = req.body;

  try {
    let project = await Project.findOne({ _id: req.params.id, createdBy: req.user.id });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    project.title = title;
    project.description = description;
    project.client = client;
    project.status = status;
    project.startDate = startDate;
    project.endDate = endDate;
    project.budget = budget;
    project.priority = priority;
    project.assignedTo = assignedTo || null;

    await project.save();
    await project.populate('client', 'name company');
    res.json(project);
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

// @route   DELETE /api/projects/:id
// @desc    Delete a project
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const project = await Project.findOne({ _id: req.params.id, createdBy: req.user.id });
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    await project.deleteOne();
    res.json({ message: 'Project removed' });
  } catch (error) {
    console.error(error.message);
    if (error.kind === 'ObjectId') {
      return res.status(404).json({ message: 'Project not found' });
    }
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;

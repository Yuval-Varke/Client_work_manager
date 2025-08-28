import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const TaskForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [clients, setClients] = useState([]);
  const [projects, setProjects] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    project: '',
    client: '',
    status: 'todo',
    priority: 'medium',
    dueDate: '',
    estimatedHours: '',
    actualHours: ''
  });

  useEffect(() => {
    fetchClients();
    if (id) {
      fetchTask();
    }
  }, [id]);

  const fetchClients = async () => {
    try {
      const response = await axios.get('/api/clients');
      setClients(response.data);
    } catch (error) {
      toast.error('Failed to load clients');
    }
  };

  const fetchProjects = async (clientId) => {
    try {
      const response = await axios.get('/api/projects');
      const filteredProjects = clientId 
        ? response.data.filter(project => project.client._id === clientId)
        : response.data;
      setProjects(filteredProjects);
    } catch (error) {
      toast.error('Failed to load projects');
    }
  };

  const fetchTask = async () => {
    try {
      const response = await axios.get(`/api/tasks/${id}`);
      const task = response.data;
      setFormData({
        title: task.title,
        description: task.description || '',
        project: task.project._id,
        client: task.client._id,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : '',
        estimatedHours: task.estimatedHours || '',
        actualHours: task.actualHours || ''
      });
      await fetchProjects(task.client._id);
    } catch (error) {
      toast.error('Failed to load task');
      navigate('/tasks');
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));

    // If client changes, update projects list
    if (name === 'client') {
      fetchProjects(value);
      setFormData(prev => ({
        ...prev,
        project: '' // Reset project selection
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const submitData = {
        ...formData,
        estimatedHours: formData.estimatedHours ? parseFloat(formData.estimatedHours) : null,
        actualHours: formData.actualHours ? parseFloat(formData.actualHours) : null,
        dueDate: formData.dueDate || null
      };

      if (id) {
        await axios.put(`/api/tasks/${id}`, submitData);
        toast.success('Task updated successfully');
      } else {
        await axios.post('/api/tasks', submitData);
        toast.success('Task created successfully');
      }
      navigate('/tasks');
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to save task';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <div className="flex justify-between items-center mb-4">
        <h1 className="section-title">
          {id ? 'Edit Task' : 'Add New Task'}
        </h1>
        <button
          onClick={() => navigate('/tasks')}
          className="btn btn-secondary"
        >
          Back to Tasks
        </button>
      </div>

      <div className="card">
        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="form-group">
              <label htmlFor="title" className="form-label">Task Title *</label>
              <input
                type="text"
                id="title"
                name="title"
                className="form-input"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="client" className="form-label">Client *</label>
              <select
                id="client"
                name="client"
                className="form-select"
                value={formData.client}
                onChange={handleChange}
                required
              >
                <option value="">Select a client</option>
                {clients.map(client => (
                  <option key={client._id} value={client._id}>
                    {client.name} {client.company ? `(${client.company})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="project" className="form-label">Project *</label>
              <select
                id="project"
                name="project"
                className="form-select"
                value={formData.project}
                onChange={handleChange}
                required
                disabled={!formData.client}
              >
                <option value="">Select a project</option>
                {projects.map(project => (
                  <option key={project._id} value={project._id}>
                    {project.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="status" className="form-label">Status</label>
              <select
                id="status"
                name="status"
                className="form-select"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="review">Review</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="priority" className="form-label">Priority</label>
              <select
                id="priority"
                name="priority"
                className="form-select"
                value={formData.priority}
                onChange={handleChange}
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="dueDate" className="form-label">Due Date</label>
              <input
                type="date"
                id="dueDate"
                name="dueDate"
                className="form-input"
                value={formData.dueDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label htmlFor="estimatedHours" className="form-label">Estimated Hours</label>
              <input
                type="number"
                id="estimatedHours"
                name="estimatedHours"
                className="form-input"
                value={formData.estimatedHours}
                onChange={handleChange}
                min="0"
                step="0.5"
                placeholder="0.0"
              />
            </div>

            <div className="form-group">
              <label htmlFor="actualHours" className="form-label">Actual Hours</label>
              <input
                type="number"
                id="actualHours"
                name="actualHours"
                className="form-input"
                value={formData.actualHours}
                onChange={handleChange}
                min="0"
                step="0.5"
                placeholder="0.0"
              />
            </div>
          </div>

          <div className="form-group mt-4">
            <label htmlFor="description" className="form-label">Description</label>
            <textarea
              id="description"
              name="description"
              className="form-textarea"
              value={formData.description}
              onChange={handleChange}
              rows="4"
              placeholder="Task description..."
            />
          </div>

          <div className="flex gap-4 mt-6">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : (id ? 'Update Task' : 'Create Task')}
            </button>
            <button
              type="button"
              onClick={() => navigate('/tasks')}
              className="btn btn-secondary"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskForm;

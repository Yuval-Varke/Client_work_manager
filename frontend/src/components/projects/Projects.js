import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const Projects = () => {
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchProjects();
  }, []);

  const fetchProjects = async () => {
    try {
      const response = await axios.get('/api/projects');
      setProjects(response.data);
    } catch (error) {
      toast.error('Failed to load projects');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this project?')) {
      try {
        await axios.delete(`/api/projects/${id}`);
        toast.success('Project deleted successfully');
        fetchProjects();
      } catch (error) {
        toast.error('Failed to delete project');
      }
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      'planning': 'badge badge-info',
      'in-progress': 'badge badge-warning',
      'review': 'badge badge-info',
      'completed': 'badge badge-success',
      'on-hold': 'badge badge-danger'
    };
    return statusClasses[status] || 'badge badge-secondary';
  };

  const getPriorityBadge = (priority) => {
    const priorityClasses = {
      'low': 'badge badge-success',
      'medium': 'badge badge-warning',
      'high': 'badge badge-danger',
      'urgent': 'badge badge-danger'
    };
    return priorityClasses[priority] || 'badge badge-secondary';
  };

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (project.description && project.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (project.client?.name && project.client.name.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="container">
        <div className="loading">
          <div className="spinner"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="flex justify-between items-center mb-4">
        <h1 className="section-title">Projects</h1>
        <Link to="/projects/new" className="btn btn-primary">
          Create New Project
        </Link>
      </div>

      <div className="card">
        <div className="flex gap-4 mb-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search projects..."
              className="form-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <select
            className="form-select"
            style={{ width: 'auto' }}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="planning">Planning</option>
            <option value="in-progress">In Progress</option>
            <option value="review">Review</option>
            <option value="completed">Completed</option>
            <option value="on-hold">On Hold</option>
          </select>
        </div>

        {filteredProjects.length > 0 ? (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Project</th>
                  <th>Client</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Start Date</th>
                  <th>Budget</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredProjects.map((project) => (
                  <tr key={project._id}>
                    <td>
                      <div>
                        <div className="font-bold">{project.title}</div>
                        {project.description && (
                          <div className="text-sm text-gray-500">
                            {project.description.substring(0, 50)}...
                          </div>
                        )}
                      </div>
                    </td>
                    <td>{project.client?.name || 'N/A'}</td>
                    <td>
                      <span className={getStatusBadge(project.status)}>
                        {project.status}
                      </span>
                    </td>
                    <td>
                      <span className={getPriorityBadge(project.priority)}>
                        {project.priority}
                      </span>
                    </td>
                    <td>
                      {project.startDate ? new Date(project.startDate).toLocaleDateString() : 'N/A'}
                    </td>
                    <td>
                      {project.budget ? `$${project.budget.toLocaleString()}` : 'N/A'}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <Link to={`/projects/edit/${project._id}`} className="btn btn-secondary">
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(project._id)}
                          className="btn btn-danger"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <p className="text-gray-500 mb-4">No projects found</p>
            <Link to="/projects/new" className="btn btn-primary">
              Create Your First Project
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Projects;

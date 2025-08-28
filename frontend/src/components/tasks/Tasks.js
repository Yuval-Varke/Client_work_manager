import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const Tasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      const response = await axios.get('/api/tasks');
      setTasks(response.data);
    } catch (error) {
      toast.error('Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        await axios.delete(`/api/tasks/${id}`);
        toast.success('Task deleted successfully');
        fetchTasks();
      } catch (error) {
        toast.error('Failed to delete task');
      }
    }
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      'todo': 'badge badge-info',
      'in-progress': 'badge badge-warning',
      'review': 'badge badge-info',
      'completed': 'badge badge-success'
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

  const filteredTasks = tasks.filter(task => {
    const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (task.description && task.description.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (task.project?.title && task.project.title.toLowerCase().includes(searchTerm.toLowerCase())) ||
                         (task.client?.name && task.client.name.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || task.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || task.priority === priorityFilter;
    return matchesSearch && matchesStatus && matchesPriority;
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
        <h1 className="section-title">Tasks</h1>
        <Link to="/tasks/new" className="btn btn-primary">
          Add New Task
        </Link>
      </div>

      <div className="card">
        <div className="flex gap-4 mb-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Search tasks..."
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
            <option value="todo">To Do</option>
            <option value="in-progress">In Progress</option>
            <option value="review">Review</option>
            <option value="completed">Completed</option>
          </select>
          <select
            className="form-select"
            style={{ width: 'auto' }}
            value={priorityFilter}
            onChange={(e) => setPriorityFilter(e.target.value)}
          >
            <option value="all">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="urgent">Urgent</option>
          </select>
        </div>

        {filteredTasks.length > 0 ? (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th>Task</th>
                  <th>Project</th>
                  <th>Client</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Due Date</th>
                  <th>Hours</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task) => (
                  <tr key={task._id}>
                    <td>
                      <div>
                        <div className="font-bold">{task.title}</div>
                        {task.description && (
                          <div className="text-sm text-gray-500">
                            {task.description.substring(0, 50)}...
                          </div>
                        )}
                      </div>
                    </td>
                    <td>{task.project?.title || 'N/A'}</td>
                    <td>{task.client?.name || 'N/A'}</td>
                    <td>
                      <span className={getStatusBadge(task.status)}>
                        {task.status}
                      </span>
                    </td>
                    <td>
                      <span className={getPriorityBadge(task.priority)}>
                        {task.priority}
                      </span>
                    </td>
                    <td>
                      {task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'No due date'}
                    </td>
                    <td>
                      {task.estimatedHours && task.actualHours ? (
                        <span>{task.actualHours}/{task.estimatedHours}h</span>
                      ) : task.estimatedHours ? (
                        <span>0/{task.estimatedHours}h</span>
                      ) : (
                        'N/A'
                      )}
                    </td>
                    <td>
                      <div className="action-buttons">
                        <Link to={`/tasks/edit/${task._id}`} className="btn btn-secondary">
                          Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(task._id)}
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
            <p className="text-gray-500 mb-4">No tasks found</p>
            <Link to="/tasks/new" className="btn btn-primary">
              Add Your First Task
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default Tasks;

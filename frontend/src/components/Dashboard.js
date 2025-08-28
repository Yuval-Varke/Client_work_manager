import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState({
    clients: 0,
    projects: 0,
    tasks: 0,
    completedTasks: 0
  });
  const [recentTasks, setRecentTasks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [clientsRes, projectsRes, tasksRes] = await Promise.all([
        axios.get('/api/clients'),
        axios.get('/api/projects'),
        axios.get('/api/tasks')
      ]);

      const clients = clientsRes.data;
      const projects = projectsRes.data;
      const tasks = tasksRes.data;
      const completedTasks = tasks.filter(task => task.status === 'completed');

      setStats({
        clients: clients.length,
        projects: projects.length,
        tasks: tasks.length,
        completedTasks: completedTasks.length
      });

      // Get recent tasks (last 5)
      const recent = tasks.slice(0, 5);
      setRecentTasks(recent);
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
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
      <h1 className="section-title">Dashboard</h1>
      
      <div className="dashboard-stats">
        <div className="stat-card">
          <div className="stat-number">{stats.clients}</div>
          <div className="stat-label">Total Clients</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.projects}</div>
          <div className="stat-label">Active Projects</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.tasks}</div>
          <div className="stat-label">Total Tasks</div>
        </div>
        <div className="stat-card">
          <div className="stat-number">{stats.completedTasks}</div>
          <div className="stat-label">Completed Tasks</div>
        </div>
      </div>

      <div className="recent-tasks">
        <h3>Recent Tasks</h3>
        {recentTasks.length > 0 ? (
          <div>
            {recentTasks.map(task => (
              <div key={task._id} className="task-item">
                <div>
                  <div className="task-title">{task.title}</div>
                  <div className="task-project">Project: {task.project?.title || 'N/A'}</div>
                </div>
                <span className={getStatusBadge(task.status)}>
                  {task.status}
                </span>
              </div>
            ))}
          </div>
        ) : (
          <p>No recent tasks</p>
        )}
      </div>

      <div className="quick-actions">
        <Link to="/clients/new" className="quick-action-btn">
          <span>➕</span>
          Add New Client
        </Link>
        <Link to="/projects/new" className="quick-action-btn">
          <span>📋</span>
          Create Project
        </Link>
        <Link to="/tasks/new" className="quick-action-btn">
          <span>✅</span>
          Add Task
        </Link>
        <Link to="/clients" className="quick-action-btn">
          <span>👥</span>
          View All Clients
        </Link>
      </div>
    </div>
  );
};

export default Dashboard;

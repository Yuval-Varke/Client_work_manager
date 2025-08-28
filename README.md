# Client Work Management System

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) application for managing clients, projects, and tasks.

## Prerequisites

- Node.js (v14 or later)
- npm (comes with Node.js)
- MongoDB (local or MongoDB Atlas)

## Getting Started

### 1. Clone the repository

```bash
git clone <repository-url>
cd proj
```

### 2. Set up the Backend

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Create a `.env` file in the backend directory with the following variables:
   ```
   MONGODB_URI=mongodb://localhost:27017/client-work-management
   JWT_SECRET=your_jwt_secret
   PORT=5000
   ```

4. Start the backend server:
   ```bash
   npm start
   ```
   The API will be available at `http://localhost:5000`

### 3. Set up the Frontend

1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```
   The application will open in your default browser at `http://localhost:3000`

## Available Scripts

### Backend (from /backend directory)
- `npm start` - Start the production server
- `npm run dev` - Start the development server with nodemon
- `npm test` - Run tests

### Frontend (from /frontend directory)
- `npm start` - Start the development server
- `npm test` - Run tests
- `npm run build` - Build for production

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile

### Clients
- `GET /api/clients` - Get all clients
- `POST /api/clients` - Create a new client
- `PUT /api/clients/:id` - Update a client
- `DELETE /api/clients/:id` - Delete a client

### Projects
- `GET /api/projects` - Get all projects
- `POST /api/projects` - Create a new project
- `GET /api/projects/client/:clientId` - Get projects by client
- `PUT /api/projects/:id` - Update a project
- `DELETE /api/projects/:id` - Delete a project

### Tasks
- `GET /api/tasks` - Get all tasks
- `POST /api/tasks` - Create a new task
- `GET /api/tasks/project/:projectId` - Get tasks by project
- `PUT /api/tasks/:id` - Update a task
- `DELETE /api/tasks/:id` - Delete a task

## Environment Variables

### Backend (.env)
- `MONGODB_URI` - MongoDB connection string
- `JWT_SECRET` - Secret for JWT token generation
- `PORT` - Port for the backend server (default: 5000)

## Troubleshooting

- If you encounter any issues with dependencies, try deleting the `node_modules` folder and `package-lock.json` then run `npm install` again
- Make sure MongoDB is running if using a local instance
- Check the console for any error messages in both frontend and backend terminals

## License

This project is licensed under the MIT License.

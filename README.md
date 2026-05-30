# FlagForge

FlagForge is a feature flag management system that I built to learn how feature rollout platforms like LaunchDarkly work behind the scenes.

The project allows organizations to create and manage feature flags without changing application code. It supports multiple organizations, role-based access, and separate dashboards for different types of users.

## What I Built

* Super Admin portal to manage organizations
* Admin portal to create and manage feature flags
* User portal to check whether a feature is enabled
* JWT-based authentication and authorization
* Multi-tenant architecture with organization-level isolation
* REST APIs for feature management
* MongoDB database integration

## Tech Stack

### Frontend

* React
* Vite
* Tailwind CSS
* React Router
* Axios

### Backend

* Node.js
* Express.js
* MongoDB
* Mongoose
* JWT
* bcryptjs

## Project Structure

```text
feature-flag-system/
├── backend/
├── frontend-super-admin/
├── frontend-admin/
└── frontend-user/
```

## Running the Project

### Backend

```bash
cd backend
npm install
npm run dev
```

### Super Admin

```bash
cd frontend-super-admin
npm install
npm run dev
```

### Admin

```bash
cd frontend-admin
npm install
npm run dev
```

### User

```bash
cd frontend-user
npm install
npm run dev
```

## What I Learned

Building this project helped me understand:

* Multi-tenant application design
* JWT authentication and authorization
* Role-based access control
* REST API development
* MongoDB schema design
* Managing multiple frontend applications with a shared backend

## Future Improvements

* Percentage-based rollouts
* Audit logs
* A/B testing
* Real-time feature updates

## Author

Srikanth Banoth
